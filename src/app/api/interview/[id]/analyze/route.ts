import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import Groq from "groq-sdk";
import db from "@/lib/db";
import { conductMultiAgentAnalysis } from "@/lib/gemini";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { conversation } = await request.json();

    const user = await db.user.findUnique({ where: { clerkId } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const currentInterview = await db.interview.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!currentInterview) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Mark as completed immediately to satisfy dashboard state
    await db.interview.update({
      where: { id: params.id },
      data: { status: "completed" },
    });

    // Fetch the most recent PREVIOUS interview for this user and role for growth comparison
    const previousInterview = await db.interview.findFirst({
      where: {
        userId: user.id,
        role: currentInterview.role,
        status: "completed",
        id: { not: params.id },
      },
      orderBy: { createdAt: "desc" },
      include: { feedback: true },
    });

    let previousSessionData = undefined;
    if (previousInterview?.feedback) {
      previousSessionData = {
        overallScore: previousInterview.feedback.score / 10,
        technicalScore: (previousInterview.feedback.questionFeedback as any)?.technicalScore || 0,
        communicationScore: (previousInterview.feedback.questionFeedback as any)?.communicationScore || 0,
        confidenceScore: (previousInterview.feedback.questionFeedback as any)?.confidenceScore * 10 || 0,
      };
    }

    const transcript = conversation
      .filter((m: any) => m.role !== "system")
      .map(
        (m: any) =>
          `${m.role === "assistant" ? "Vera (AI Interviewer)" : "Candidate"}: ${m.content}`
      )
      .join("\n\n");

    const { report, growth } = await conductMultiAgentAnalysis(
      currentInterview.role,
      currentInterview.techStack,
      currentInterview.level,
      transcript,
      previousSessionData
    );

    // Update interview status
    await db.interview.update({
      where: { id: params.id },
      data: { status: "completed" },
    });

    // Save feedback with all new multi-agent and growth fields
    const feedbackData = {
      score: Math.round((report.overallScore || 5) * 10),
      strengths: report.keyStrengths || ["Communication", "Domain Knowledge"],
      improvements: report.improvementAreas || ["Technical Depth", "Structure"],
      summary: report.performanceSummary || "Analysis complete.",
      multiAgentReport: report as any,
      growthData: (growth || null) as any,
      questionFeedback: {
        communicationScore: report.communicationScore || 5,
        technicalScore: report.technicalScore || 5,
        confidenceScore: (report.confidenceScore || 70) / 10,
        problemSolvingScore: report.problemSolvingScore || 5,
        eyeContactScore: report.eyeContactScore || 80,
        suggestions: report.coachingRecommendations || [],
        isConversational: true,
        detailedAnalysis: {
          ...report,
          growthData: growth || null
        } as any
      } as any,
    };

    const existing = await db.feedback.findUnique({ where: { interviewId: params.id } });
    if (existing) {
      await db.feedback.update({ where: { interviewId: params.id }, data: feedbackData });
    } else {
      await db.feedback.create({ data: { interviewId: params.id, ...feedbackData } });
    }

    return NextResponse.json({ success: true, analysis: report, growth });
  } catch (error: any) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

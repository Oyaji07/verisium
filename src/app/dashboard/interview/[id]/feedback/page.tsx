"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Trophy,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lightbulb,
  MessageSquare,
  Zap,
  Star,
  Brain,
  Rocket,
  Shield,
} from "lucide-react";

interface FeedbackData {
  score: number;
  strengths: string[];
  improvements: string[];
  multiAgentReport?: any;
  growthData?: any;
  interview?: {
    role: string;
    level: string;
    techStack: string;
    type: string;
    questionsCount: number;
    createdAt: string;
  };
  questionFeedback: {
    communicationScore: number;
    technicalScore: number;
    confidenceScore: number;
    problemSolvingScore?: number;
    eyeContactScore?: number;
    suggestions: string[];
    detailedAnalysis?: any;
  };
}

export default function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/interview/${id}/feedback`)
      .then((r) => r.json())
      .then((data) => {
        setFeedback(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
        <p className="text-slate-400">Loading your performance report...</p>
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">No data found</h2>
        <p className="text-slate-400 mb-6">We couldn&apos;t find any feedback for this interview.</p>
        <Link
          href="/dashboard"
          className="px-6 py-2 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-700 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const scores = feedback.questionFeedback || {
    technicalScore: 0,
    communicationScore: 0,
    confidenceScore: 0,
    problemSolvingScore: 0,
    suggestions: []
  };

  const report = feedback.multiAgentReport || feedback.questionFeedback?.detailedAnalysis || {};
  const growth = feedback.growthData || feedback.questionFeedback?.detailedAnalysis?.growthData;

  const getVerdictColor = (v: string) => {
    if (v === "Hire") return "text-emerald-400 border-emerald-500/20 bg-emerald-500/10";
    if (v === "Borderline Hire") return "text-amber-400 border-amber-500/20 bg-amber-500/10";
    return "text-red-400 border-red-500/20 bg-red-500/10";
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 text-violet-400 font-bold text-xs uppercase tracking-widest mb-3">
             <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
             Return to Mission Control
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-2 uppercase">
            PERFORMANCE <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-500">ANALYSIS</span>
          </h1>
          <div className="flex items-center gap-4 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
             <span>{feedback.interview?.role || "Frontend Developer"}</span>
             <span className="w-1 h-1 rounded-full bg-slate-800" />
             <span>LEVEL: {feedback.interview?.level || "MID"}</span>
             <span className="w-1 h-1 rounded-full bg-slate-800" />
             <span>{new Date(feedback.interview?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
           <Link href="/dashboard" className="px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 text-xs font-black uppercase tracking-widest hover:border-slate-700 hover:text-white transition-all">
             Dashboard
           </Link>
           <Link href="/dashboard/interview/new" className="px-6 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-black uppercase tracking-widest hover:bg-violet-500 transition-all shadow-lg shadow-violet-600/20 flex items-center gap-2">
             <Zap className="w-4 h-4 fill-white" /> Retake
           </Link>
        </div>
      </div>

      {/* Top Banner: Industry Benchmark */}
      <div className="glass-card rounded-[2.5rem] p-10 mb-8 border border-white/5 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-8 opacity-10">
            <Zap className="w-32 h-32 text-violet-500" />
         </div>
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
            <div className="flex items-center gap-6">
               <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-emerald-400" />
               </div>
               <div>
                  <h3 className="text-slate-500 font-bold text-xs uppercase tracking-widest mb-1">Industry Benchmark</h3>
                  <p className="text-slate-300 text-sm font-medium">Vs. All Frontend Developer Interviews</p>
               </div>
            </div>
            <div className="flex items-center gap-10">
               <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                     {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800" />)}
                  </div>
                  <span className="text-slate-400 text-xs font-bold uppercase">14 sessions</span>
               </div>
               <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-black text-white uppercase tracking-widest">
                  Top 100%
               </div>
            </div>
         </div>
         <div className="mt-10">
            <div className="flex justify-between items-end mb-3">
               <span className="text-slate-500 text-[10px] font-black uppercase tracking-tighter">Score Distribution</span>
               <span className="text-white text-[10px] font-black uppercase tracking-tighter">100%</span>
            </div>
            <div className="w-full bg-slate-900/50 h-3 rounded-full overflow-hidden border border-white/5 p-0.5">
               <div className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full relative group" style={{ width: `${feedback.score}%` }}>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-slate-900 border-2 border-violet-500 flex items-center justify-center shadow-xl">
                     <div className="w-2 h-2 rounded-full bg-violet-400" />
                  </div>
                  <div className="absolute -top-8 right-0 -translate-y-full translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                     <div className="bg-violet-600 text-white text-[10px] font-black px-2 py-1 rounded-md whitespace-nowrap">
                        You {feedback.score}%
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Main Grid: Mastery & Vector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
         {/* Mastery Gauge */}
         <div className="glass-card rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[400px]">
            <div className="relative w-56 h-56 mb-8 mt-4">
               <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle className="text-slate-900 stroke-current" strokeWidth="6" fill="transparent" r="42" cx="50" cy="50" />
                  <circle 
                    className="text-violet-500 stroke-current transition-all duration-1000 ease-out" 
                    strokeWidth="6" strokeLinecap="round" fill="transparent" r="42" cx="50" cy="50" 
                    strokeDasharray="264" 
                    strokeDashoffset={264 - (264 * (feedback.score / 100))} 
                  />
                  {/* Glow effect for end of the path */}
                  <circle className="text-violet-400/50 blur-[2px] stroke-current" strokeWidth="8" strokeOpacity="0.4" fill="transparent" r="42" cx="50" cy="50" strokeDasharray="264" strokeDashoffset={264 - (264 * (feedback.score / 100))} />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-7xl font-black text-white tracking-tighter leading-none">
                    {typeof feedback.score === 'number' && !isNaN(feedback.score) ? (feedback.score / 10).toFixed(0) : "0"}
                  </span>
                  <span className="text-[10px] text-slate-500 font-black tracking-[0.2em] uppercase mt-2">Mastery</span>
               </div>
            </div>
            <div className={`px-5 py-2 rounded-full border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
               feedback.score >= 80 ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' :
               feedback.score >= 60 ? 'text-amber-400 border-amber-500/20 bg-amber-500/10' : 'text-red-400 border-red-500/20 bg-red-500/10'
            }`}>
               <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
               {feedback.score >= 80 ? 'Stellar Performance' : feedback.score >= 60 ? 'Growing Strength' : 'Needs Focus'}
            </div>
            <p className="text-slate-500 text-[10px] font-medium uppercase tracking-widest mt-8">Calculated by Gemini Engine</p>
         </div>

         {/* Mission Parameters */}
         <div className="glass-card rounded-[2.5rem] p-10 flex flex-col justify-between overflow-hidden relative">
            <div className="relative z-10">
               <div className="flex items-center gap-3 mb-10">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                     <Brain className="w-5 h-5 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-black text-white italic tracking-tighter uppercase">Mission Parameters</h3>
                  <div className="ml-auto px-2 py-0.5 rounded bg-white text-[8px] font-black text-black uppercase">Verified</div>
               </div>
               
               <div className="grid grid-cols-2 gap-y-10">
                  <div>
                     <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-2">Protocol</p>
                     <p className="text-white text-xl font-black tracking-tighter uppercase">{feedback.interview?.type || "TECHNICAL"}</p>
                  </div>
                  <div>
                     <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-2">Intelligence</p>
                     <p className="text-white text-xl font-black tracking-tighter">{feedback.interview?.questionsCount || 3} UNITS</p>
                  </div>
                  <div>
                     <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-2">Expertise</p>
                     <p className="text-white text-xl font-black tracking-tighter uppercase">{feedback.interview?.level || "MID"}</p>
                  </div>
                  <div>
                     <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest mb-2">Specialization</p>
                     <p className="text-white text-[12px] font-black tracking-tighter uppercase leading-tight">{feedback.interview?.role || "FRONTEND"}</p>
                  </div>
               </div>
            </div>
            
            <div className="text-[10px] font-black text-slate-700 uppercase tracking-tighter text-right mt-12 overflow-hidden whitespace-nowrap">
               Role Suitability & Foundational Knowledge ////////////////
            </div>
         </div>

         {/* Performance Vector (Radar Placeholder) */}
         <div className="glass-card rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center relative min-h-[400px]">
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
               <div className="w-64 h-64 border border-slate-700 rounded-full" />
               <div className="absolute w-48 h-48 border border-slate-700 rounded-full" />
               <div className="absolute w-32 h-32 border border-slate-700 rounded-full" />
            </div>
            
            <h3 className="text-slate-200 font-black text-xs uppercase tracking-widest mb-12 absolute top-10">Performance Vector</h3>
            
            <div className="relative w-48 h-48 flex items-center justify-center">
               <div className="absolute top-0 -translate-y-full pb-4 text-[8px] font-black text-slate-500 uppercase tracking-widest">Technical Proficiency</div>
               <div className="absolute bottom-0 translate-y-full pt-4 text-[8px] font-black text-slate-500 uppercase tracking-widest">Problem Solving & Initiative</div>
               <div className="absolute left-0 -translate-x-full pr-4 text-[8px] font-black text-slate-500 uppercase tracking-widest text-right w-24 leading-tight">Role Suitability & Foundational Knowledge</div>
               <div className="absolute right-0 translate-x-full pl-4 text-[8px] font-black text-slate-500 uppercase tracking-widest text-left w-24 leading-tight">Communication & Elaboration</div>
               
               <div className="w-2 h-2 rounded-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] z-10" />
            </div>
         </div>
      </div>

      {/* Strategic Assessment (Atmospheric Section) */}
      <div className="glass-card rounded-[3rem] p-12 mb-12 border border-white/5 relative bg-gradient-to-br from-slate-900 to-black overflow-hidden">
         <div className="absolute top-0 right-0 p-12 pointer-events-none">
            <span className="text-[160px] font-black text-white/[0.02] select-none leading-none">STRATEGIC</span>
         </div>
         <div className="absolute -left-10 top-1/2 -translate-y-1/2 opacity-20 hover:opacity-100 transition-opacity">
            <div className="flex flex-col gap-2">
               {[1,2,3,4,5,6].map(i => <div key={i} className="w-1 h-8 rounded-full bg-violet-500/30" />)}
            </div>
         </div>
         
         <div className="relative z-10">
            <div className="flex items-center gap-6 mb-10">
               <Brain className="w-10 h-10 text-white" />
               <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">Strategic Assessment</h2>
            </div>
            
            <div className="max-w-4xl">
               <p className="text-slate-300 text-2xl font-black tracking-tight leading-tight mb-8">
                 {report.strategicAssessment || "No assessment available."}
               </p>
               <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
                  <div className="w-1 h-1 rounded-full bg-slate-500" />
                  AI Evaluator - Gemini Flash Engine 2.5
               </div>
            </div>
         </div>
      </div>

      {/* Behavioral Analysis & Growth Hub (2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
         {/* Behavioral Section */}
         <div className="glass-card rounded-[2.5rem] p-10 bg-black/40 border border-white/5">
            <div className="flex items-center gap-4 mb-10">
               <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-slate-400" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-white tracking-tighter">Behavioral Analysis</h3>
                  <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-0.5">AI-powered insights into your non-verbal communication and confidence.</p>
               </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
               <div className="col-span-2 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5">
                  <div className="flex justify-between items-center mb-6">
                     <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest">Confidence Trend</p>
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-white" /><span className="text-[8px] text-slate-400 font-bold uppercase">Confidence</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-violet-500" /><span className="text-[8px] text-slate-400 font-bold uppercase">Eye Contact</span></div>
                     </div>
                  </div>
                  <div className="h-32 w-full flex items-end gap-1">
                     {[30, 45, 60, 40, 70, 85, 65, 80, 95].map((h, i) => (
                        <div key={i} className="flex-1 bg-white/10 rounded-t-sm relative group" style={{ height: `${h}%` }}>
                           <div className="absolute inset-x-0 bottom-0 bg-violet-500 opacity-40 rounded-t-sm" style={{ height: `${h * 0.7}%` }} />
                        </div>
                     ))}
                  </div>
               </div>
               <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 flex flex-col justify-between">
                  <div>
                     <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-1">Average Confidence</p>
                     <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white leading-none">{report.confidenceScore || 0}%</span>
                        <span className="text-emerald-400 text-[10px] font-black">+2.4%</span>
                     </div>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-4">
                     <div className="h-full bg-emerald-500" style={{ width: '61%' }} />
                  </div>
               </div>
            </div>
         </div>

         {/* Growth Comparison (Hub) */}
         <div className="glass-card rounded-[2.5rem] p-10 bg-black/40 border border-white/5 relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-violet-600/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-violet-600/20 transition-all" />
            
            <div className="flex items-center gap-4 mb-10">
               <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center">
                  <Star className="w-5 h-5 text-violet-400" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-white tracking-tighter">Growth Hub</h3>
                  <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-0.5">Track your evolution across multiple simulation sessions.</p>
               </div>
            </div>

            {growth ? (
               <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                     <span className="text-slate-400 text-xs font-bold uppercase">Overall Improvement</span>
                     <div className="flex items-center gap-2">
                        <span className="text-white font-black">{(growth.currentScore - growth.previousScore).toFixed(1)}</span>
                        <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${growth.currentScore >= growth.previousScore ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                           {growth.currentScore >= growth.previousScore ? 'Up' : 'Down'}
                        </div>
                     </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5">
                        <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-1">Technical Knowledge</p>
                        <div className="text-xl font-black text-white">{growth.technicalImprovement > 0 ? `+${growth.technicalImprovement}` : growth.technicalImprovement}</div>
                     </div>
                     <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5">
                        <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-1">Communication</p>
                        <div className="text-xl font-black text-white">{growth.communicationImprovement > 0 ? `+${growth.communicationImprovement}` : growth.communicationImprovement}</div>
                     </div>
                  </div>
               </div>
            ) : (
               <div className="flex flex-col items-center justify-center min-h-[120px] text-center border-2 border-dashed border-white/5 rounded-[2rem]">
                  <Trophy className="w-8 h-8 text-slate-800 mb-3" />
                  <p className="text-slate-500 text-xs font-bold uppercase leading-tight max-w-[140px]">Complete another session to unlock growth tracking</p>
               </div>
            )}
         </div>
      </div>

      {/* Footer CTA */}
      <div className="mt-20 flex flex-col items-center">
         <div className="w-px h-24 bg-gradient-to-b from-transparent via-violet-500 to-transparent mb-12 opacity-30" />
         <Link
           href="/dashboard/interview/new"
           className="px-12 py-5 rounded-2xl bg-white text-black font-black uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-2xl shadow-white/10"
         >
           Initialize New Session
         </Link>
         <p className="text-slate-600 text-[8px] font-black uppercase tracking-[0.4em] mt-8">Ready for next iteration?</p>
      </div>
    </div>
  );
}

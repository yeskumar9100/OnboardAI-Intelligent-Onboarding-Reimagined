import React from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { 
  GraduationCap, 
  Sparkles, 
  CheckCircle2, 
  FileCheck2, 
  AlertTriangle, 
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export default function LearningPath() {
  const { 
    hireName, 
    skillGaps, 
    roadmap, 
    setActiveStep, 
    completeStage, 
    unlockStage, 
    compileFinalReport 
  } = useOnboarding();

  const handleGenerateReport = () => {
    completeStage("learningPath");
    unlockStage("hrReport");
    setActiveStep("hrReport");
    compileFinalReport();
  };

  if (!roadmap) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-[#ccc3d8]/40 gap-3">
        <GraduationCap className="h-10 w-10 animate-pulse text-on-surface-variant/20" />
        <span className="font-mono text-xs">Generating Personalized 30-Day Roadmap...</span>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 max-w-5xl animate-[slideUp_0.35s_ease_forwards] select-none">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight" id="learning-path-title">
            30-Day Path — {hireName || "Sarah Jenkins"}
          </h1>
          
          <div className="badge-active flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider max-w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0ce688] animate-ping"></span>
            ROADMAP READY
          </div>
        </div>

        {/* Steps progress line */}
        <div className="flex items-center max-w-sm select-none">
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold glow-pulse">4</div>
          <div className="flex-1 h-0.5 mx-1.5 bg-white/5"></div>
          <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-on-surface-variant/40 flex items-center justify-center text-[10px] font-bold">5</div>
        </div>
      </div>

      {/* Skill Gaps Widget Banner */}
      <div className="glass-card rounded-2xl p-5 md:p-6 border border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 select-none">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-black tracking-widest text-[#f59e0b] uppercase font-mono">
            <TrendingUp className="h-3.5 w-3.5" />
            Interview Gaps Diagnosed
          </div>
          <p className="text-on-surface-variant/70 text-xs max-w-xl leading-relaxed">
            Autonomous NLP evaluation mapped candidate interview responses against standardized performance matrices.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {skillGaps.length === 0 ? (
            <div className="badge-complete flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold">
              <CheckCircle2 className="h-3.5 w-3.5" /> No Gaps Identified
            </div>
          ) : (
            skillGaps.map((gap, i) => (
              <div key={i} className="badge-warn flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold select-all">
                <AlertTriangle className="h-3 w-3 text-tertiary" /> {gap}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Timeline Timeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 py-2 select-none" id="timeline-roadmap-container">
        {Object.entries(roadmap).map(([weekKey, weekData], index) => {
          const isFirst = index === 0;
          return (
            <div 
              key={weekKey}
              className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden border border-white/5"
            >
              {/* Highlight active gradient on week 1 */}
              {isFirst && (
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary to-secondary"></div>
              )}

              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] font-black text-secondary tracking-widest uppercase">
                  WEEK 0{index + 1}
                </span>
                {isFirst && (
                  <span className="badge-active px-2.5 py-0.5 rounded-full text-[8.5px] font-black select-none tracking-wider">
                    ACTIVE
                  </span>
                )}
              </div>

              <h3 className="font-black text-white text-sm leading-snug tracking-wide">
                {weekData.focus}
              </h3>

              <ul className="flex flex-col gap-3 pt-1">
                {weekData.tasks.map((task, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-on-surface-variant/80 leading-relaxed font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-primary to-secondary mt-1.5 shrink-0"></span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Compile report CTA */}
      <div className="glass-edge rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-on-surface-variant/60 font-semibold max-w-lg leading-relaxed">
          Curriculum roadmap compiled inside local memory caches. Final records are ready to be sealed inside the HR audit vault.
        </div>
        
        <button 
          onClick={handleGenerateReport}
          className="px-6 py-4 bg-gradient-to-r from-primary to-secondary hover:shadow-primary hover:-translate-y-0.5 rounded-xl text-white font-black text-xs tracking-wider flex items-center justify-center gap-2 border border-transparent transition-all cursor-pointer shrink-0"
        >
          <span>GENERATE FINAL REPORT</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

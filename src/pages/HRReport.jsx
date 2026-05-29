import React, { useState } from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { 
  FileCheck2, 
  Sparkles, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  Lock, 
  AlertTriangle, 
  FileJson,
  UserCheck
} from 'lucide-react';

export default function HRReport() {
  const { 
    hireName, 
    jobRole, 
    department, 
    readinessScore, 
    reportHash, 
    resetOnboarding,
    sessionHash,
    scannedDocs,
    ocrResults,
    ocrConfidence,
    ocrLiveness,
    interviewTranscripts,
    skillGaps,
    roadmap,
    agentStatuses
  } = useOnboarding();

  const [copied, setCopied] = useState(false);

  const getFullTelemetryJSON = () => {
    return JSON.stringify({
      pipeline_session: sessionHash || "pending_initialization",
      candidate: {
        name: hireName || null,
        email: hireEmail || null,
        role: jobRole || null,
        department: department
      },
      agent_states: agentStatuses,
      verification: {
        documents_completed: scannedDocs,
        confidence_index: ocrConfidence,
        liveness_match: ocrLiveness,
        extracted_data: ocrResults
      },
      interview: {
        gaps_detected: skillGaps,
        transcripts: interviewTranscripts
      },
      curriculum: roadmap,
      readiness: {
        score: readinessScore,
        sealed_hash: reportHash
      }
    }, null, 2);
  };

  const handleCopyTelemetry = () => {
    navigator.clipboard.writeText(getFullTelemetryJSON())
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  // SVG Circular Gauge variables
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 max-w-5xl animate-[slideUp_0.35s_ease_forwards] select-none">
      
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Step 5 of 5: Onboarding Analytics
          </h1>
          
          <div className="badge-complete flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider max-w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0ce688] animate-ping"></span>
            PIPELINE ARCHIVED
          </div>
        </div>

        {/* Steps progress line */}
        <div className="flex items-center max-w-sm select-none">
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><UserCheck className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><UserCheck className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><UserCheck className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><UserCheck className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold shadow-[0_0_12px_rgba(12,230,136,0.3)]"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
        </div>
      </div>

      {/* Analytics Main Workspace grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Score ring and parameters details */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Main Score Ring card */}
          <div className="glass-card rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8 border border-white/5 relative overflow-hidden select-none">
            {/* Ambient glows */}
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-primary/5 filter blur-3xl"></div>
            
            {/* SVG Circular Progress Gauge */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle 
                  cx="50" 
                  cy="50" 
                  r={radius} 
                  className="fill-none stroke-white/[0.04]"
                  strokeWidth="8"
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r={radius} 
                  className="fill-none stroke-linecap-round transition-all duration-1000 ease-out"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  stroke="url(#readiness-gradient)"
                />
                <defs>
                  <linearGradient id="readiness-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white leading-none font-sans">{readinessScore || 85}</span>
                <span className="text-[8px] font-black tracking-widest text-[#ccc3d8]/40 uppercase mt-1">Readiness</span>
              </div>
            </div>

            {/* Candidate Details parameters */}
            <div className="flex-1 space-y-4 w-full">
              <div className="space-y-1">
                <div className="text-[9px] font-black tracking-[1.5px] text-primary uppercase font-mono">Onboarding readiness report</div>
                <h3 className="text-xl font-black text-white leading-snug">{hireName || "Sarah Jenkins"}</h3>
                <p className="text-[#ccc3d8]/60 text-xs font-semibold">{jobRole || "Senior Full-Stack Engineer"} · {department || "Engineering"}</p>
              </div>

              <div className="border-t border-white/5 pt-3.5 space-y-2 select-all font-mono">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-on-surface-variant/40 uppercase font-black tracking-wider">Vault Integrity:</span>
                  <span className="text-[#0ce688] font-bold">SEALED SECURE ✓</span>
                </div>
                <div className="flex flex-col gap-0.5 text-[9.5px]">
                  <span className="text-on-surface-variant/30 uppercase tracking-wider block">Security Hash:</span>
                  <span className="text-secondary/70 truncate block" title={reportHash}>{reportHash || "secure_sha256_5a21bc9d84f"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Exceptions alert panel block */}
          {readinessScore < 75 && (
            <div className="glass-edge rounded-xl p-5 border-error/20 bg-error/5 flex gap-4 animate-pulse select-none">
              <AlertTriangle className="h-5 w-5 text-error shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-black text-error text-xs uppercase tracking-wider">Compliance flag raised</h4>
                <p className="text-on-surface-variant/75 text-[11px] leading-relaxed">
                  Readiness score below 75. Flags raised from interview analysis. HR review recommended before Day 1.
                </p>
              </div>
            </div>
          )}

          {/* HR parameters summary checkboxes */}
          <div className="glass-edge rounded-xl p-5 space-y-3.5 select-none">
            <span className="text-[9px] font-black tracking-[1.5px] text-[#ccc3d8]/40 uppercase font-mono block px-1">Sealed Audit Trails</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 font-sans text-xs">
              <div className="flex items-center gap-2 text-on-surface-variant/80 font-medium">
                <ShieldCheck className="h-4.5 w-4.5 text-[#0ce688]" /> Identity matches biometric profile
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant/80 font-medium">
                <ShieldCheck className="h-4.5 w-4.5 text-[#0ce688]" /> Background check verified
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant/80 font-medium">
                <ShieldCheck className="h-4.5 w-4.5 text-[#0ce688]" /> Privacy policies compliant
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant/80 font-medium">
                <ShieldCheck className="h-4.5 w-4.5 text-[#0ce688]" /> Sandboxed credentials certified
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Re-run commands and actions */}
        <section className="lg:col-span-5 flex flex-col gap-5 select-none">
          
          {/* Actions card */}
          <div className="glass-card rounded-2xl p-5 md:p-6 flex flex-col gap-4 flex-1 justify-center border border-white/5">
            <div className="space-y-1">
              <span className="text-[10px] font-black tracking-[1.5px] text-secondary uppercase font-mono block">Archiving options</span>
              <p className="text-on-surface-variant/60 text-xs">
                Export verified telemetry packets or clear local state arrays to begin another hire sequence.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button 
                onClick={handleCopyTelemetry}
                className="w-full py-4 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 rounded-xl text-on-surface text-xs font-black tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer hover:-translate-y-0.5"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#0ce688]" />
                    <span className="text-[#0ce688]">COPIED TELEMETRY STREAM</span>
                  </>
                ) : (
                  <>
                    <FileJson className="h-4 w-4 text-primary-dim" />
                    <span>EXPORT TELEMETRY STREAM</span>
                  </>
                )}
              </button>

              <button 
                onClick={resetOnboarding}
                className="w-full py-4 bg-[#ff3366]/10 border border-[#ff3366]/25 hover:bg-[#ff3366]/15 hover:border-[#ff3366]/35 text-[#ff3366] rounded-xl text-xs font-black tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer hover:-translate-y-0.5"
              >
                <RefreshCw className="h-4 w-4" />
                <span>RESTART SIMULATION</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

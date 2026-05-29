import React from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { Layers, CheckCircle2, Video, GraduationCap, FileCheck, ArrowRight, ShieldCheck, Lock } from 'lucide-react';

export default function CandidatePortal() {
  const { hireName, jobRole, department, setActiveStep, unlockStage, completeStage, startCamera } = useOnboarding();

  const handleLaunchVerification = async () => {
    unlockStage("idVerification");
    completeStage("candidateLanding");
    setActiveStep("idVerification");
    await startCamera();
  };

  const steps = [
    { num: 1, label: "Invite", done: true, current: false },
    { num: 2, label: "Verify", done: false, current: true },
    { num: 3, label: "Interview", done: false, current: false },
    { num: 4, label: "Learn", done: false, current: false },
    { num: 5, label: "Report", done: false, current: false },
  ];

  return (
    <div className="p-8 flex items-center justify-center min-h-[calc(100vh-140px)] animate-[slideUp_0.35s_ease_forwards]">
      <div className="glass-card rounded-3xl p-8 md:p-10 w-full max-w-lg flex flex-col items-center text-center gap-8">
        
        {/* Logo and Intro */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/30 shadow-[0_0_30px_rgba(124,58,237,0.3)] animate-pulse">
            <Layers className="h-10 w-10 text-primary-dim" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">OnboardAI</h1>
          <div className="text-on-surface-variant/90 text-sm max-w-xs mx-auto leading-relaxed">
            Welcome, <strong className="text-white font-black">{hireName || "Sarah Jenkins"}</strong>!<br />
            Starting as <strong className="text-primary-dim font-bold">{jobRole || "Senior Full-Stack Engineer"}</strong> in <strong className="text-[#0ce688] font-bold">{department || "Engineering"}</strong>.
          </div>
        </div>

        {/* Horizontal Step Tracker */}
        <div className="flex items-center w-full select-none">
          {steps.map((step, index) => (
            <React.Fragment key={step.num}>
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step.done 
                    ? 'bg-secondary text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]' 
                    : step.current 
                    ? 'bg-primary text-white glow-pulse' 
                    : 'bg-white/5 border border-white/10 text-on-surface-variant/40'
                }`}>
                  {step.done ? <CheckCircle2 className="h-4.5 w-4.5 text-white" /> : step.num}
                </div>
                <span className={`text-[9px] font-black uppercase tracking-wider ${
                  step.done ? 'text-secondary' : step.current ? 'text-primary-dim' : 'text-on-surface-variant/30'
                }`}>
                  {step.label}
                </span>
              </div>
              
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  step.done ? 'bg-secondary/40' : 'bg-white/5'
                }`}></div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Call To Action Box */}
        <div className="w-full glass-edge rounded-xl p-5 md:p-6 text-left space-y-4">
          <h3 className="font-extrabold text-white text-sm">Ready to begin Identity Verification?</h3>
          <p className="text-on-surface-variant/70 text-[11px] leading-relaxed">
            Prepare your Aadhaar Card, PAN Card, and signed Offer Letter. Your device camera will be accessed for biometric liveness checks.
          </p>
          
          <button 
            onClick={handleLaunchVerification}
            className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary hover:shadow-primary hover:-translate-y-0.5 rounded-xl text-white font-black text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
          >
            <span>LAUNCH SECURE CAMERA INTERFACE</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Security parameters */}
        <div className="flex items-center gap-1.5 text-on-surface-variant/40 text-[10px] select-none font-medium">
          <ShieldCheck className="h-4 w-4 text-[#0ce688]" />
          All data encrypted end-to-end · GDPR compliant
        </div>
      </div>
    </div>
  );
}

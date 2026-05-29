import React, { useEffect, useState } from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { Layers, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';

export default function Header({ isConsoleOpen, setIsConsoleOpen }) {
  const { activeStep, completedStages } = useOnboarding();
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().slice(0, 19).replace('T', ' '));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const stageOrder = ["hrSetup", "candidateLanding", "idVerification", "videoInterview", "learningPath", "hrReport"];
  const currentIdx = stageOrder.indexOf(activeStep);
  const completionPercentage = Math.round((currentIdx / 5) * 100);

  return (
    <header className="sticky top-0 z-50 w-full flex items-center justify-between px-6 h-16 bg-[#15121b]/60 backdrop-blur-md border-b border-white/10 select-none">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shadow-[0_0_14px_rgba(124,58,237,0.5)] animate-pulse">
          <Layers className="h-4.5 w-4.5 text-primary-dim" />
        </div>
        <span className="font-black tracking-tight text-[20px] bg-gradient-to-r from-white to-[#d2bbff] bg-clip-text text-transparent">OnboardAI</span>
        <span className="hidden md:block badge-active px-2 py-0.5 rounded-full text-[9px] font-bold tracking-widest">v2.0 BETA</span>
      </div>

      {/* Center: Pipeline Progress Bar */}
      <div className="hidden md:flex items-center gap-3 flex-1 max-w-sm mx-8">
        <span className="text-[10px] text-on-surface-variant/50 font-mono shrink-0">PIPELINE</span>
        <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700 ease-out" 
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
        <span className="text-[10px] text-on-surface-variant/50 font-mono shrink-0">{currentIdx}/5</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2">
          <div className="badge-complete flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping"></span>
            GDPR
          </div>
          <div className="badge-active flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold">
            AES-256
          </div>
        </div>

        {/* Real System Time */}
        <span className="font-mono text-[10px] text-[#ccc3d8]/40 hidden lg:block">{time} UTC</span>

        {/* Console Toggle Button */}
        <button 
          onClick={() => setIsConsoleOpen(prev => !prev)} 
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all duration-200 cursor-pointer ${
            isConsoleOpen 
              ? 'bg-primary/20 border-primary/40 text-primary-dim shadow-[0_0_15px_rgba(124,58,237,0.25)]' 
              : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-[#d2bbff]/30 text-[#e8dfee]'
          }`}
          title="Toggle Agent Console"
        >
          <Terminal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Console</span>
        </button>

        {/* HR Profile */}
        <div className="w-8 h-8 rounded-full bg-surface-highest border border-white/10 flex items-center justify-center cursor-pointer text-on-surface-variant/70 hover:text-white hover:border-[#d2bbff]/30 transition-colors" title="HR Admin">
          <ShieldCheck className="h-4.5 w-4.5" />
        </div>
      </div>
    </header>
  );
}

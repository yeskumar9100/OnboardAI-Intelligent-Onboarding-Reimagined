import React from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { 
  Rocket, 
  User, 
  ShieldAlert, 
  Video, 
  GraduationCap, 
  FileCheck, 
  Bot, 
  Settings,
  Lock,
  CheckCircle2
} from 'lucide-react';

export default function Sidebar() {
  const { 
    activeStep, 
    setActiveStep,
    unlockedStages, 
    completedStages,
    hireName, 
    jobRole, 
    department, 
    sessionHash,
    agentStatuses
  } = useOnboarding();

  const navigationItems = [
    { key: "hrSetup", label: "HR Setup", icon: Rocket },
    { key: "candidateLanding", label: "Candidate Portal", icon: User },
    { key: "idVerification", label: "ID Verification", icon: ShieldAlert },
    { key: "videoInterview", label: "AI Interview", icon: Video },
    { key: "learningPath", label: "Learning Path", icon: GraduationCap },
    { key: "hrReport", label: "HR Report", icon: FileCheck },
  ];

  const handleNavigate = (key) => {
    if (unlockedStages.includes(key)) {
      setActiveStep(key);
    }
  };

  const getBadgeStyle = (key) => {
    if (completedStages.includes(key)) return "badge-complete";
    if (activeStep === key) return "badge-active animate-pulse";
    if (unlockedStages.includes(key)) return "badge-complete";
    return "badge-pending";
  };

  const getBadgeText = (key) => {
    if (completedStages.includes(key)) return "DONE ✓";
    if (activeStep === key) return "ACTIVE";
    if (unlockedStages.includes(key)) return "READY";
    return "LOCKED";
  };

  return (
    <aside className="w-60 shrink-0 border-r border-white/[0.07] bg-[#100d16]/80 backdrop-blur-xl flex flex-col sticky top-16 h-[calc(100vh-64px)] overflow-y-auto select-none">
      
      {/* Candidate Block */}
      <div className="p-4 border-b border-white/[0.06]">
        <div className="glass-edge rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-primary to-secondary">
            <User className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-white font-bold text-xs truncate" title={hireName || "No Candidate"}>
              {hireName || "—"}
            </div>
            <div className="text-on-surface-variant/60 text-[10px] truncate" title={jobRole ? `${jobRole} · ${department}` : "No active pipeline"}>
              {jobRole ? `${jobRole} · ${department}` : "No pipeline active"}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="p-3 flex flex-col gap-1">
        <div className="font-extrabold text-[9px] tracking-[1.5px] uppercase text-[#ccc3d8]/35 padding-[4px_14px_6px] mb-2 px-3">Pipeline Stages</div>

        {navigationItems.map(item => {
          const Icon = item.icon;
          const isUnlocked = unlockedStages.includes(item.key);
          const isActive = activeStep === item.key;
          
          return (
            <div 
              key={item.key}
              onClick={() => handleNavigate(item.key)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border transition-all duration-200 ${
                isUnlocked 
                  ? 'cursor-pointer hover:bg-white/5 hover:border-white/5 text-[#e8dfee]' 
                  : 'opacity-40 cursor-not-allowed border-transparent text-[#958da1]'
              } ${
                isActive 
                  ? 'bg-primary/15 border-primary/30 text-[#d2bbff]!' 
                  : 'border-transparent'
              }`}
            >
              {isUnlocked ? (
                <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-primary' : 'text-[#ccc3d8]/60'}`} />
              ) : (
                <Lock className="h-4.5 w-4.5 text-[#958da1] shrink-0" />
              )}
              <span className={`text-xs font-semibold ${isActive ? 'text-[#d2bbff]' : 'text-on-surface-variant/80'}`}>{item.label}</span>
              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ml-auto select-none font-mono ${getBadgeStyle(item.key)}`}>
                {getBadgeText(item.key)}
              </span>
            </div>
          );
        })}

        <div className="font-extrabold text-[9px] tracking-[1.5px] uppercase text-[#ccc3d8]/35 mt-5 mb-2 px-3">System</div>

        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-transparent hover:bg-white/5 text-[#ccc3d8]/80 cursor-pointer">
          <Bot className="h-4.5 w-4.5 shrink-0" />
          <span className="text-xs font-semibold">Agent Status</span>
        </div>
      </nav>

      {/* Autonomous Agent status panel */}
      <div className="p-3 border-t border-white/[0.06] mt-auto">
        <div className="font-extrabold text-[9px] tracking-[1.5px] uppercase text-[#ccc3d8]/35 mb-2.5 px-3">Active Agents</div>
        <div className="flex flex-col gap-2.5 px-3">
          {Object.entries(agentStatuses).map(([agent, status]) => {
            const statusColor = 
              status === "running" ? "bg-primary animate-pulse shadow-[0_0_8px_#7C3AED]" : 
              status === "done" ? "bg-[#0ce688] shadow-[0_0_8px_#0ce688]" : 
              "bg-[#958da1]";
            
            return (
              <div key={agent} className="flex items-center gap-2 py-0.5 select-none">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusColor}`}></span>
                <span className="text-[11px] font-semibold text-[#ccc3d8]/70 font-sans">{agent}</span>
                <span className="ml-auto text-[8px] font-mono font-bold tracking-widest text-[#ccc3d8]/30">
                  {status.toUpperCase()}
                </span>
              </div>
            );
          })}
        </div>

        {/* Security / session hash display */}
        <div className="mt-4 pt-3 border-t border-white/[0.05] px-3">
          <div className="text-[9px] font-bold text-[#ccc3d8]/30 uppercase tracking-widest mb-1">Session Key</div>
          <div className="text-[10px] font-mono text-secondary/70 truncate" title={sessionHash || "Awaiting Auth"}>
            {sessionHash ? `${sessionHash.substring(0, 18)}…` : "PENDING_AUTH"}
          </div>
        </div>
      </div>
    </aside>
  );
}

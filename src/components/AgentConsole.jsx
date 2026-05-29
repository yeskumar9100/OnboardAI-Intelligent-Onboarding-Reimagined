import React, { useState, useEffect, useRef } from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { Terminal, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';

export default function AgentConsole({ isOpen, setIsOpen }) {
  const { logs, hireName, hireEmail, jobRole, department, sessionHash, scannedDocs, ocrResults, ocrConfidence, ocrLiveness, interviewTranscripts, skillGaps, roadmap, readinessScore, reportHash, agentStatuses } = useOnboarding();
  const [activeTab, setActiveTab] = useState("logs"); // logs, json
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isOpen]);

  const agentColors = {
    SYSTEM: "rgba(204,195,216,0.55)",
    InviteAgent: "#4cd7f6",
    VerifyAgent: "#d2bbff",
    VideoAgent: "#f59e0b",
    LearningAgent: "#0ce688",
    ReportAgent: "#ff5e97",
    CAM: "#06B6D4",
    warn: "#f59e0b"
  };

  const getLogColor = (agent) => {
    return agentColors[agent] || "rgba(204,195,216,0.45)";
  };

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

  const handleCopy = () => {
    navigator.clipboard.writeText(getFullTelemetryJSON())
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  return (
    <div 
      className={`fixed bottom-0 left-60 right-0 bg-[#04070d]/95 backdrop-blur-xl border-t border-white/10 z-40 transition-transform duration-350 ease-in-out ${
        isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-36px)]'
      }`}
      style={{ height: '220px' }}
    >
      {/* Console Tab Bar / Toggle Header */}
      <div 
        onClick={() => setIsOpen(prev => !prev)}
        className="h-9 border-b border-white/5 flex items-center justify-between px-4 cursor-pointer hover:bg-white/[0.02]"
      >
        <div className="flex items-center gap-1">
          <Terminal className="h-3.5 w-3.5 text-primary-dim" />
          <span className="text-[10px] font-black tracking-widest text-[#ccc3d8]/80 font-mono uppercase">Agent Telemetry Console</span>
        </div>
        
        <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex">
            <button 
              onClick={() => setActiveTab("logs")}
              className={`text-[9px] font-extrabold px-3 py-1 font-mono tracking-wider cursor-pointer ${
                activeTab === "logs" ? 'text-primary-dim border-b border-primary' : 'text-[#ccc3d8]/40 hover:text-white'
              }`}
            >
              LOGS
            </button>
            <button 
              onClick={() => setActiveTab("json")}
              className={`text-[9px] font-extrabold px-3 py-1 font-mono tracking-wider cursor-pointer ${
                activeTab === "json" ? 'text-primary-dim border-b border-primary' : 'text-[#ccc3d8]/40 hover:text-white'
              }`}
            >
              JSON STREAM
            </button>
          </div>
          <button onClick={() => setIsOpen(prev => !prev)} className="text-[#ccc3d8]/50 hover:text-white cursor-pointer">
            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Console Content Box */}
      <div className="p-3 h-[calc(100%-36px)] overflow-y-auto font-mono text-[10.5px] leading-relaxed bg-[#04070d]/60" ref={scrollRef}>
        {activeTab === "logs" ? (
          <div className="space-y-1">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-1 font-mono text-[#ccc3d8]/80 hover:bg-white/[0.02] px-1 rounded transition-colors">
                <span className="text-secondary opacity-70 font-bold shrink-0">&gt;</span>
                <span className="text-on-surface-variant/40 shrink-0 select-none">[{log.timestamp}]</span>
                <span style={{ color: getLogColor(log.agent) }} className="font-bold shrink-0">
                  {log.agent ? `[${log.agent}]` : ''}
                </span>
                <span className="font-mono text-[#e8dfee] whitespace-pre-wrap">{log.message}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative h-full">
            <button 
              onClick={handleCopy}
              className="absolute top-0 right-2 bg-white/5 hover:bg-white/10 text-[#e8dfee] border border-white/15 hover:border-white/20 p-1.5 rounded flex items-center gap-1 font-mono text-[9px] font-bold cursor-pointer transition-all duration-200 z-10"
              title="Copy Telemetry Stream"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#0ce688]" />
                  <span className="text-[#0ce688]">COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-primary-dim" />
                  <span>COPY JSON</span>
                </>
              )}
            </button>
            <pre className="text-primary-dim overflow-x-auto overflow-y-auto max-h-full font-mono text-[10px] whitespace-pre-wrap tab-size-2 select-all">
              {getFullTelemetryJSON()}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

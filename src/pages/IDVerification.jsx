import React, { useEffect, useRef, useState } from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { 
  ShieldCheck, 
  Camera, 
  CameraOff, 
  FileText, 
  CreditCard, 
  BadgeInfo, 
  AlertTriangle,
  ArrowRight,
  Loader2,
  CheckCircle,
  FileCheck2
} from 'lucide-react';

export default function IDVerification() {
  const { 
    hireName, 
    scannedDocs, 
    ocrResults, 
    ocrConfidence, 
    ocrLiveness, 
    cameraStream, 
    cameraActive, 
    cameraError,
    startCamera, 
    stopCamera, 
    executeDocScan,
    setActiveStep,
    unlockStage,
    completeStage,
    loadInterviewQuestions
  } = useOnboarding();

  const [activeDoc, setActiveDoc] = useState("aadhaar");
  const [scanning, setScanning] = useState(false);
  const [terminalText, setTerminalText] = useState("> Ready. Select document type to initiate scan.");
  
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && cameraStream && cameraActive) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, cameraActive]);

  const handleDocClick = (docKey) => {
    setActiveDoc(docKey);
    triggerScan(docKey);
  };

  const triggerScan = (docKey) => {
    setScanning(true);
    setTerminalText(`> Initiating neural OCR scan for ${docKey.toUpperCase()}...\n> Biometric grid alignment in progress...`);
    
    // Trigger OCR context execution
    executeDocScan(docKey);
    
    // Simulate terminal typing effects
    setTimeout(() => {
      setScanning(false);
    }, 1800);
  };

  // Render OCR fields based on document
  const renderOcrResults = () => {
    if (scanning) {
      return (
        <div className="flex flex-col items-center justify-center h-full gap-2 text-primary-dim">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="font-mono text-xs text-[#ccc3d8]/60">Scanning Document...</span>
        </div>
      );
    }

    const data = ocrResults[activeDoc];
    if (!data) {
      return <div className="text-[#ccc3d8]/40 italic">&gt; No scan data available. Select a document above to scan.</div>;
    }

    if (activeDoc === "aadhaar") {
      return (
        <div className="space-y-1 font-mono text-xs">
          <div><span className="text-[#ccc3d8]/50">DOC TYPE:</span> <span className="font-bold text-[#e8dfee]">AADHAAR NATIONAL ID</span></div>
          <div><span className="text-[#ccc3d8]/50">NAME:</span> <span className="text-[#0ce688] font-bold">{data.extracted_name} ✓</span></div>
          <div><span className="text-[#ccc3d8]/50">UID:</span> <span className="text-white">{data.doc_number}</span></div>
          <div><span className="text-[#ccc3d8]/50">DOB MATCH:</span> <span className="text-[#0ce688] font-bold">12-05-1998 ✓</span></div>
          <div><span className="text-[#ccc3d8]/50">BIOMETRIC:</span> <span className="text-[#0ce688] font-bold">VERIFIED LIVENESS ✓</span></div>
        </div>
      );
    } else if (activeDoc === "pan") {
      return (
        <div className="space-y-1 font-mono text-xs">
          <div><span className="text-[#ccc3d8]/50">DOC TYPE:</span> <span className="font-bold text-[#e8dfee]">PAN CARD ({data.pan_type})</span></div>
          <div><span className="text-[#ccc3d8]/50">HOLDER:</span> <span className="text-[#0ce688] font-bold">{data.extracted_name} ✓</span></div>
          <div><span className="text-[#ccc3d8]/50">PAN NO:</span> <span className="text-white">{data.doc_number}</span></div>
          <div><span className="text-[#ccc3d8]/50">TAX STATUS:</span> <span className="text-[#0ce688] font-bold">COMPLIANT ✓</span></div>
        </div>
      );
    } else if (activeDoc === "offer") {
      return (
        <div className="space-y-1 font-mono text-xs">
          <div><span className="text-[#ccc3d8]/50">DOC TYPE:</span> <span className="font-bold text-[#e8dfee]">SIGNED OFFER LETTER</span></div>
          <div><span className="text-[#ccc3d8]/50">CANDIDATE:</span> <span className="text-[#0ce688] font-bold">{data.extracted_name} ✓</span></div>
          <div><span className="text-[#ccc3d8]/50">CONTRACT:</span> <span className="text-[#0ce688] font-bold">DIGITALLY SIGNED ✓</span></div>
        </div>
      );
    }
  };

  const handleProceed = () => {
    stopCamera();
    unlockStage("videoInterview");
    completeStage("idVerification");
    setActiveStep("videoInterview");
    loadInterviewQuestions();
  };

  const allCompleted = scannedDocs.aadhaar && scannedDocs.pan && scannedDocs.offer;

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 max-w-5xl animate-[slideUp_0.35s_ease_forwards]">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Step 2 of 5: Identity Verification
          </h1>
          
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider max-w-fit ${
            scanning ? 'badge-recording animate-pulse' : allCompleted ? 'badge-complete' : 'badge-active'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping"></span>
            {scanning ? 'SCANNING' : allCompleted ? 'VERIFIED' : 'STANDBY'}
          </div>
        </div>

        {/* Mini progress line */}
        <div className="flex items-center max-w-sm select-none">
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><CheckCircle className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold glow-pulse">2</div>
          <div className="flex-1 h-0.5 mx-1.5 bg-white/5"></div>
          <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-on-surface-variant/40 flex items-center justify-center text-[10px] font-bold">3</div>
          <div className="flex-1 h-0.5 mx-1.5 bg-white/5"></div>
          <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-on-surface-variant/40 flex items-center justify-center text-[10px] font-bold">4</div>
          <div className="flex-1 h-0.5 mx-1.5 bg-white/5"></div>
          <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-on-surface-variant/40 flex items-center justify-center text-[10px] font-bold">5</div>
        </div>
      </div>

      {/* Camera permission alert */}
      {cameraError && (
        <div className="glass-edge rounded-xl p-4 flex items-center gap-3 border-yellow-500/20 bg-yellow-500/5">
          <AlertTriangle className="h-5 w-5 text-tertiary shrink-0 animate-bounce" />
          <div className="flex-1">
            <p className="text-white font-bold text-xs">Camera Access Blocked</p>
            <p className="text-on-surface-variant/70 text-[10.5px] leading-relaxed">
              Camera access denied by browser permissions. Operating under secure algorithmic fallback simulation mode.
            </p>
          </div>
          <button onClick={startCamera} className="px-4 py-2 bg-primary hover:bg-primary/80 rounded-lg text-[10px] font-black cursor-pointer transition-all duration-200">
            Allow Camera
          </button>
        </div>
      )}

      {/* Verification Workspace layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Camera feed and doc categories */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Camera Viewport */}
          <div className="glass-edge rounded-xl relative overflow-hidden aspect-[16/10] bg-[#04070c] shadow-glass select-none">
            {/* Grid overlay */}
            <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)', backgroundSize: '28px 28px' }}></div>
            
            {/* Bounding Frame overlay */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="relative w-[60%] h-[52%] border border-dashed border-secondary/40 rounded-lg flex items-center justify-center transition-all duration-300">
                <span className="ocr-corner tl"></span>
                <span className="ocr-corner tr"></span>
                <span className="ocr-corner bl"></span>
                <span className="ocr-corner br"></span>
                
                <span className="text-secondary/60 text-[9px] font-black tracking-widest uppercase text-center px-4">
                  {scanning ? 'Analyzing OCR Textures...' : `Align ${activeDoc.toUpperCase()} Card`}
                </span>
              </div>
            </div>

            {/* Scanning active laser */}
            {scanning && <div className="laser-line"></div>}

            {/* Live Camera Stream */}
            {cameraActive ? (
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              /* Simulation placeholder */
              <div className="absolute inset-0 flex flex-col items-center justify-center text-[#ccc3d8]/20 gap-3">
                <Camera className="h-10 w-10 text-on-surface-variant/20 animate-pulse" />
                <span className="font-mono text-[9px] tracking-widest uppercase font-bold text-on-surface-variant/30">Liveness Camera Standby</span>
              </div>
            )}

            {/* Bottom Stream status bar */}
            <div className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex gap-2">
                {!cameraActive ? (
                  <button onClick={startCamera} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer border border-white/5 transition-all">
                    <Camera className="h-3.5 w-3.5" /> Start Camera
                  </button>
                ) : (
                  <button onClick={stopCamera} className="px-3 py-1.5 bg-error/15 hover:bg-error/20 border border-error/25 text-error text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer transition-all">
                    <CameraOff className="h-3.5 w-3.5" /> Stop Camera
                  </button>
                )}
              </div>
              
              <div className="flex gap-2">
                {cameraActive ? (
                  <span className="badge-recording flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>LIVE FEED
                  </span>
                ) : (
                  <span className="badge-warn flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-bold">
                    <BadgeInfo className="h-3 w-3" /> SECURE SIMULATION
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Doc Upload Selector Slots */}
          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => handleDocClick("aadhaar")}
              className={`py-3 px-4 rounded-xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 select-none ${
                activeDoc === "aadhaar" 
                  ? 'bg-secondary/15 border-secondary/50 text-[#acedff]' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#ccc3d8]/80'
              }`}
            >
              <CreditCard className="h-4 w-4" /> Aadhaar Card
            </button>
            <button 
              onClick={() => handleDocClick("pan")}
              className={`py-3 px-4 rounded-xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 select-none ${
                activeDoc === "pan" 
                  ? 'bg-secondary/15 border-secondary/50 text-[#acedff]' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#ccc3d8]/80'
              }`}
            >
              <CreditCard className="h-4 w-4" /> PAN Card
            </button>
            <button 
              onClick={() => handleDocClick("offer")}
              className={`py-3 px-4 rounded-xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 select-none ${
                activeDoc === "offer" 
                  ? 'bg-secondary/15 border-secondary/50 text-[#acedff]' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#ccc3d8]/80'
              }`}
            >
              <FileText className="h-4 w-4" /> Offer Letter
            </button>
          </div>

          {/* Doc completion statuses */}
          <div className="glass-edge rounded-xl p-4">
            <div className="text-[10px] font-black tracking-widest text-[#ccc3d8]/55 uppercase mb-3 px-1">Document verification status</div>
            
            <div className="flex gap-4">
              {["aadhaar", "pan", "offer"].map(doc => {
                const done = scannedDocs[doc];
                return (
                  <div key={doc} className="flex-1 flex flex-col items-center gap-2 py-1 bg-white/[0.02] border border-white/5 rounded-lg">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      done ? 'bg-success/15 border border-success/35 text-success' : 'bg-white/5 border border-white/10 text-on-surface-variant/30'
                    }`}>
                      {done ? <CheckCircle className="h-4.5 w-4.5" /> : <FileText className="h-4.5 w-4.5" />}
                    </div>
                    <span className={`text-[8.5px] font-extrabold tracking-widest font-mono uppercase ${done ? 'text-success' : 'text-on-surface-variant/45'}`}>
                      {doc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Side: OCR readout and live analytics */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Readout Terminal */}
          <div className="glass-card rounded-xl p-5 flex flex-col gap-4 flex-1">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <span className="text-[10px] font-black tracking-widest font-mono text-primary-dim uppercase">Extracted Neural OCR</span>
              <span className="text-[9px] font-mono text-on-surface-variant/40 select-none">NODE_2485</span>
            </div>

            <div className="flex-1 rounded-lg bg-[#04070d]/70 p-4 border border-white/5 min-h-[140px] select-all">
              {renderOcrResults()}
            </div>

            {/* Score indicators */}
            <div className="grid grid-cols-2 gap-3 pt-2 select-none">
              <div className="bg-[#100d16]/75 border border-white/5 p-3 rounded-lg flex flex-col items-center">
                <span className="text-[8px] font-extrabold font-mono tracking-widest text-on-surface-variant/40 uppercase mb-1">OCR Confidence</span>
                <span className="text-base font-black text-secondary">{ocrConfidence ? `${Math.round(ocrConfidence * 100)}%` : '--%'}</span>
              </div>
              <div className="bg-[#100d16]/75 border border-white/5 p-3 rounded-lg flex flex-col items-center">
                <span className="text-[8px] font-extrabold font-mono tracking-widest text-on-surface-variant/40 uppercase mb-1">Biometric Liveness</span>
                <span className="text-base font-black text-[#0ce688]">{ocrLiveness ? `${Math.round(ocrLiveness * 100)}%` : '--%'}</span>
              </div>
            </div>
          </div>

          {/* Verification Proceed CTA */}
          <div className="glass-edge rounded-xl p-5 space-y-4">
            <div className="text-xs text-on-surface-variant/80 leading-relaxed font-semibold">
              {allCompleted ? (
                <span className="text-success flex items-center gap-1.5">
                  <CheckCircle className="h-4.5 w-4.5" /> All documents verified. Biometrics match Sarah Jenkins.
                </span>
              ) : (
                <span className="text-on-surface-variant/50">
                  Scan all 3 requested documents above to unlock the secure video call interview.
                </span>
              )}
            </div>

            <button 
              disabled={!allCompleted}
              onClick={handleProceed}
              className={`w-full py-4 rounded-xl font-black text-xs tracking-wider flex items-center justify-center gap-2 border transition-all duration-200 ${
                allCompleted 
                  ? 'bg-gradient-to-r from-primary to-secondary hover:shadow-primary border-transparent text-white cursor-pointer hover:-translate-y-0.5' 
                  : 'bg-white/5 border-white/5 text-[#958da1]/40 cursor-not-allowed'
              }`}
            >
              <span>PROCEED TO SECURE AI INTERVIEW</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

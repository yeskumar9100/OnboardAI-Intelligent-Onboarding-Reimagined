import React, { useEffect, useRef, useState } from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { 
  Bot, 
  User, 
  Mic, 
  Heart, 
  Sparkles, 
  CheckSquare, 
  ShieldAlert, 
  TrendingUp,
  ArrowRight,
  UserCheck
} from 'lucide-react';

export default function AIVideoInterview() {
  const {
    hireName,
    department,
    questions,
    currentQuestionIndex,
    interviewTranscripts,
    sentiment,
    aiEmotion,
    cameraStream,
    cameraActive,
    startCamera,
    submitAnswer,
    setActiveStep,
    completeStage,
    unlockStage,
    buildRoadmap
  } = useOnboarding();

  const [simulatingSpeech, setSimulatingSpeech] = useState(false);
  const [waveHeights, setWaveHeights] = useState([4, 4, 4, 4, 4, 4, 4]);

  const candidateVideoRef = useRef(null);
  const waveIntervalRef = useRef(null);

  // Bind webcam to candidate video element
  useEffect(() => {
    startCamera(); // auto start camera for interview
    return () => {
      // stopCamera is handled when we proceed, so don't force-stop here in case of re-mount
    };
  }, []);

  useEffect(() => {
    if (candidateVideoRef.current && cameraStream && cameraActive) {
      candidateVideoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, cameraActive]);

  // Audio wave animation
  const startWaveAnimation = () => {
    setSimulatingSpeech(true);
    waveIntervalRef.current = setInterval(() => {
      setWaveHeights(Array.from({ length: 8 }, () => Math.floor(3 + Math.random() * 23)));
    }, 90);
  };

  const stopWaveAnimation = () => {
    setSimulatingSpeech(false);
    clearInterval(waveIntervalRef.current);
    setWaveHeights([4, 4, 4, 4, 4, 4, 4, 4]);
  };

  const handleSimulateAnswer = (quality) => {
    startWaveAnimation();
    
    // Submit answer triggers log and calculation in context
    submitAnswer(quality);

    setTimeout(() => {
      stopWaveAnimation();
    }, 2500); // matches the timeout in context
  };

  const handleFinish = () => {
    completeStage("videoInterview");
    unlockStage("learningPath");
    setActiveStep("learningPath");
    buildRoadmap();
  };

  const currentQ = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isInterviewFinished = interviewTranscripts.length === totalQuestions;

  // Sentiment bar colors
  const sentimentMetrics = [
    { key: "confidence", label: "Confidence", val: sentiment.confidence, color: "bg-[#0ce688]" },
    { key: "hesitation", label: "Hesitation", val: sentiment.hesitation, color: "bg-[#f59e0b]" },
    { key: "joy", label: "Joy", val: sentiment.joy, color: "bg-[#4cd7f6]" }
  ];

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6 max-w-6xl animate-[slideUp_0.35s_ease_forwards] select-none">
      
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Step 3 of 5: AI Video Interview
          </h1>
          <div className="badge-active flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider max-w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0ce688] animate-ping"></span>
            WebRTC ACTIVE
          </div>
        </div>

        {/* Pipeline indicators */}
        <div className="flex items-center max-w-sm select-none">
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><CheckSquare className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold"><CheckSquare className="h-3.5 w-3.5 text-white" /></div>
          <div className="flex-1 h-0.5 mx-1.5 bg-secondary"></div>
          <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold glow-pulse">3</div>
          <div className="flex-1 h-0.5 mx-1.5 bg-white/5"></div>
          <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-on-surface-variant/40 flex items-center justify-center text-[10px] font-bold">4</div>
          <div className="flex-1 h-0.5 mx-1.5 bg-white/5"></div>
          <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-on-surface-variant/40 flex items-center justify-center text-[10px] font-bold">5</div>
        </div>
      </div>

      {/* Video feeds and evaluation dashboard grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Span: Video feeds */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          
          {/* Two-Column split screen feeds */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* AI Avatar Stream */}
            <div className="glass-edge rounded-2xl relative overflow-hidden aspect-[1.1] bg-[#04070c] border border-white/5 flex flex-col items-center justify-center">
              <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:24px_24px]"></div>
              
              {/* Outer pulsing animated rings representing AI */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <div className="ai-ring w-[140%] h-[140%]" style={{ animationDelay: '0s' }}></div>
                <div className="ai-ring w-[180%] h-[180%]" style={{ animationDelay: '1.2s' }}></div>
                <div className="w-20 h-20 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shadow-[0_0_35px_rgba(124,58,237,0.45)]">
                  <Bot className="h-10 w-10 text-primary-dim" />
                </div>
              </div>

              <div className="absolute bottom-3 left-4 text-[10px] font-black font-mono tracking-widest text-[#ccc3d8]/40 uppercase select-none">
                AI INTERVIEWER — ACTIVE
              </div>
            </div>

            {/* Candidate stream */}
            <div className="glass-edge rounded-2xl relative overflow-hidden aspect-[1.1] bg-[#04070c] border border-white/5">
              {cameraActive ? (
                <video 
                  ref={candidateVideoRef} 
                  autoPlay 
                  muted 
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[#ccc3d8]/10 gap-2">
                  <User className="h-12 w-12 text-[#ccc3d8]/20 animate-pulse" />
                  <span className="font-mono text-[9px] font-bold text-[#ccc3d8]/20 tracking-wider">WEBCAM STANDBY</span>
                </div>
              )}

              <div className="absolute bottom-3 left-4 text-[10px] font-black font-mono tracking-widest text-[#ccc3d8]/40 uppercase select-none">
                {hireName || "SARAH JENKINS"} — CANDIDATE
              </div>
            </div>
          </div>

          {/* Speech Audio Waveform indicator overlay */}
          <div className="glass-card rounded-xl p-4 flex items-center justify-between gap-4 select-none">
            <div className="flex items-center gap-2 text-on-surface-variant/70 text-xs font-bold font-sans">
              <Mic className={`h-4.5 w-4.5 ${simulatingSpeech ? 'text-primary animate-bounce' : 'text-on-surface-variant/40'}`} />
              {simulatingSpeech ? 'Candidate Speaking...' : 'Awaiting candidate voice input...'}
            </div>

            <div className="flex items-center gap-1 h-8 select-none" id="user-speech-visual">
              {waveHeights.map((h, i) => (
                <div 
                  key={i} 
                  className="w-[3px] rounded bg-gradient-to-t from-primary to-secondary transition-all duration-100 ease-in-out" 
                  style={{ height: `${h}px` }}
                ></div>
              ))}
            </div>
          </div>

          {/* Question / Response Box card */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-5 border border-white/5">
            {currentQ && !isInterviewFinished ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black tracking-widest font-mono text-primary uppercase">
                    Question {currentQuestionIndex + 1} of {totalQuestions}
                  </span>
                  
                  {/* Difficulty level node badges */}
                  <div className="flex gap-1.5">
                    {["medium", "hard"].map(diff => {
                      const active = currentQ.difficulty.toLowerCase().includes(diff);
                      return (
                        <span key={diff} className={`text-[8.5px] font-black uppercase font-mono px-2 py-0.5 rounded ${
                          active ? 'badge-active' : 'badge-pending opacity-40'
                        }`}>
                          {diff}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="text-white font-extrabold text-base leading-relaxed border-l-2 border-primary pl-4 py-1 italic">
                  "{currentQ.question}"
                </div>

                {/* Simulate response buttons triggers */}
                <div className="space-y-3 pt-2">
                  <span className="text-[9px] font-black tracking-wider text-on-surface-variant/40 uppercase block">Simulate Candidate Answer</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button 
                      disabled={simulatingSpeech}
                      onClick={() => handleSimulateAnswer("good")}
                      className={`py-3.5 px-4 bg-gradient-to-r from-primary to-secondary hover:shadow-primary rounded-xl text-white font-black text-xs tracking-wider flex items-center justify-center gap-2 border border-transparent transition-all cursor-pointer ${
                        simulatingSpeech ? 'opacity-40 cursor-not-allowed' : 'hover:-translate-y-0.5'
                      }`}
                    >
                      <Sparkles className="h-4 w-4" /> Structured response
                    </button>
                    <button 
                      disabled={simulatingSpeech}
                      onClick={() => handleSimulateAnswer("hesitant")}
                      className={`py-3.5 px-4 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 rounded-xl text-on-surface text-xs font-black tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        simulatingSpeech ? 'opacity-40 cursor-not-allowed' : 'hover:-translate-y-0.5'
                      }`}
                    >
                      <Heart className="h-4 w-4" /> Hesitant response
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Finished panel state */
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-success/15 border border-success/35 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(12,230,136,0.3)] animate-bounce">
                  <UserCheck className="h-6 w-6 text-success" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-white text-base">AI Interview Finished</h3>
                  <p className="text-[#ccc3d8]/60 text-xs max-w-sm mx-auto">
                    Dynamic NLP analysis aggregated. Cognitive parameters compiled for curriculum mapping.
                  </p>
                </div>

                <button 
                  onClick={handleFinish}
                  className="px-6 py-3.5 bg-gradient-to-r from-primary to-secondary hover:shadow-primary rounded-xl text-white font-black text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all hover:-translate-y-0.5 mx-auto"
                >
                  <span>COMPILE & BUILD CURRICULUM</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Span: Live NLP Analyzer Dashboard */}
        <section className="lg:col-span-4 flex flex-col gap-5">
          <div className="glass-card rounded-xl p-5 flex flex-col gap-4 flex-1">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <span className="text-[10px] font-black tracking-widest font-mono text-[#4cd7f6] uppercase">Speech NLP Analyzer</span>
              <span className="text-[9px] font-mono text-on-surface-variant/40 select-none">PORT_652</span>
            </div>

            {/* Simulated Live transcribed keywords match */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[9px] font-black font-mono tracking-widest text-[#ccc3d8]/50 uppercase">Recognized Speech Keywords</span>
              <div className="flex flex-wrap gap-1.5 min-h-[60px] p-3 rounded-lg bg-[#04070d]/60 border border-white/5">
                {interviewTranscripts[currentQuestionIndex - 1]?.nlp_keyword_match.map((kw, i) => (
                  <span key={i} className="badge-complete text-[9.5px] font-black font-mono px-2 py-0.5 rounded-full select-all">
                    {kw}
                  </span>
                )) || <span className="text-on-surface-variant/30 text-[10.5px] italic">Awaiting evaluation...</span>}
              </div>
            </div>

            {/* Speech metrics sentiment bars */}
            <div className="space-y-3 pt-1">
              <span className="text-[9px] font-black font-mono tracking-widest text-[#ccc3d8]/50 uppercase block">Dynamic Sentiment Analysis</span>
              
              <div className="space-y-3 p-3 bg-[#04070d]/60 border border-white/5 rounded-lg">
                {sentimentMetrics.map(metric => (
                  <div key={metric.key} className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10.5px] font-bold font-mono">
                      <span className="text-on-surface-variant/75">{metric.label}</span>
                      <span className="text-white">{metric.val ? `${Math.round(metric.val * 100)}%` : '--%'}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ease-out ${metric.color}`}
                        style={{ width: `${metric.val * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emotion / Liveness label */}
            <div className="grid grid-cols-1 gap-2.5 pt-2 select-none">
              <div className="bg-[#100d16]/75 border border-white/5 p-3 rounded-lg flex flex-col items-center justify-center">
                <span className="text-[8px] font-extrabold font-mono tracking-widest text-on-surface-variant/40 uppercase mb-1">Algorithmic Assessment</span>
                <span className="text-xs font-black text-secondary tracking-wide uppercase">{aiEmotion || "STANDBY"}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

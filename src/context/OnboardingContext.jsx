import React, { createContext, useContext, useState, useEffect } from 'react';

const OnboardingContext = createContext();

// Helper to simulate encryption hash
const generateSecureHash = (inputString) => {
  let hash = 0;
  for (let i = 0; i < inputString.length; i++) {
    const char = inputString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return 'secure_sha256_' + Math.abs(hash).toString(16) + Math.random().toString(36).substring(2, 8);
};

// Department Questions bank
const QUESTION_BANK = {
  Engineering: [
    {
      id: 1,
      difficulty: "Medium",
      question: "How do you optimize state management and avoid unnecessary re-renders in a large-scale React application?",
      keywords: ["memo", "callback", "usememo", "zustand", "redux", "render"],
      gapIfFailed: "Frontend rendering performance optimization"
    },
    {
      id: 2,
      difficulty: "Hard",
      question: "Describe your strategy for ensuring microservice security and end-to-end data encryption in transit and at rest.",
      keywords: ["tls", "oauth", "mtls", "aes", "gcm", "encryption", "rest"],
      gapIfFailed: "Secure distributed network operations"
    },
    {
      id: 3,
      difficulty: "Hard (Adapted)",
      question: "How would you handle a distributed transaction across three database systems without using two-phase commit?",
      keywords: ["saga", "compensating", "kafka", "outbox", "eventual"],
      gapIfFailed: "Distributed transaction architectural patterns"
    }
  ],
  Sales: [
    {
      id: 1,
      difficulty: "Medium",
      question: "How do you manage complex SaaS deal negotiations where multiple stakeholders have conflicting integration needs?",
      keywords: ["alignment", "value-based", "stakeholder", "pain", "roi"],
      gapIfFailed: "Complex enterprise deal cycle alignment"
    },
    {
      id: 2,
      difficulty: "Hard",
      question: "Detail your approach for forecasting quarterly revenue targets in volatile emerging market segments.",
      keywords: ["pipeline", "historical", "churn", "regression", "metrics"],
      gapIfFailed: "Quantitative revenue target forecasting"
    },
    {
      id: 3,
      difficulty: "Hard (Adapted)",
      question: "How do you systematically handle objection frameworks relating to competitors' pricing undercut schemes?",
      keywords: ["differentiation", "tco", "features", "positioning"],
      gapIfFailed: "Competitive pricing objection handling"
    }
  ],
  Marketing: [
    {
      id: 1,
      difficulty: "Medium",
      question: "How do you balance creative brand narratives with strict performance-driven attribution metrics?",
      keywords: ["attribution", "cac", "roas", "funnel", "kpi"],
      gapIfFailed: "Brand vs performance marketing reconciliation"
    },
    {
      id: 2,
      difficulty: "Hard",
      question: "Explain how you would deploy multi-touch attribution models to track customer journeys spanning 6+ channels.",
      keywords: ["attribution", "multi-touch", "linear", "decay", "data"],
      gapIfFailed: "Multi-touch attribution framework integration"
    },
    {
      id: 3,
      difficulty: "Hard (Adapted)",
      question: "How do you optimize organic search engine architecture for javascript-heavy dynamic websites?",
      keywords: ["ssr", "hydration", "robots", "indexing", "lighthouse"],
      gapIfFailed: "Technical JavaScript-based SEO optimization"
    }
  ]
};

export const OnboardingProvider = ({ children }) => {
  // Global Onboarding State
  const [activeStep, setActiveStep] = useState("hrSetup"); // hrSetup, candidateLanding, idVerification, videoInterview, learningPath, hrReport
  const [unlockedStages, setUnlockedStages] = useState(["hrSetup"]);
  const [completedStages, setCompletedStages] = useState([]);
  
  const [hireName, setHireName] = useState("");
  const [hireEmail, setHireEmail] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [sessionHash, setSessionHash] = useState("");
  
  // Document status
  const [scannedDocs, setScannedDocs] = useState({ aadhaar: false, pan: false, offer: false });
  const [ocrResults, setOcrResults] = useState({});
  const [ocrConfidence, setOcrConfidence] = useState(0);
  const [ocrLiveness, setOcrLiveness] = useState(0);
  
  // Interview progress
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [interviewTranscripts, setInterviewTranscripts] = useState([]);
  const [skillGaps, setSkillGaps] = useState([]);
  const [sentiment, setSentiment] = useState({ confidence: 0, hesitation: 0, joy: 0 });
  const [aiEmotion, setAiEmotion] = useState("STANDBY");
  
  // Learning Path
  const [roadmap, setRoadmap] = useState(null);
  
  // Report and Readiness
  const [readinessScore, setReadinessScore] = useState(0);
  const [reportHash, setReportHash] = useState("");
  
  // Console logging state
  const [logs, setLogs] = useState([
    { id: 1, agent: "SYSTEM", message: "OnboardAI v2.0 initialized. All agents standing by.", type: "system", timestamp: new Date().toLocaleTimeString() }
  ]);
  
  // Webcam state
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  // Active status of the AI agents
  const [agentStatuses, setAgentStatuses] = useState({
    InviteAgent: "idle",
    VerifyAgent: "idle",
    VideoAgent: "idle",
    LearningAgent: "idle",
    ReportAgent: "idle"
  });

  // Log helper
  const addLog = (agent, message, type = "system") => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, {
      id: Math.random(),
      agent,
      message,
      type,
      timestamp: time
    }]);
  };

  const updateAgentStatus = (agent, status) => {
    setAgentStatuses(prev => ({ ...prev, [agent]: status }));
  };

  // Webcam actions
  const startCamera = async () => {
    try {
      addLog("CAM", "Requesting camera access via getUserMedia...", "system");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false
      });
      setCameraStream(stream);
      setCameraActive(true);
      setCameraError(false);
      addLog("CAM", "Camera feed active. getUserMedia stream attached.", "system");
      return stream;
    } catch (err) {
      addLog("CAM", `Camera access denied: ${err.message}. Using simulation.`, "warn");
      setCameraActive(false);
      setCameraError(true);
      return null;
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
    addLog("CAM", "Camera stream stopped.", "system");
  };

  // Stage unlocks
  const unlockStage = (stage) => {
    setUnlockedStages(prev => prev.includes(stage) ? prev : [...prev, stage]);
  };

  const completeStage = (stage) => {
    setCompletedStages(prev => prev.includes(stage) ? prev : [...prev, stage]);
  };

  // 1. HR setup execution
  const executeInvite = (name, email, role, dept) => {
    setHireName(name);
    setHireEmail(email);
    setJobRole(role);
    setDepartment(dept);
    
    updateAgentStatus("InviteAgent", "running");
    addLog("SYSTEM", `New hire profile: ${name} | ${role} | ${dept}`, "system");
    
    setTimeout(() => {
      const token = generateSecureHash(name + email);
      setSessionHash(token);
      
      addLog("InviteAgent", `Invite dispatched → ${email}`, "invite");
      addLog("InviteAgent", `Session token: ${token.substring(0, 20)}…`, "invite");
      updateAgentStatus("InviteAgent", "done");
      
      unlockStage("candidateLanding");
      completeStage("hrSetup");
      setActiveStep("candidateLanding");
    }, 1000);
  };

  // 2. ID Verification scanning execution
  const executeDocScan = (docKey) => {
    addLog("VerifyAgent", `OCR scan: ${docKey.toUpperCase()}`, "verify");
    updateAgentStatus("VerifyAgent", "running");
    
    setTimeout(() => {
      const formattedName = hireName.toUpperCase();
      let extractedDetails = {};
      let confidence = 0.98;
      
      if (docKey === "aadhaar") {
        extractedDetails = {
          status: "VERIFIED",
          extracted_name: formattedName,
          doc_number: "XXXX-XXXX-" + Math.floor(1000 + Math.random() * 9000),
          ocr_confidence: 0.99,
          dob_match: "12-05-1998"
        };
        confidence = 0.99;
      } else if (docKey === "pan") {
        extractedDetails = {
          status: "VERIFIED",
          extracted_name: formattedName,
          doc_number: "XXXXX" + Math.floor(1000 + Math.random() * 9000) + "X",
          ocr_confidence: 0.98,
          pan_type: "INDIVIDUAL"
        };
        confidence = 0.98;
      } else if (docKey === "offer") {
        extractedDetails = {
          status: "VERIFIED",
          extracted_name: formattedName,
          ocr_confidence: 0.97,
          offer_signing_status: "SIGNED_OK"
        };
        confidence = 0.97;
      }

      const livenessScore = 0.95 + (Math.random() * 0.04);
      setOcrConfidence(confidence);
      setOcrLiveness(livenessScore);
      
      setOcrResults(prev => ({ ...prev, [docKey]: extractedDetails }));
      setScannedDocs(prev => {
        const next = { ...prev, [docKey]: true };
        const allDone = next.aadhaar && next.pan && next.offer;
        
        if (allDone) {
          updateAgentStatus("VerifyAgent", "done");
          unlockStage("videoInterview");
          completeStage("idVerification");
          addLog("VerifyAgent", `All documents verified. Verification parameters successfully compiled.`, "verify");
        }
        return next;
      });

      addLog("VerifyAgent", `${docKey.toUpperCase()} OK · Confidence: ${confidence}`, "verify");
    }, 1500);
  };

  // 3. Interview question trigger
  const loadInterviewQuestions = () => {
    const list = QUESTION_BANK[department] || QUESTION_BANK["Engineering"];
    setQuestions(list);
    setCurrentQuestionIndex(0);
    setInterviewTranscripts([]);
    setSkillGaps([]);
    updateAgentStatus("VideoAgent", "running");
    addLog("VideoAgent", `Loading ${list.length} interview questions for department: ${department}`, "video");
  };

  // Evaluate candidate answer
  const submitAnswer = (quality) => {
    const q = questions[currentQuestionIndex];
    if (!q) return;

    // Simulated response templates based on department
    const answers = {
      Engineering: {
        good: "To optimize React state I use useCallback and useMemo for expensive computations. I adopt Zustand for decoupled global state avoiding unnecessary re-renders through React.memo boundaries.",
        hesitant: "Uh... maybe using context? Or some memo hooks... I'm not sure about the specific libraries."
      },
      Sales: {
        good: "I map stakeholder pain points then build ROI matrices to bridge executive concerns with technical team requirements.",
        hesitant: "I'd offer discounts and set up lots of meetings to keep everyone happy."
      },
      Marketing: {
        good: "Every creative campaign has CAC and ROAS benchmarks, translating brand lift into quantifiable funnel conversion.",
        hesitant: "I'd make nice designs and check Google Analytics for clicks."
      }
    };

    const deptKey = department in answers ? department : "Engineering";
    const responseText = answers[deptKey][quality];

    addLog("VideoAgent", `Q${currentQuestionIndex + 1} response received. Commencing dynamic NLP evaluation...`, "video");
    
    // Simulate keyword matching
    const matched = q.keywords.filter(kw => responseText.toLowerCase().includes(kw));
    const ratio = matched.length / q.keywords.length;
    let score = 0.5 + (ratio * 0.45);
    score = Math.min(0.99, Math.max(0.4, score + (Math.random() * 0.06 - 0.03)));

    const currentSentiment = {
      confidence: score,
      hesitation: Math.max(0.01, (1.0 - score - 0.12)),
      joy: Math.max(0.01, (score * 0.15))
    };

    setTimeout(() => {
      setSentiment(currentSentiment);
      setAiEmotion(score > 0.72 ? "HIGH CONFIDENCE" : "HESITATION");

      const gap = score < 0.75 ? q.gapIfFailed : null;
      if (gap) {
        setSkillGaps(prev => [...prev, gap]);
      }

      setInterviewTranscripts(prev => {
        const next = [...prev, {
          question_number: q.id,
          difficulty: q.difficulty,
          question: q.question,
          response_summary: responseText,
          sentiment_analysis: currentSentiment,
          nlp_keyword_match: matched,
          eval_score: parseFloat(score.toFixed(2)),
          gap_identified: gap
        }];

        const nextIndex = currentQuestionIndex + 1;
        if (nextIndex < questions.length) {
          setCurrentQuestionIndex(nextIndex);
        } else {
          updateAgentStatus("VideoAgent", "done");
          unlockStage("learningPath");
          completeStage("videoInterview");
          addLog("VideoAgent", "Interview conversation finished. Speech transcription completed.", "video");
        }
        return next;
      });

      addLog("VideoAgent", `Q${currentQuestionIndex + 1} score: ${Math.round(score * 100)}% | Flagged Gap: ${gap || "none"}`, "video");
    }, 1800);
  };

  // 4. Curriculum roadmap assembly
  const buildRoadmap = () => {
    updateAgentStatus("LearningAgent", "running");
    addLog("LearningAgent", `Building tailored curriculum. Gaps identified: ${skillGaps.join(", ") || "none"}`, "learning");
    
    setTimeout(() => {
      const curriculum = {
        week_1: {
          focus: "Internal Architecture & Corporate Security Policies",
          tasks: [
            "Complete internal security compliance course and GDPR directives",
            "Setup local developer sandbox and container workspace configuration"
          ]
        },
        week_2: {
          focus: "Core Role Methodologies & Operations",
          tasks: [
            `Review department-specific ${department} guidelines and standard processes`,
            `Shadow standard operational structures for target role: ${jobRole}`
          ]
        },
        week_3: {
          focus: "Target Skill Enhancements",
          tasks: [
            "Review tech stack libraries and architectural blueprints",
            "Conduct code review pairs on typical operational projects"
          ]
        },
        week_4: {
          focus: "Production Sandbox Deployment",
          tasks: [
            "Fulfill first structured ticket or task assignment under sandboxed environment",
            "Participate in weekly sprint review and project retrospective reviews"
          ]
        }
      };

      if (skillGaps.length > 0) {
        curriculum.week_2.focus = "Remedial Skill Deep Dive: " + skillGaps[0];
        curriculum.week_2.tasks.push("Review technical articles regarding " + skillGaps[0]);
        
        if (skillGaps.length > 1) {
          curriculum.week_3.focus = "Architectural Expansion: " + skillGaps[1];
          curriculum.week_3.tasks.push("Complete sandbox exercises resolving issues regarding " + skillGaps[1]);
        }
      }

      setRoadmap(curriculum);
      updateAgentStatus("LearningAgent", "done");
      unlockStage("hrReport");
      completeStage("learningPath");
      addLog("LearningAgent", "Personalized 30-day curriculum successfully constructed.", "learning");
    }, 1500);
  };

  // 5. Final Report compiling
  const compileFinalReport = () => {
    updateAgentStatus("ReportAgent", "running");
    addLog("ReportAgent", "Compiling GDPR-encrypted compliance bundle...", "report");
    
    setTimeout(() => {
      const verifyScore = ocrConfidence || 0.98;
      const scoresSum = interviewTranscripts.reduce((sum, t) => sum + t.eval_score, 0);
      const avgInterview = interviewTranscripts.length > 0 ? (scoresSum / interviewTranscripts.length) : 0.85;
      
      const finalScore = Math.round((verifyScore * 0.3 + avgInterview * 0.7) * 100);
      setReadinessScore(finalScore);

      const auditHash = generateSecureHash(hireName + jobRole + department);
      setReportHash(auditHash);

      updateAgentStatus("ReportAgent", "done");
      completeStage("hrReport");
      addLog("ReportAgent", `Readiness score compiled: ${finalScore}/100. Audit logs archived.`, "report");
      addLog("SYSTEM", "Onboarding pipeline complete. Records sealed in compliance vault.", "system");
    }, 1500);
  };

  // Reset entire flow
  const resetOnboarding = () => {
    stopCamera();
    setActiveStep("hrSetup");
    setUnlockedStages(["hrSetup"]);
    setCompletedStages([]);
    setHireName("");
    setHireEmail("");
    setJobRole("");
    setDepartment("Engineering");
    setSessionHash("");
    setScannedDocs({ aadhaar: false, pan: false, offer: false });
    setOcrResults({});
    setOcrConfidence(0);
    setOcrLiveness(0);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setInterviewTranscripts([]);
    setSkillGaps([]);
    setSentiment({ confidence: 0, hesitation: 0, joy: 0 });
    setAiEmotion("STANDBY");
    setRoadmap(null);
    setReadinessScore(0);
    setReportHash("");
    setAgentStatuses({
      InviteAgent: "idle",
      VerifyAgent: "idle",
      VideoAgent: "idle",
      LearningAgent: "idle",
      ReportAgent: "idle"
    });
    setLogs([
      { id: Math.random(), agent: "SYSTEM", message: "OnboardAI reset. Pipeline cleared. Ready for new hire.", type: "system", timestamp: new Date().toLocaleTimeString() }
    ]);
  };

  return (
    <OnboardingContext.Provider value={{
      activeStep, setActiveStep,
      unlockedStages, completedStages,
      hireName, hireEmail, jobRole, department, sessionHash,
      scannedDocs, ocrResults, ocrConfidence, ocrLiveness,
      questions, currentQuestionIndex, interviewTranscripts, skillGaps, sentiment, aiEmotion,
      roadmap,
      readinessScore, reportHash,
      logs, addLog,
      agentStatuses, updateAgentStatus,
      cameraStream, cameraActive, cameraError,
      startCamera, stopCamera,
      executeInvite, executeDocScan, loadInterviewQuestions, submitAnswer, buildRoadmap, compileFinalReport, resetOnboarding
    }}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => useContext(OnboardingContext);

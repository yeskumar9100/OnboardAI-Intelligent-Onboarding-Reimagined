/**
 * OnboardIQ — App Controller (app.js)
 * Handles: navigation, stage transitions, webcam, OCR simulation,
 *          interview NLP, learning path build, report generation.
 */
document.addEventListener("DOMContentLoaded", () => {

  // ─── STATE ──────────────────────────────────────────────────────────────────
  const state = {
    stage: 0,
    unlockedStages: ["hrSetup"],
    hireName: "",
    hireEmail: "",
    jobRole: "",
    department: "Engineering",
    sessionHash: "",
    scannedDocs: { aadhaar: false, pan: false, offer: false },
    questions: [],
    currentQuestionIndex: 0,
    interviewTranscripts: [],
    skillGaps: [],
    agentOutputs: { invite: null, verify: {}, video: null, learning: null, report: null },
    cameraStream: null,
    cameraActive: false
  };

  // ─── DOM REFS ────────────────────────────────────────────────────────────────
  const views = {
    hrSetup:           document.getElementById("view-hr-setup"),
    candidateLanding:  document.getElementById("view-candidate-landing"),
    idVerification:    document.getElementById("view-id-verification"),
    videoInterview:    document.getElementById("view-video-interview"),
    learningPath:      document.getElementById("view-learning-path"),
    hrReport:          document.getElementById("view-hr-report")
  };

  const navItems = {
    hrSetup:          document.getElementById("nav-setup"),
    candidateLanding: document.getElementById("nav-landing"),
    idVerification:   document.getElementById("nav-verify"),
    videoInterview:   document.getElementById("nav-interview"),
    learningPath:     document.getElementById("nav-learning"),
    hrReport:         document.getElementById("nav-report")
  };

  const navBadges = {
    hrSetup:          document.getElementById("nav-badge-setup"),
    candidateLanding: document.getElementById("nav-badge-landing"),
    idVerification:   document.getElementById("nav-badge-verify"),
    videoInterview:   document.getElementById("nav-badge-interview"),
    learningPath:     document.getElementById("nav-badge-learning"),
    hrReport:         document.getElementById("nav-badge-report")
  };

  const consoleLogsEl      = document.getElementById("console-tab-logs");
  const sessionKeyEl        = document.getElementById("session-key-display");
  const sessionKeyConsoleEl = document.getElementById("session-key-console");
  const sidebarNameEl       = document.getElementById("sidebar-candidate-name");
  const sidebarRoleEl       = document.getElementById("sidebar-candidate-role");
  const headerProgressBar   = document.getElementById("header-progress-bar");
  const headerProgressLabel = document.getElementById("header-progress-label");

  // ─── HELPERS: TOAST ──────────────────────────────────────────────────────────
  const toastContainer = document.getElementById("toast-container");

  window.showToast = function(message, type = "info", icon = null) {
    const iconMap = { success: "check_circle", info: "info", warn: "warning", error: "error" };
    const t = document.createElement("div");
    t.className = `toast toast-${type}`;
    t.innerHTML = `<span class="material-symbols-outlined text-[16px]" style="font-variation-settings:'FILL' 1;">${icon || iconMap[type]}</span><span class="flex-1">${message}</span><button onclick="this.parentElement.remove()" style="opacity:0.5;font-size:16px;line-height:1;">✕</button>`;
    toastContainer.appendChild(t);
    setTimeout(() => {
      t.classList.add("removing");
      setTimeout(() => t.remove(), 350);
    }, 4000);
  };

  // ─── HELPERS: CONSOLE LOG ─────────────────────────────────────────────────────
  function log(agent, msg, cls = "system") {
    const colorMap = {
      system: "rgba(204,195,216,0.45)", invite: "#4cd7f6", verify: "#d2bbff",
      video: "#f59e0b", learning: "#0ce688", report: "#ff5e97", cam: "#06B6D4", warn: "#f59e0b"
    };
    const ts = new Date().toISOString().slice(11, 19);
    const el = document.createElement("div");
    el.style.cssText = `color:${colorMap[cls]||colorMap.system};margin-bottom:3px;`;
    const prefix = agent ? `[${agent}] ` : "";
    el.innerHTML = `<span style="color:rgba(76,215,246,0.6);">&gt;</span> <span style="color:rgba(150,150,180,0.5);">[${ts}]</span> ${prefix}${msg}`;
    consoleLogsEl.appendChild(el);
    consoleLogsEl.scrollTop = consoleLogsEl.scrollHeight;

    // Security audit log
    if (cls === "verify" || cls === "cam") {
      const auditEl = document.getElementById("security-audit-log");
      const a = document.createElement("div");
      a.className = "text-secondary/60";
      a.textContent = `[${ts}] ${prefix}${msg}`;
      auditEl.appendChild(a);
    }
  }

  // ─── HELPERS: NAVIGATION ─────────────────────────────────────────────────────
  function showView(key) {
    Object.entries(views).forEach(([k, v]) => {
      v.classList.remove("active");
    });
    // Small delay for animation
    requestAnimationFrame(() => {
      views[key].classList.add("active");
    });

    // Update nav items
    Object.entries(navItems).forEach(([k, el]) => {
      el.classList.toggle("active", k === key);
    });

    // Update header progress
    const stageOrder = ["hrSetup","candidateLanding","idVerification","videoInterview","learningPath","hrReport"];
    const idx = stageOrder.indexOf(key);
    const pct = Math.round((idx / 5) * 100);
    headerProgressBar.style.width = pct + "%";
    headerProgressLabel.textContent = `${idx}/5`;
  }

  // Public navigation (for sidebar onclick)
  window.appNavigateTo = function(key) {
    if (state.unlockedStages.includes(key)) {
      showView(key);
    } else {
      showToast("Complete the previous step to unlock this stage.", "warn");
    }
  };

  function unlockStage(key) {
    if (!state.unlockedStages.includes(key)) {
      state.unlockedStages.push(key);
    }
    const badge = navBadges[key];
    if (badge) {
      badge.className = "nav-badge badge-complete text-[9px]";
      badge.textContent = "READY";
    }
    navItems[key] && navItems[key].classList.remove("opacity-50");
  }

  function markStageDone(key) {
    const badge = navBadges[key];
    if (badge) {
      badge.className = "nav-badge badge-complete text-[9px]";
      badge.textContent = "DONE ✓";
    }
  }

  // ─── HELPERS: AGENT STATUS IN SIDEBAR ────────────────────────────────────────
  const agentDotIds = {
    InviteAgent:   0,
    VerifyAgent:   1,
    VideoAgent:    2,
    LearningAgent: 3,
    ReportAgent:   4
  };

  function setAgentStatus(name, status) {
    const rows = document.querySelectorAll("#sidebar-agent-status > div");
    const idx = agentDotIds[name];
    if (idx == null || !rows[idx]) return;
    const dot = rows[idx].querySelector(".agent-status-dot");
    const label = rows[idx].querySelector("span:last-child");
    dot.className = "agent-status-dot " + status;
    label.textContent = status.toUpperCase();
  }

  // ─── CAMERA FUNCTIONS ─────────────────────────────────────────────────────────
  const liveVideoEl        = document.getElementById("live-camera-video");
  const interviewVideoEl   = document.getElementById("interview-camera-video");
  const simCamEl           = document.getElementById("simulated-camera-view");
  const camLiveBadge       = document.getElementById("cam-live-badge");
  const camSimBadge        = document.getElementById("cam-sim-badge");
  const btnCamStart        = document.getElementById("btn-cam-start");
  const btnCamStop         = document.getElementById("btn-cam-stop");
  const permBanner         = document.getElementById("cam-permission-banner");

  window.appCameraStart = async function() {
    try {
      log("CAM", "Requesting camera access via getUserMedia...", "cam");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false
      });
      state.cameraStream = stream;
      state.cameraActive = true;

      // Attach to both video elements
      liveVideoEl.srcObject = stream;
      liveVideoEl.classList.add("active");
      interviewVideoEl.srcObject = stream;
      interviewVideoEl.style.display = "block";

      // Hide placeholder, show live badge
      simCamEl.style.display = "none";
      camLiveBadge.style.display = "flex";
      camSimBadge.style.display = "none";
      btnCamStart.style.display = "none";
      btnCamStop.style.display = "flex";
      permBanner.classList.remove("show");

      // Update candidate label
      const lbl = document.getElementById("candidate-stream-label");
      if (lbl) lbl.textContent = "Candidate — Live Webcam";

      log("CAM", "Camera feed active. getUserMedia stream attached.", "cam");
      showToast("Camera activated successfully!", "success", "videocam");

    } catch (err) {
      log("CAM", `Camera access denied: ${err.message}. Using simulation.`, "warn");
      showToast("Camera access denied. Running in simulation mode.", "warn", "videocam_off");
      permBanner.classList.add("show");
      state.cameraActive = false;
    }
  };

  window.appCameraStop = function() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach(t => t.stop());
      state.cameraStream = null;
    }
    liveVideoEl.srcObject = null;
    liveVideoEl.classList.remove("active");
    interviewVideoEl.srcObject = null;
    interviewVideoEl.style.display = "none";
    simCamEl.style.display = "flex";
    camLiveBadge.style.display = "none";
    camSimBadge.style.display = "flex";
    btnCamStart.style.display = "flex";
    btnCamStop.style.display = "none";
    state.cameraActive = false;
    log("CAM", "Camera stream stopped.", "cam");
    showToast("Camera stopped.", "info");
  };

  // ─── STAGE 0: HR SETUP ────────────────────────────────────────────────────────
  document.getElementById("btn-launch-pipeline").addEventListener("click", () => {
    const name  = document.getElementById("input-hire-name").value.trim();
    const email = document.getElementById("input-hire-email").value.trim();
    const role  = document.getElementById("input-job-role").value.trim();
    const dept  = document.getElementById("input-department").value;

    if (!name || !email || !role) {
      showToast("Please fill in all fields before initializing the pipeline.", "error");
      return;
    }

    state.hireName   = name;
    state.hireEmail  = email;
    state.jobRole    = role;
    state.department = dept;

    log("SYSTEM", `New hire profile: ${name} | ${role} | ${dept}`, "system");
    setAgentStatus("InviteAgent", "running");

    const res = window.onboardingAgents.InviteAgent.execute(name, email, role, dept);
    state.agentOutputs.invite = res;
    state.sessionHash = res.output.secure_invite_token;

    const shortKey = state.sessionHash.substring(0, 24) + "…";
    sessionKeyEl.textContent = shortKey;
    if (sessionKeyConsoleEl) sessionKeyConsoleEl.textContent = "KEY: " + shortKey;

    log("InviteAgent", `Invite dispatched → ${email}`, "invite");
    log("InviteAgent", `Session token: ${state.sessionHash.substring(0, 20)}…`, "invite");
    setAgentStatus("InviteAgent", "done");

    // Update sidebar info
    sidebarNameEl.textContent = name;
    sidebarRoleEl.textContent = role + " · " + dept;

    // Unlock & populate candidate portal
    document.getElementById("landing-hire-name").textContent = name;
    document.getElementById("landing-job-role").textContent  = role;
    document.getElementById("landing-department").textContent = dept;

    unlockStage("candidateLanding");
    markStageDone("hrSetup");
    navBadges.hrSetup.textContent = "DONE ✓";

    showToast(`Pipeline initialized for ${name}!`, "success", "rocket_launch");

    // Update JSON output tab
    updateJsonTab();

    setTimeout(() => showView("candidateLanding"), 600);
  });

  // ─── STAGE 1: CANDIDATE LANDING ───────────────────────────────────────────────
  document.getElementById("btn-start-verification").addEventListener("click", () => {
    unlockStage("idVerification");
    showView("idVerification");
    log("SYSTEM", "Biometric camera interface launched.", "system");
    setAgentStatus("VerifyAgent", "running");

    // Auto-request camera
    window.appCameraStart();
  });

  // ─── STAGE 2: ID VERIFICATION ─────────────────────────────────────────────────
  const docBtns = {
    aadhaar: document.getElementById("btn-upload-aadhaar"),
    pan:     document.getElementById("btn-upload-pan"),
    offer:   document.getElementById("btn-upload-offer")
  };
  const laser         = document.getElementById("scan-laser");
  const ocrTerminal   = document.getElementById("ocr-extracted-data");
  const ocrConfEl     = document.getElementById("ocr-confidence-val");
  const ocrLiveEl     = document.getElementById("ocr-liveness-val");
  const statusBadge   = document.getElementById("verify-status-badge");
  const statusInd     = document.getElementById("ocr-status-indicator");
  const proceedBtn    = document.getElementById("btn-proceed-interview");
  const hintText      = document.getElementById("verify-hint-text");

  // Doc tick indicators
  const docTicks = {
    aadhaar: document.getElementById("doc-tick-aadhaar"),
    pan:     document.getElementById("doc-tick-pan"),
    offer:   document.getElementById("doc-tick-offer")
  };

  Object.keys(docBtns).forEach(docKey => {
    docBtns[docKey].addEventListener("click", () => {
      // Highlight active button
      Object.values(docBtns).forEach(b => {
        b.style.cssText = "";
        b.classList.remove("active-doc-btn");
      });
      docBtns[docKey].style.cssText = "border-color:rgba(76,215,246,0.45);color:#4cd7f6;background:rgba(76,215,246,0.1);";
      triggerScan(docKey);
    });
  });

  function triggerScan(docKey) {
    // Start laser
    laser.classList.add("active");
    statusInd.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>SCANNING`;
    statusInd.className = "badge-recording flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold";
    statusBadge.className = "badge-recording px-3 py-1 rounded-full text-[10px] font-bold";
    statusBadge.textContent = "SCANNING…";
    ocrTerminal.innerHTML = `<span style="color:#4cd7f6;">&gt;</span> Initiating neural OCR for ${docKey.toUpperCase()}...\n<span style="color:#4cd7f6;">&gt;</span> Biometric grid alignment in progress...`;

    log("VerifyAgent", `OCR scan: ${docKey.toUpperCase()}`, "verify");

    // Animate the doc-tick as scanning
    if (docTicks[docKey]) {
      docTicks[docKey].style.background = "rgba(124,58,237,0.15)";
      docTicks[docKey].style.border = "1px solid rgba(124,58,237,0.4)";
    }

    setTimeout(() => {
      laser.classList.remove("active");
      const res = window.onboardingAgents.VerifyAgent.execute(docKey, state.hireName);
      state.agentOutputs.verify[docKey] = res;
      state.scannedDocs[docKey] = true;

      const d = res.output.extracted_details;
      let html = "";
      const iconGreen = (t) => `<span style="color:#0ce688;font-weight:700;">${t} ✓</span>`;

      if (docKey === "aadhaar") {
        html = `<span style="color:rgba(204,195,216,0.5);">DOC TYPE:</span> <span style="font-weight:600;color:#e8dfee;">AADHAAR NATIONAL ID</span>\n<span style="color:rgba(204,195,216,0.5);">NAME:</span> ${iconGreen(d.extracted_name)}\n<span style="color:rgba(204,195,216,0.5);">UID:</span> <span style="color:#e8dfee;">${d.doc_number}</span>\n<span style="color:rgba(204,195,216,0.5);">DOB:</span> <span style="color:#e8dfee;">${d.dob_match}</span>\n<span style="color:rgba(204,195,216,0.5);">BIOMETRIC:</span> ${iconGreen("VERIFIED")}`;
      } else if (docKey === "pan") {
        html = `<span style="color:rgba(204,195,216,0.5);">DOC TYPE:</span> <span style="color:#e8dfee;font-weight:600;">PAN CARD (${d.pan_type})</span>\n<span style="color:rgba(204,195,216,0.5);">HOLDER:</span> ${iconGreen(d.extracted_name)}\n<span style="color:rgba(204,195,216,0.5);">PAN NO:</span> <span style="color:#e8dfee;">${d.doc_number}</span>\n<span style="color:rgba(204,195,216,0.5);">TAX STATUS:</span> ${iconGreen("COMPLIANT")}`;
      } else {
        html = `<span style="color:rgba(204,195,216,0.5);">DOC TYPE:</span> <span style="color:#e8dfee;font-weight:600;">SIGNED OFFER LETTER</span>\n<span style="color:rgba(204,195,216,0.5);">CANDIDATE:</span> ${iconGreen(d.extracted_name)}\n<span style="color:rgba(204,195,216,0.5);">CONTRACT:</span> ${iconGreen("DIGITALLY SIGNED")}`;
      }

      ocrTerminal.innerHTML = html;
      ocrConfEl.textContent = Math.round(res.confidence_score * 100) + "%";
      ocrLiveEl.textContent = Math.round(res.output.biometric_matching.face_match_score * 100) + "%";

      // Mark doc tick green
      if (docTicks[docKey]) {
        docTicks[docKey].style.background = "rgba(12,230,136,0.1)";
        docTicks[docKey].style.border = "1px solid rgba(12,230,136,0.3)";
        docTicks[docKey].innerHTML = `<span class="material-symbols-outlined text-[14px]" style="color:#0ce688;font-variation-settings:'FILL' 1;">check_circle</span>`;
      }

      statusInd.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-current"></span>VERIFIED`;
      statusInd.className = "badge-complete flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold";
      statusBadge.className = "badge-complete px-3 py-1 rounded-full text-[10px] font-bold";
      statusBadge.textContent = "VERIFIED ✓";

      log("VerifyAgent", `${docKey.toUpperCase()} OK · Confidence: ${res.confidence_score}`, "verify");
      showToast(`${docKey.charAt(0).toUpperCase()+docKey.slice(1)} verified successfully!`, "success");

      const allDone = state.scannedDocs.aadhaar && state.scannedDocs.pan && state.scannedDocs.offer;
      if (allDone) {
        proceedBtn.disabled = false;
        proceedBtn.classList.remove("opacity-40", "cursor-not-allowed");
        hintText.textContent = "All documents verified ✓ Ready to proceed.";
        hintText.style.color = "#0ce688";
        setAgentStatus("VerifyAgent", "done");
        unlockStage("videoInterview");
        markStageDone("idVerification");
        showToast("Identity verification complete! Proceeding to interview.", "success", "verified_user");
        updateJsonTab();
      }
    }, 2400);
  }

  proceedBtn.addEventListener("click", () => {
    showView("videoInterview");
    log("SYSTEM", "WebRTC session establishing for video interview...", "system");
    setAgentStatus("VideoAgent", "running");
    initInterview();
  });

  // ─── STAGE 3: VIDEO INTERVIEW ─────────────────────────────────────────────────
  const aiBubbleText    = document.getElementById("ai-bubble-text");
  const transcriptEl    = document.getElementById("speech-transcript");
  const questionCounter = document.getElementById("question-counter");
  const completeBtn     = document.getElementById("btn-complete-interview");
  let waveTimer = null;

  const mockAnswers = {
    "Engineering": {
      good: [
        "To optimize React state I use useCallback and useMemo for expensive computations. I adopt Zustand for decoupled global state avoiding unnecessary re-renders through React.memo boundaries.",
        "I use mutual TLS between services, AES-256-GCM for data at rest, and OAuth2/OIDC for authorization. All secrets are managed via Vault with rotation policies.",
        "For distributed transactions I apply the Saga Pattern with compensating transactions and Kafka-backed transactional outbox for exactly-once delivery guarantees."
      ],
      hesitant: [
        "Uh... maybe using context? Or some memo hooks... I'm not sure about the specific libraries.",
        "Just HTTPS should be enough... maybe cookies for tokens? Not sure about AES specifics.",
        "SQL transactions across all databases? Or retry logic if something fails..."
      ]
    },
    "Sales": {
      good: [
        "I map stakeholder pain points then build ROI matrices to bridge executive concerns with technical team requirements.",
        "I cross-reference historical pipeline velocity with regression models, weighting churn risk against qualified pipeline.",
        "When competitors undercut price I redirect to TCO and long-term value, demonstrating proprietary differentiation."
      ],
      hesitant: [
        "I'd offer discounts and set up lots of meetings to keep everyone happy.",
        "I'd look at what we sold last year and estimate something similar.",
        "I'd try to match their price or offer free features."
      ]
    },
    "Marketing": {
      good: [
        "Every creative campaign has CAC and ROAS benchmarks, translating brand lift into quantifiable funnel conversion.",
        "Multi-touch attribution uses time-decay and linear models across all six channels with proper credit distribution.",
        "For SPAs I implement SSR or pre-rendering to ensure search crawlers receive full HTML during hydration."
      ],
      hesitant: [
        "I'd make nice designs and check Google Analytics for clicks.",
        "Last-click attribution since that's what most dashboards show.",
        "SEO is just keyword stuffing into meta tags."
      ]
    }
  };

  function initInterview() {
    if (!window.onboardingAgents) { log("SYSTEM", "Error: agents.js not loaded.", "warn"); return; }
    state.questions = window.onboardingAgents.VideoAgent.getQuestionsForDepartment(state.department);
    state.currentQuestionIndex = 0;
    state.interviewTranscripts = [];
    state.skillGaps = [];
    renderQuestion();
  }

  function renderQuestion() {
    const q = state.questions[state.currentQuestionIndex];
    if (!q) return;
    questionCounter.textContent = `${state.currentQuestionIndex + 1} / ${state.questions.length}`;
    aiBubbleText.textContent = `"[Q${state.currentQuestionIndex + 1}/${state.questions.length} · ${q.difficulty}] ${q.question}"`;
    transcriptEl.innerHTML = `<span style="color:#4cd7f6;">&gt;</span> Awaiting candidate response...`;

    // Update difficulty nodes
    const diffKey = q.difficulty.toLowerCase().split(" ")[0];
    document.querySelectorAll(".diff-node").forEach(n => {
      const match = n.getAttribute("data-diff") === diffKey;
      n.className = "diff-node px-2 py-1 rounded text-[9px] font-bold " + (match ? "badge-active" : "badge-pending");
    });

    log("VideoAgent", `Q${state.currentQuestionIndex + 1} [${q.difficulty}]: ${q.question.substring(0, 50)}...`, "video");
  }

  function animateWave(on) {
    const bars = document.querySelectorAll("#user-speech-visual .wave-bar");
    if (on) {
      waveTimer = setInterval(() => {
        bars.forEach(b => { b.style.height = (3 + Math.random() * 26) + "px"; });
      }, 90);
    } else {
      clearInterval(waveTimer);
      bars.forEach(b => { b.style.height = "4px"; });
    }
  }

  function submitAnswer(quality) {
    document.getElementById("btn-sim-answer-good").disabled = true;
    document.getElementById("btn-sim-answer-hesitant").disabled = true;

    const q = state.questions[state.currentQuestionIndex];
    const dept = state.department in mockAnswers ? state.department : "Engineering";
    const text = (mockAnswers[dept][quality][state.currentQuestionIndex]) || mockAnswers["Engineering"][quality][0];

    animateWave(true);
    transcriptEl.innerHTML = `<span style="color:#4cd7f6;">&gt;</span> Transcribing speech...\n"${text.substring(0, 65)}..."`;

    setTimeout(() => {
      animateWave(false);
      const evalRes = window.onboardingAgents.VideoAgent.evaluateAnswer(text, q);

      state.interviewTranscripts.push({
        question_number: q.id, difficulty: q.difficulty, question: q.question,
        response_summary: text, sentiment_analysis: evalRes.sentiment,
        nlp_keyword_match: evalRes.keywordsMatched,
        eval_score: parseFloat(evalRes.score.toFixed(2)), gap_identified: evalRes.gap
      });
      if (evalRes.gap) state.skillGaps.push(evalRes.gap);

      transcriptEl.innerHTML = `<span style="font-weight:700;color:#ccc3d8;">Q${state.currentQuestionIndex + 1} Response:</span>\n"${text}"\n\n<span style="color:rgba(204,195,216,0.5);">Keywords: [${evalRes.keywordsMatched.join(", ")}]\nScore: </span><span style="color:#0ce688;font-weight:700;">${Math.round(evalRes.score * 100)}%</span>`;

      // Sentiment bars
      updateSentiment(evalRes.sentiment);

      // AI emotion badge
      const emBadge = document.getElementById("ai-emotion-badge");
      if (emBadge) emBadge.textContent = evalRes.score > 0.72 ? "HIGH CONFIDENCE" : "HESITATION";

      log("VideoAgent", `Q${state.currentQuestionIndex + 1} score: ${Math.round(evalRes.score * 100)}% | Gaps: ${evalRes.gap || "none"}`, "video");

      state.currentQuestionIndex++;
      setTimeout(() => {
        if (state.currentQuestionIndex < state.questions.length) {
          document.getElementById("btn-sim-answer-good").disabled = false;
          document.getElementById("btn-sim-answer-hesitant").disabled = false;
          renderQuestion();
        } else {
          questionCounter.textContent = `${state.questions.length} / ${state.questions.length} ✓`;
          aiBubbleText.textContent = `"Interview complete. Thank you, ${state.hireName}. Compiling NLP analysis and generating your personalized learning roadmap..."`;
          completeBtn.disabled = false;
          completeBtn.classList.remove("opacity-40", "cursor-not-allowed");
          setAgentStatus("VideoAgent", "done");
          unlockStage("learningPath");
          markStageDone("videoInterview");
          showToast("Interview complete! Learning path is being generated.", "success", "school");
          updateJsonTab();
        }
      }, 1200);
    }, 2600);
  }

  function updateSentiment(s) {
    [["confidence", s.confidence, "#0ce688"], ["hesitation", s.hesitation, "#f59e0b"], ["joy", s.joy, "#4cd7f6"]].forEach(([key, val, color]) => {
      document.getElementById(`sentiment-fill-${key}`).style.width = (val * 100) + "%";
      document.getElementById(`sentiment-fill-${key}`).style.background = color;
      document.getElementById(`sentiment-pct-${key}`).textContent = Math.round(val * 100) + "%";
    });
  }

  document.getElementById("btn-sim-answer-good").addEventListener("click", () => submitAnswer("good"));
  document.getElementById("btn-sim-answer-hesitant").addEventListener("click", () => submitAnswer("hesitant"));

  completeBtn.addEventListener("click", () => {
    showView("learningPath");
    setAgentStatus("LearningAgent", "running");
    log("LearningAgent", `Building curriculum. Gaps identified: ${state.skillGaps.join(", ") || "none"}`, "learning");
    buildLearningPath();
  });

  // ─── STAGE 4: LEARNING PATH ────────────────────────────────────────────────────
  function buildLearningPath() {
    const res = window.onboardingAgents.LearningAgent.execute(state.jobRole, state.department, state.skillGaps);
    state.agentOutputs.learning = res;

    document.getElementById("learning-path-title").textContent = `30-Day Path — ${state.hireName}`;

    // Gap chips
    const chipsEl = document.getElementById("gap-chips-container");
    chipsEl.innerHTML = state.skillGaps.length === 0
      ? `<span class="badge-complete flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold"><span class="material-symbols-outlined text-[12px]" style="font-variation-settings:'FILL' 1;">check_circle</span>No Gaps Identified</span>`
      : state.skillGaps.map(g => `<span class="badge-warn flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold"><span class="material-symbols-outlined text-[11px]">priority_high</span>${g}</span>`).join("");

    // Week cards
    const container = document.getElementById("timeline-roadmap-container");
    container.innerHTML = "";
    const roadmap = res.output.personalized_30_day_roadmap;

    Object.keys(roadmap).forEach((weekKey, i) => {
      const week = roadmap[weekKey];
      const card = document.createElement("div");
      card.className = "glass-card rounded-xl p-5 flex flex-col gap-3 relative overflow-hidden";

      const tasks = week.tasks.map(t =>
        `<li class="flex items-start gap-2 text-xs text-on-surface-variant/80 leading-relaxed">
          <span class="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style="background:linear-gradient(135deg,#7C3AED,#06B6D4);"></span>${t}
        </li>`
      ).join("");

      card.innerHTML = `
        ${i === 0 ? `<div class="absolute top-0 left-0 right-0 h-[3px] rounded-t-xl" style="background:linear-gradient(90deg,#7C3AED,#06B6D4);"></div>` : ""}
        <div class="flex items-center justify-between ${i === 0 ? "pt-2" : ""}">
          <span class="font-mono text-[10px] font-bold text-secondary tracking-widest">WEEK 0${i + 1}</span>
          ${i === 0 ? `<span class="badge-active px-2 py-0.5 rounded-full text-[9px] font-bold">ACTIVE</span>` : ""}
        </div>
        <h3 class="font-bold text-white text-sm leading-snug">${week.focus}</h3>
        <ul class="flex flex-col gap-2">${tasks}</ul>`;
      container.appendChild(card);
    });

    setAgentStatus("LearningAgent", "done");
    unlockStage("hrReport");
    markStageDone("learningPath");
    log("LearningAgent", "30-day curriculum generated.", "learning");
    updateJsonTab();
  }

  document.getElementById("btn-generate-report").addEventListener("click", () => {
    showView("hrReport");
    setAgentStatus("ReportAgent", "running");
    log("ReportAgent", "Compiling GDPR-encrypted compliance bundle...", "report");
    buildReport();
  });

  // ─── STAGE 5: HR REPORT ────────────────────────────────────────────────────────
  function buildReport() {
    const videoRes = window.onboardingAgents.VideoAgent.execute(state.department, state.interviewTranscripts);
    state.agentOutputs.video = videoRes;

    const reportRes = window.onboardingAgents.ReportAgent.execute(state.hireName, state.jobRole, state.department, state.agentOutputs);
    state.agentOutputs.report = reportRes;

    const score = reportRes.output.readiness_score;
    document.getElementById("report-score-num").textContent = score;

    const circle = document.getElementById("circular-score-fill");
    const circumference = 2 * Math.PI * 42;
    circle.style.strokeDasharray = circumference;
    requestAnimationFrame(() => {
      circle.style.strokeDashoffset = circumference - (score / 100) * circumference;
    });

    document.getElementById("rep-hire-name").textContent    = state.hireName;
    document.getElementById("rep-job-role").textContent      = state.jobRole;
    document.getElementById("rep-department").textContent    = state.department;
    document.getElementById("rep-hash").textContent          = reportRes.output.session_security_hash;

    if (score < 75) {
      const box = document.getElementById("exceptions-panel-box");
      box.style.cssText = "background:rgba(255,51,102,0.08);border:1px solid rgba(255,51,102,0.25);color:#ff5e97;border-radius:0.75rem;padding:1rem;display:flex;gap:0.75rem;align-items:flex-start;";
      document.getElementById("exceptions-text").textContent =
        "Readiness score below 75. Flags raised from interview analysis. HR review recommended before Day 1.";
    }

    setAgentStatus("ReportAgent", "done");
    markStageDone("hrReport");
    log("ReportAgent", `Readiness score: ${score}/100. Audit archived.`, "report");
    log("SYSTEM", "Onboarding pipeline complete. Records sealed in compliance vault.", "system");
    showToast(`Onboarding complete! Readiness: ${score}/100`, "success", "assessment");
    updateJsonTab();
  }

  // ─── JSON OUTPUT ─────────────────────────────────────────────────────────────
  function updateJsonTab() {
    const jsonEl = document.getElementById("json-output-view");
    if (jsonEl) {
      jsonEl.textContent = JSON.stringify({
        pipeline_session: state.sessionHash,
        candidate: { name: state.hireName, email: state.hireEmail, role: state.jobRole, department: state.department },
        agent_outputs: state.agentOutputs
      }, null, 2);
    }
  }

  document.getElementById("btn-export-json").addEventListener("click", () => {
    updateJsonTab();
    const data = document.getElementById("json-output-view").textContent;
    navigator.clipboard.writeText(data)
      .then(() => showToast("JSON pipeline data copied to clipboard!", "success", "content_copy"))
      .catch(() => showToast("Copy failed — open console for JSON output.", "error"));
  });

  // ─── RESET ────────────────────────────────────────────────────────────────────
  document.getElementById("btn-restart-simulation").addEventListener("click", () => {
    // Stop camera
    window.appCameraStop();

    // Reset state
    Object.assign(state, {
      stage: 0, unlockedStages: ["hrSetup"],
      scannedDocs: { aadhaar: false, pan: false, offer: false },
      agentOutputs: { invite: null, verify: {}, video: null, learning: null, report: null },
      interviewTranscripts: [], skillGaps: [], currentQuestionIndex: 0, sessionHash: ""
    });

    // Reset nav badges
    Object.entries(navBadges).forEach(([k, el]) => {
      if (k === "hrSetup") { el.className = "nav-badge badge-active"; el.textContent = "ACTIVE"; }
      else { el.className = "nav-badge badge-pending text-[9px]"; el.textContent = "LOCKED"; }
    });

    // Reset sidebar
    sidebarNameEl.textContent = "—";
    sidebarRoleEl.textContent = "No pipeline active";
    sessionKeyEl.textContent = "PENDING_AUTH";
    if (sessionKeyConsoleEl) sessionKeyConsoleEl.textContent = "KEY: PENDING";

    // Reset agents
    ["InviteAgent","VerifyAgent","VideoAgent","LearningAgent","ReportAgent"].forEach(a => setAgentStatus(a, "idle"));

    // Reset progress bar
    headerProgressBar.style.width = "0%";
    headerProgressLabel.textContent = "0/5";

    // Reset verify UI
    proceedBtn.disabled = true;
    proceedBtn.classList.add("opacity-40", "cursor-not-allowed");
    hintText.textContent = "Scan all 3 documents to unlock.";
    hintText.style.color = "";
    ocrConfEl.textContent = "--%";
    ocrLiveEl.textContent = "--%";
    ocrTerminal.innerHTML = `<span style="color:#4cd7f6;">&gt;</span> Ready. Select document type to initiate scan.`;
    statusInd.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-current"></span>STANDBY`;
    statusInd.className = "badge-active flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold";
    statusBadge.className = "badge-active px-3 py-1 rounded-full text-[10px] font-bold";
    statusBadge.textContent = "STANDBY";

    // Reset doc ticks
    Object.values(docTicks).forEach((el, i) => {
      if (!el) return;
      el.style.cssText = "";
      const icons = ["badge", "credit_card", "description"];
      el.innerHTML = `<span class="material-symbols-outlined text-on-surface-variant/40 text-[16px]">${icons[i]}</span>`;
    });

    // Reset doc buttons
    Object.values(docBtns).forEach(b => { b.style.cssText = ""; });
    docBtns.aadhaar.style.cssText = "border-color:rgba(76,215,246,0.4);color:#4cd7f6;background:rgba(76,215,246,0.08);";

    // Reset console
    consoleLogsEl.innerHTML = `<div style="color:rgba(204,195,216,0.35);">&gt; OnboardIQ reset. Pipeline cleared. Ready for new hire.</div>`;
    document.getElementById("json-output-view").textContent = "// Pipeline reset. Start a new onboarding session.";

    // Reset interview
    completeBtn.disabled = true;
    completeBtn.classList.add("opacity-40", "cursor-not-allowed");
    questionCounter.textContent = "0 / 3";

    showView("hrSetup");
    showToast("Simulation reset. Ready for new hire.", "info", "refresh");
  });

  log("SYSTEM", "OnboardIQ v2.0 initialized. All agents standing by.", "system");
});

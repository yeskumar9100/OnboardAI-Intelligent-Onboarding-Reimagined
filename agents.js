/**
 * AetherFlow Autonomous Onboarding Agent Engines
 * Defines specialized agents participating in the pipeline.
 */

// Encryption Helper (Simulates local GDPR encryption)
function generateSecureHash(inputString) {
  let hash = 0;
  for (let i = 0; i < inputString.length; i++) {
    const char = inputString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'secure_sha256_' + Math.abs(hash).toString(16) + Math.random().toString(36).substring(2, 8);
}

class InviteAgent {
  constructor() {
    this.name = "InviteAgent";
  }

  execute(candidateName, candidateEmail, jobRole, department) {
    const token = generateSecureHash(candidateName + candidateEmail);
    const inviteUrl = `https://onboard.techcorp.ai/invite/${token}`;
    
    return {
      agent_name: this.name,
      status: "COMPLETED",
      output: {
        invite_sent: true,
        recipient_name: candidateName,
        email: candidateEmail,
        phone: "+1-555-0199",
        delivery_methods: ["email", "sms"],
        secure_invite_token: token,
        invite_url: inviteUrl,
        timestamp: new Date().toISOString()
      },
      confidence_score: 1.0,
      next_action: "VerifyAgent"
    };
  }
}

class VerifyAgent {
  constructor() {
    this.name = "VerifyAgent";
  }

  // Simulates OCR processing for specific uploaded doc types
  execute(docType, candidateName) {
    const isSuccess = true;
    let confidence = 0.98;
    let extractedDetails = {};

    const formattedName = candidateName.toUpperCase();

    if (docType === "aadhaar") {
      extractedDetails = {
        status: "VERIFIED",
        extracted_name: formattedName,
        doc_number: "XXXX-XXXX-" + Math.floor(1000 + Math.random() * 9000),
        ocr_confidence: 0.99,
        dob_match: "12-05-1998"
      };
      confidence = 0.99;
    } else if (docType === "pan") {
      extractedDetails = {
        status: "VERIFIED",
        extracted_name: formattedName,
        doc_number: "XXXXX" + Math.floor(1000 + Math.random() * 9000) + "X",
        ocr_confidence: 0.98,
        pan_type: "INDIVIDUAL"
      };
      confidence = 0.98;
    } else if (docType === "offer") {
      extractedDetails = {
        status: "VERIFIED",
        extracted_name: formattedName,
        ocr_confidence: 0.97,
        offer_signing_status: "SIGNED_OK"
      };
      confidence = 0.97;
    }

    return {
      agent_name: this.name,
      status: "COMPLETED",
      output: {
        verification_type: "Identity & Offer Letter Verification",
        document_scanned: docType,
        extracted_details: extractedDetails,
        biometric_matching: {
          status: "VERIFIED",
          face_match_score: 0.95 + (Math.random() * 0.04),
          liveness_check: "PASSED"
        },
        anomaly_checks: {
          name_mismatch_detected: false,
          tampering_detected: false,
          suspicious_lighting_flag: false
        },
        gdpr_compliance: {
          encryption_algorithm: "AES-GCM-256",
          data_purging_schedule: "Immediate post-verification audit"
        }
      },
      confidence_score: confidence,
      next_action: "VideoAgent"
    };
  }
}

class VideoAgent {
  constructor() {
    this.name = "VideoAgent";
    // Setup question bank by department
    this.questionBank = {
      "Engineering": [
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
      "Sales": [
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
          question: "How do you systematically handle objection frameworks relating to competitors pricing undercut schemes?",
          keywords: ["differentiation", "tco", "features", "positioning"],
          gapIfFailed: "Competitive pricing objection handling"
        }
      ],
      "Marketing": [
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
  }

  getQuestionsForDepartment(dept) {
    // Default to Engineering if department not found
    return this.questionBank[dept] || this.questionBank["Engineering"];
  }

  evaluateAnswer(answerText, questionObj) {
    const matchedKeywords = [];
    const textLower = answerText.toLowerCase();
    
    questionObj.keywords.forEach(keyword => {
      if (textLower.includes(keyword)) {
        matchedKeywords.push(keyword);
      }
    });

    const keywordRatio = matchedKeywords.length / questionObj.keywords.length;
    let evalScore = 0.5 + (keywordRatio * 0.45); // score between 0.5 and 0.95
    
    // Add small random fluctuation for authenticity
    evalScore = Math.min(0.99, Math.max(0.4, evalScore + (Math.random() * 0.06 - 0.03)));

    // Generate simulated NLP sentiment based on evalScore
    const sentiment = {
      confidence: evalScore,
      hesitation: Math.max(0.01, (1.0 - evalScore - 0.15)),
      joy: Math.max(0.01, (evalScore * 0.1))
    };

    return {
      score: evalScore,
      sentiment: sentiment,
      keywordsMatched: matchedKeywords,
      gap: evalScore < 0.75 ? questionObj.gapIfFailed : null
    };
  }

  execute(department, transcripts) {
    // Collect final evaluation metrics
    let totalScore = 0;
    const gaps = [];

    transcripts.forEach(t => {
      totalScore += t.eval_score;
      if (t.gap_identified) {
        gaps.push(t.gap_identified);
      }
    });

    const overallProficiency = transcripts.length > 0 ? (totalScore / transcripts.length) : 0.8;

    return {
      agent_name: this.name,
      status: "COMPLETED",
      output: {
        video_session_id: "session_webrtc_" + Math.random().toString(36).substring(2, 10),
        candidate_greeting_delivered: true,
        interview_transcript: transcripts,
        overall_technical_proficiency: parseFloat(overallProficiency.toFixed(2)),
        communication_score: parseFloat((0.85 + Math.random() * 0.1).toFixed(2)),
        flagged_behavioral_anomalies: [],
        detected_skill_gaps: gaps
      },
      confidence_score: 0.92,
      next_action: "LearningAgent"
    };
  }
}

class LearningAgent {
  constructor() {
    this.name = "LearningAgent";
  }

  execute(jobRole, department, skillGaps) {
    // Setup default curriculum framework
    const weeks = {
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

    // If gaps exist, inject custom remedial focus points
    if (skillGaps && skillGaps.length > 0) {
      weeks.week_2.focus = "Remedial Skill Deep Dive: " + skillGaps[0];
      weeks.week_2.tasks.push("Review technical articles regarding " + skillGaps[0]);
      
      if (skillGaps.length > 1) {
        weeks.week_3.focus = "Architectural Expansion: " + skillGaps[1];
        weeks.week_3.tasks.push("Complete sandbox exercises resolving issues regarding " + skillGaps[1]);
      }
    }

    return {
      agent_name: this.name,
      status: "COMPLETED",
      output: {
        identified_gaps: skillGaps,
        personalized_30_day_roadmap: weeks
      },
      confidence_score: 0.95,
      next_action: "ReportAgent"
    };
  }
}

class ReportAgent {
  constructor() {
    this.name = "ReportAgent";
  }

  execute(candidateName, jobRole, department, allAgentOutputs) {
    // Aggregate data and calculate final score
    const verifyScore = allAgentOutputs.verify ? allAgentOutputs.verify.confidence_score : 0.95;
    const videoScore = allAgentOutputs.video ? allAgentOutputs.video.output.overall_technical_proficiency : 0.85;
    
    const readinessScore = Math.round((verifyScore * 0.3 + videoScore * 0.7) * 100);
    const sessionToken = generateSecureHash(candidateName + jobRole + department);

    return {
      agent_name: this.name,
      status: "COMPLETED",
      output: {
        summary_report_id: "rep_onboard_" + Math.floor(1000 + Math.random() * 9000),
        readiness_score: readinessScore,
        compliance_status: {
          identity_verified: true,
          background_checks: "PASSED",
          gdpr_compliant: true,
          data_encrypted: true
        },
        audit_trail: {
          invite_agent_run: "SUCCESS",
          verification_agent_run: "SUCCESS",
          video_agent_run: "SUCCESS",
          learning_agent_run: "SUCCESS"
        },
        hr_dashboard_status: "DELIVERED",
        session_security_hash: sessionToken,
        anomalies_flagged_for_review: []
      },
      confidence_score: 0.99,
      next_action: "ONBOARDING_PIPELINE_COMPLETE"
    };
  }
}

// Global Exports for Client
window.onboardingAgents = {
  InviteAgent: new InviteAgent(),
  VerifyAgent: new VerifyAgent(),
  VideoAgent: new VideoAgent(),
  LearningAgent: new LearningAgent(),
  ReportAgent: new ReportAgent()
};

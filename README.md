# OnboardAI — Autonomous AI Onboarding Platform

OnboardAI is a high-fidelity, agentic AI employee onboarding platform built with **React 18 + Vite** and **Tailwind CSS**. It orchestrates a suite of five simulated autonomous AI agents to manage HR candidate initialization, biometric identity checks, automated technical Q&A video calls, personalized curriculum roadmaps, and HR compliance auditing.

---

## 💎 Features & Visual System

*   **HR Dashboard Initialization:** Form parameter interfaces for HR administrators to register candidates, triggering secure invite tokens and encrypted telemetry caches.
*   **Biometric Identity Scanner:** High-fidelity document scanner interface supporting **live webcam streams** via `navigator.mediaDevices.getUserMedia`. Displays continuous animated scanner laser bars and bounding boxes for real-time document OCR (Aadhaar, PAN, Offer Letter).
*   **Agentic AI Video Interview:** Futuristic split-screen video call layout (pulsing animated AI interviewer avatar alongside the candidate's live camera feed). Renders real-time dynamic vocal waveforms and a speech NLP dashboard matching sentiment values (Confidence, Hesitation, Joy) and transcribed keyword parameters.
*   **Adaptive 30-Day Curriculum:** Custom week-by-week checklist curriculum maps generated automatically based on individual skill gaps diagnosed during the video interview.
*   **Secure Analytics Report:** Analytics suite featuring circular SVG dashboard progress rings tracking overall readiness index, compliance checkboxes, secure hashes, and telemetry JSON exporters.
*   **Agent Telemetry Console:** Collage collapsible bottom shell stream that prints real-time status statements from active agents and raw JSON state monitors.

---

## 🛠️ Tech Stack

*   **Runtime Framework:** React 18
*   **Routing Architecture:** React Router DOM v6
*   **Development Engine:** Vite
*   **Styling & Design System:** Tailwind CSS + custom glassmorphism components
*   **Graphic Elements:** Lucide React icons

---

## 📂 Project Structure

```bash
OnboardAI/
├── src/
│   ├── components/
│   │   ├── AgentConsole.jsx     # Bottom sliding logs terminal & JSON exporter
│   │   ├── Header.jsx           # Pipeline indicator progress bar & time metrics
│   │   ├── Sidebar.jsx          # Stage locking tree & Agent status dots
│   │   └── StepProgress.jsx     # Step components
│   ├── context/
│   │   └── OnboardingContext.jsx# Global state, webcam binds & Agent controllers
│   ├── pages/
│   │   ├── AIVideoInterview.jsx # Splitscreen video feed, waveform & NLP graphs
│   │   ├── CandidatePortal.jsx  # Greeting portal & step trackers
│   │   ├── HRReport.jsx         # Circular SVG readiness gauge & data sealer
│   │   ├── HRSetup.jsx          # HR candidate configuration inputs
│   │   ├── IDVerification.jsx   # OCR laser verification scanner
│   │   └── LearningPath.jsx     # Weekly checklist maps & gaps chips
│   ├── App.jsx                  # Main router boundaries & overall wrapper
│   ├── index.css                # Global animations, HSL colors & scrollbars
│   └── main.jsx                 # Entry bootstrappers
├── index.html                   # HTML entry portal
├── package.json                 # Project dependencies & launch scripts
├── postcss.config.js            # PostCSS CSS parser config
├── tailwind.config.js           # Extended theme palettes & glass shadows
└── vite.config.js               # React plugins & server network configurations
```

---

## 🧠 Autonomous AI Agent Architecture

The platform simulates a pipelined agent lifecycle designed to guide the candidate's onboarding path autonomously:

1.  **InviteAgent:** Verifies candidate parameters and generates a secure verification token based on candidate parameters.
2.  **VerifyAgent:** Parses document structural components using simulated OCR grids, validating PII parameters, biometric face match liveness (95%+ match index), and tamper anomalies.
3.  **VideoAgent:** Selects adaptive question sheets matching department classifications (Engineering, Sales, Marketing), monitors keyword matches, and evaluates emotional liveness metrics.
4.  **LearningAgent:** Isolates flagged knowledge anomalies and generates a structured 30-day course checklist roadmap addressing knowledge deficiencies.
5.  **ReportAgent:** Aggregates telemetry parameters, compiles a composite candidate readiness score, and seals audits within local memory.

---

## 💻 Getting Started

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yeskumar9100/OnboardAI-Intelligent-Onboarding-Reimagined.git
    cd OnboardAI-Intelligent-Onboarding-Reimagined
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Local Execution

Launch the development server with live reloading:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build

Bundle production assets:
```bash
npm run build
```
Vite will compile and compress code outputs into the production-ready `dist/` folder.
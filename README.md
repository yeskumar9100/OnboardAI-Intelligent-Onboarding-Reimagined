# OnboardAI — Autonomous AI Onboarding Platform

OnboardAI is an agentic, AI-powered employee onboarding platform built to automate document verification, interactive video interviews, customized curriculum roadmaps, and HR compliance reporting.

## 🚀 Key Features

* **HR Setup & Initialization:** Dynamically initialize candidates with automatic secure token and key generation using the simulated `InviteAgent`.
* **Biometric Identity Scanner:** Secure document verification portal (Aadhaar, PAN, Offer Letter) supporting live device camera input and animated OCR extraction telemetry via `VerifyAgent`.
* **AI Video Interview Portal:** Fully interactive split-screen video call interface featuring voice waveform animations, automated question sheets by department, and live assess graphs (sentiment, confidence, joy, hesitation) run by `VideoAgent`.
* **Personalized 30-Day Roadmap:** Automatically designs weekly curriculum modules and checklist tasks tailored to individual skill-gaps diagnosed by `LearningAgent`.
* **HR Report Dashboard:** Renders circular SVG progress bars tracking overall candidate readiness, compliance audit trails, security keys, exception alerts, and telemetry exporters.
* **Agent Logger Console:** Bottom collapsible terminal parsing system and agent-level telemetry logs in real-time.

---

## 🛠️ Tech Stack

* **Core Framework:** React 18
* **Build Utility:** Vite
* **Routing System:** React Router DOM v6
* **Styling Foundation:** Tailwind CSS
* **Icon Engine:** Lucide React

---

## 💻 Getting Started

### Prerequisites

* Node.js (v18 or higher)
* npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yeskumar9100/OnboardAI-Intelligent-Onboarding-Reimagined.git
   cd OnboardAI-Intelligent-Onboarding-Reimagined
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Execution

Launch the development server with hot-reload:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build

Compile and bundle the production builds:
```bash
npm run build
```
The output assets will be generated in the `dist/` directory.
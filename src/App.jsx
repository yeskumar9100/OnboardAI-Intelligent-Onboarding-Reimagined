import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { OnboardingProvider, useOnboarding } from './context/OnboardingContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import AgentConsole from './components/AgentConsole';
import HRSetup from './pages/HRSetup';
import CandidatePortal from './pages/CandidatePortal';
import IDVerification from './pages/IDVerification';
import AIVideoInterview from './pages/AIVideoInterview';
import LearningPath from './pages/LearningPath';
import HRReport from './pages/HRReport';

function AppContent() {
  const { activeStep, setActiveStep, unlockedStages } = useOnboarding();
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Map step keys to router paths
  const stepToPath = {
    hrSetup: "/",
    candidateLanding: "/portal",
    idVerification: "/verify",
    videoInterview: "/interview",
    learningPath: "/learning",
    hrReport: "/report"
  };

  const pathToStep = {
    "/": "hrSetup",
    "/portal": "candidateLanding",
    "/verify": "idVerification",
    "/interview": "videoInterview",
    "/learning": "learningPath",
    "/report": "hrReport"
  };

  // Sync active step to URL path
  useEffect(() => {
    const targetPath = stepToPath[activeStep];
    if (targetPath && location.pathname !== targetPath) {
      navigate(targetPath);
    }
  }, [activeStep]);

  // Sync URL path back to active step (supporting browser back/forward)
  useEffect(() => {
    const targetStep = pathToStep[location.pathname];
    if (targetStep && unlockedStages.includes(targetStep)) {
      setActiveStep(targetStep);
    } else if (targetStep) {
      // If locked, redirect back to active step path
      navigate(stepToPath[activeStep]);
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background text-[#e8dfee] flex flex-col font-sans relative overflow-x-hidden select-none">
      
      {/* Background ambient radial glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
        <div className="absolute top-[-20%] left-[-10%] w-[55%] h-[55%] rounded-full bg-primary/10 filter blur-[90px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-secondary/10 filter blur-[100px]"></div>
      </div>

      {/* Top Header */}
      <Header isConsoleOpen={isConsoleOpen} setIsConsoleOpen={setIsConsoleOpen} />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex relative z-10">
        
        {/* Left Side Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Page Router Workspace */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-28">
          <Routes>
            <Route path="/" element={<HRSetup />} />
            <Route path="/portal" element={<CandidatePortal />} />
            <Route path="/verify" element={<IDVerification />} />
            <Route path="/interview" element={<AIVideoInterview />} />
            <Route path="/learning" element={<LearningPath />} />
            <Route path="/report" element={<HRReport />} />
          </Routes>
        </main>
      </div>

      {/* Bottom sliding Agent Console panel */}
      <AgentConsole isOpen={isConsoleOpen} setIsOpen={setIsConsoleOpen} />
    </div>
  );
}

export default function App() {
  return (
    <OnboardingProvider>
      <AppContent />
    </OnboardingProvider>
  );
}

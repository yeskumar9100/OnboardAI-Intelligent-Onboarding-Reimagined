import React, { useState } from 'react';
import { useOnboarding } from '../context/OnboardingContext';
import { Sparkles, User, Mail, Briefcase, Building, Rocket, Shield, Key, Brain } from 'lucide-react';

export default function HRSetup() {
  const { executeInvite } = useOnboarding();
  const [name, setName] = useState("Sarah Jenkins");
  const [email, setEmail] = useState("sarah.jenkins@techcorp.com");
  const [role, setRole] = useState("Senior Full-Stack Engineer");
  const [dept, setDept] = useState("Engineering");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role.trim()) {
      setError("Please fill in all candidate configuration parameters.");
      return;
    }
    setError("");
    executeInvite(name.trim(), email.trim(), role.trim(), dept);
  };

  return (
    <div className="p-8 flex flex-col gap-8 max-w-4xl animate-fade-in animate-[slideUp_0.35s_ease_forwards]">
      {/* Hero Intro */}
      <div>
        <div className="inline-flex items-center gap-2 badge-active px-3 py-1 rounded-full text-[11px] font-bold tracking-widest mb-4">
          <Sparkles className="h-3 w-3 text-primary animate-spin" />
          AGENTIC AI PIPELINE ACTIVE
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight leading-tight">
          Autonomous Employee<br />Onboarding System
        </h1>
        <p className="text-sm md:text-base text-on-surface-variant/80 max-w-xl leading-relaxed">
          Conduct enterprise-grade onboarding — document verification, live video interview, personalized learning — entirely through autonomous AI agents.
        </p>
      </div>

      {/* Stats Widgets Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-primary mb-1">5</div>
          <div className="text-[10px] text-on-surface-variant/60 font-semibold uppercase tracking-wider">AI Agents</div>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-secondary mb-1">0</div>
          <div className="text-[10px] text-on-surface-variant/60 font-semibold uppercase tracking-wider">Human HR Needed</div>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-tertiary mb-1">100%</div>
          <div className="text-[10px] text-on-surface-variant/60 font-semibold uppercase tracking-wider">Encrypted</div>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-[#0ce688] mb-1">GDPR</div>
          <div className="text-[10px] text-on-surface-variant/60 font-semibold uppercase tracking-wider">Compliant</div>
        </div>
      </div>

      {/* Form Container */}
      <div className="glass-card rounded-2xl p-6 md:p-8 max-w-2xl">
        <div className="mb-6">
          <span className="text-[11px] font-black tracking-[1.5px] text-primary uppercase">New Hire Initialization</span>
          <p className="text-on-surface-variant/60 text-xs mt-1">Define candidate properties to launch the onboarding pipeline.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="badge-error p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black tracking-widest text-[#ccc3d8]/60 uppercase">Candidate Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/40 h-4 w-4" />
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Jenkins" 
                  className="w-full bg-[#100d16]/60 border border-white/10 hover:border-white/20 focus:border-primary focus:ring-1 focus:ring-primary pl-9 pr-4 py-3 rounded-lg text-sm transition-all text-[#e8dfee] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black tracking-widest text-[#ccc3d8]/60 uppercase">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/40 h-4 w-4" />
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah.jenkins@techcorp.com" 
                  className="w-full bg-[#100d16]/60 border border-white/10 hover:border-white/20 focus:border-primary focus:ring-1 focus:ring-primary pl-9 pr-4 py-3 rounded-lg text-sm transition-all text-[#e8dfee] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black tracking-widest text-[#ccc3d8]/60 uppercase">Job Role</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/40 h-4 w-4" />
                <input 
                  type="text" 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Senior Full-Stack Engineer" 
                  className="w-full bg-[#100d16]/60 border border-white/10 hover:border-white/20 focus:border-primary focus:ring-1 focus:ring-primary pl-9 pr-4 py-3 rounded-lg text-sm transition-all text-[#e8dfee] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black tracking-widest text-[#ccc3d8]/60 uppercase">Department</label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/40 h-4 w-4" />
                <select 
                  value={dept} 
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full bg-[#100d16]/60 border border-white/10 hover:border-white/20 focus:border-primary pl-9 pr-4 py-3 rounded-lg text-sm transition-all text-[#e8dfee] outline-none appearance-none cursor-pointer"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Sales">Sales</option>
                  <option value="Marketing">Marketing</option>
                  <option value="HR">Human Resources</option>
                  <option value="Product">Product</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-3 flex-wrap">
            <button 
              type="submit" 
              className="px-6 py-3.5 bg-gradient-to-r from-primary to-secondary hover:shadow-primary hover:-translate-y-0.5 rounded-xl text-white font-black text-xs tracking-wider flex items-center gap-2 cursor-pointer transition-all duration-200"
            >
              <span>INITIALIZE PIPELINE</span>
              <Rocket className="h-4 w-4" />
            </button>
            <span className="text-[#ccc3d8]/40 text-xs">All fields required to proceed</span>
          </div>
        </form>
      </div>

      {/* Security Credentials Footer banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
        <div className="glass-card rounded-xl p-5 flex gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
            <Shield className="h-5 w-5 text-primary-dim" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs mb-1">Identity Guard OCR</h4>
            <p className="text-on-surface-variant/70 text-[10.5px] leading-relaxed">Aadhaar, PAN & biometric liveness verified before interview begins.</p>
          </div>
        </div>
        
        <div className="glass-card rounded-xl p-5 flex gap-4">
          <div className="w-10 h-10 rounded-full bg-secondary/20 border border-secondary/30 flex items-center justify-center shrink-0">
            <Key className="h-5 w-5 text-secondary-fixed" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs mb-1">Zero HR Exposure</h4>
            <p className="text-on-surface-variant/70 text-[10.5px] leading-relaxed">PII encrypted AES-256-GCM in sandboxed processes. GDPR compliance.</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 flex gap-4">
          <div className="w-10 h-10 rounded-full bg-tertiary/20 border border-tertiary/30 flex items-center justify-center shrink-0">
            <Brain className="h-5 w-5 text-tertiary-dim" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs mb-1">Adaptive NLP Engine</h4>
            <p className="text-on-surface-variant/70 text-[10.5px] leading-relaxed">Real-time speech analysis adjusts question difficulty dynamically.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

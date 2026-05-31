/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Users, 
  LineChart, 
  Cpu, 
  FileText, 
  TrendingUp, 
  Zap, 
  Award, 
  CheckCircle,
  HelpCircle,
  Smartphone,
  Globe,
  Briefcase,
  ArrowRight
} from 'lucide-react';
import { UserRole } from '../types';

interface LandingPageProps {
  onJoin: (role: UserRole) => void;
  onEnterSimulator: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onJoin, onEnterSimulator }) => {
  return (
    <div id="landing-container" className="bg-slate-50 text-slate-900 min-h-screen overflow-x-hidden selection:bg-indigo-600 selection:text-white">
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Primary Header Navbar */}
      <header id="nav-header" className="sticky top-0 z-50 glass backdrop-blur-md border-b border-slate-200 bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-md">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-xl tracking-tight text-slate-900">
                Trust Middleware
              </span>
              <span className="block text-[9px] font-mono tracking-widest text-cyan-600 uppercase font-semibold">
                Alternative Credit Engine
              </span>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#problem" className="hover:text-cyan-600 transition-colors">The Problem</a>
            <a href="#how-it-works" className="hover:text-cyan-600 transition-colors">How It Works</a>
            <a href="#statistics" className="hover:text-cyan-600 transition-colors">Impact stats</a>
            <a href="#features" className="hover:text-cyan-600 transition-colors">Core Features</a>
            <a href="#team" className="hover:text-cyan-600 transition-colors">Advisory Board</a>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              id="cta-sim-header"
              onClick={onEnterSimulator}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 transition-all text-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Zap className="w-4 h-4 text-cyan-500 fill-cyan-500" />
              <span>Launch Simulator</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="hero" className="relative pt-24 pb-20 md:pt-32 md:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div id="hero-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-550/10 border border-indigo-200 text-indigo-700 text-xs font-semibold tracking-wide">
              <Award className="w-3.5 h-3.5 text-indigo-600" />
              <span>Financing Underbanked Micro-Merchants Globally</span>
            </div>
            
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-950 tracking-tight leading-none">
              Transforming <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-indigo-600 to-indigo-700">Trust</span> <br />
              Into Capital Eligible Credit
            </h1>
            
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Helping invisible merchants become financially visible through alternative trust intelligence. We quantify social stand, psychometric consistency, and utility reliability into bank-secure guarantees.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                id="hero-play-sandbox"
                onClick={onEnterSimulator}
                className="px-8 py-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white flex items-center justify-center gap-2 cursor-pointer shadow-md hover:scale-[1.01] transition-all"
              >
                <span>Launch Interactive Sandbox</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              
              <a
                href="#how-it-works"
                className="px-8 py-4 rounded-xl text-sm font-semibold bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                Learn Methodology
              </a>
            </div>

            <div className="pt-2 flex items-center justify-center lg:justify-start gap-8 border-t border-slate-200">
              <div>
                <span className="block font-display font-bold text-2xl text-slate-900">0%</span>
                <span className="text-xs text-slate-500 font-mono uppercase font-semibold">Asset Collateral Needed</span>
              </div>
              <div className="w-px h-10 bg-slate-200" />
              <div>
                <span className="block font-display font-bold text-2xl text-slate-900">4.8★</span>
                <span className="text-xs text-slate-500 font-mono uppercase font-semibold">Community Rating</span>
              </div>
              <div className="w-px h-10 bg-slate-200" />
              <div>
                <span className="block font-display font-bold text-2xl text-slate-900">100k+</span>
                <span className="text-xs text-slate-500 font-mono uppercase font-semibold">Unserved Lives Touched</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            {/* High-Fidelity Simulated Scorecard Visual */}
            <div className="relative w-full max-w-md">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-3xl blur-xl opacity-20" />
              <div className="relative bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-6 shadow-xl">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-slate-500">Micro-Merchant profile</h4>
                      <h3 className="font-display font-bold text-md text-slate-900">Amina Mwangi</h3>
                    </div>
                  </div>
                  <div className="px-2 py-1 rounded bg-green-500/10 border border-green-500/25">
                    <span className="text-xs font-mono font-bold text-green-600">Vetted</span>
                  </div>
                </div>

                {/* Simulated scoring gauge circle in canvas-styled design */}
                <div className="flex flex-col items-center py-6 border-y border-slate-100 relative">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    {/* SVG Progress Circle */}
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="rgba(148, 163, 184, 0.1)" strokeWidth="6" fill="transparent" />
                      <circle cx="50" cy="50" r="40" stroke="url(#cyanIndigoGrad)" strokeWidth="6" strokeDasharray="251.2" strokeDashoffset="40" strokeLinecap="round" fill="transparent" />
                      <defs>
                        <linearGradient id="cyanIndigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#0891b2" />
                          <stop offset="100%" stopColor="#4f46e5" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="font-display font-black text-4xl text-slate-900 leading-none">84</span>
                      <span className="text-[10px] text-cyan-600 font-mono tracking-widest uppercase font-bold">Excellent</span>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 mt-3 font-mono font-medium">Dynamic Multi-dimensional Aggregate Score</span>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-500">Financial Consistency</span>
                      <span className="text-indigo-600 font-bold font-mono">88%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-cyan-600 to-indigo-600 rounded-full" style={{ width: '88%' }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-500">Community Social Vouching</span>
                      <span className="text-indigo-600 font-bold font-mono">92%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-cyan-600 to-indigo-600 rounded-full" style={{ width: '92%' }} />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 text-[11px] bg-yellow-50 p-3 rounded-lg border border-yellow-150 text-yellow-800 font-mono leading-none items-center font-semibold">
                  <Cpu className="w-4 h-4 shrink-0 text-yellow-600" />
                  <span>Recommendation: Credit Eligible (Fast Track)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement Section */}
      <section id="problem" className="py-20 bg-slate-100 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="font-display font-bold text-xs tracking-wider text-cyan-600 uppercase font-mono">
              The Systematic Gap
            </h2>
            <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Traditional Collateral Excludes Millions of Merchants
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              Mainstream banks lock out micro-merchants simply because they lack property deeds, corporate registries, or structured digital bank accounts. These high-performing retailers have active cash flow, pay utilities consistently, and are completely trustworthy members of their local business guilds—yet remain <strong>financially invisible</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14">
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                <Globe className="w-6 h-6 text-red-600" />
              </div>
              <h4 className="font-display font-bold text-lg text-slate-900">Asset Exclusivity</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Traditional credit bureaus evaluate mortgages and land. Without titled capital, micro-merchants cannot claim formal credit lines.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-display font-bold text-lg text-slate-900">Invisible Ledgers</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Daily cash invoices and raw purchase tickets go completely undocumented, leaving zero financial breadcrumbs on standard networks.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <h4 className="font-display font-bold text-lg text-slate-900">Guild Isolation</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Social vouching and leader backing remain inside the market, failing to translate into structured credit recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Trust Middleware Works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="font-display font-bold text-xs tracking-wider text-indigo-600 uppercase font-mono">
              The Architecture
            </h2>
            <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-950">
              Sovereign Trust Extraction Protocol
            </h3>
            <p className="text-slate-600 text-sm">
              How our platform translates community relationships and raw receipts into structured underwriting assets.
            </p>
          </div>

          <div className="relative">
            {/* Visual connecting axis line */}
            <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-200 -translate-y-1/2 hidden lg:block" />
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative z-10">
              <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-4 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-display font-bold text-cyan-600 border border-slate-200 shadow-inner">
                  01
                </div>
                <h4 className="font-display font-bold text-lg text-slate-900">Agent Onboarding</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Field agents verify local business stalls physically, and scan merchant identity proofs and location details.
                </p>
              </div>

              <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-4 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-display font-bold text-cyan-600 border border-slate-200 shadow-inner">
                  02
                </div>
                <h4 className="font-display font-bold text-lg text-slate-900">Raw Invoice Scans</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Receipts from local wholesale suppliers are extracted automatically via mock client-side OCR parsing vectors.
                </p>
              </div>

              <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-4 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-display font-bold text-indigo-600 border border-slate-200 shadow-inner">
                  03
                </div>
                <h4 className="font-display font-bold text-lg text-slate-900">Community Attest</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Surrounding suppliers, local distributors, and respected elders vouch for the merchant with custom credit biases.
                </p>
              </div>

              <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl space-y-4 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-display font-bold text-indigo-600 border border-slate-200 shadow-inner">
                  04
                </div>
                <h4 className="font-display font-bold text-lg text-slate-900">Rating Pipeline</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A high-fidelity dynamic trust scoring engine outputs confidence markers, instantly queryable by partner MFIs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inclusion Stats Section */}
      <section id="statistics" className="py-16 bg-slate-100 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="font-display font-bold text-xs tracking-widest text-cyan-600 uppercase font-mono">Fintech Impact metrics</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white rounded-xl border border-slate-200 text-center space-y-2 shadow-sm">
              <span className="block text-4xl font-display font-black text-slate-900">Rs. 1,600B</span>
              <span className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Unaddressed Credit Gap</span>
            </div>
            <div className="p-6 bg-white rounded-xl border border-slate-200 text-center space-y-2 shadow-sm">
              <span className="block text-4xl font-display font-black text-cyan-600">95%</span>
              <span className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">MFI Repayment Standard</span>
            </div>
            <div className="p-6 bg-white rounded-xl border border-slate-200 text-center space-y-2 shadow-sm">
              <span className="block text-4xl font-display font-black text-indigo-600">350M+</span>
              <span className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Unbanked Retailers</span>
            </div>
            <div className="p-6 bg-white rounded-xl border border-slate-200 text-center space-y-2 shadow-sm">
              <span className="block text-4xl font-display font-black text-slate-900">&lt; 3 Min</span>
              <span className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Aggregate Scoring Speed</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-12">
            <div className="lg:max-w-md space-y-6">
              <h2 className="font-display font-bold text-xs tracking-wider text-indigo-600 uppercase font-mono">
                System Capabilities
              </h2>
              <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-950">
                Next-Gen Alternative Underwriting Tools
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                By deploying modular tools, field officers collect secure variables on microfinance journeys directly, avoiding bulky offline applications.
              </p>
              
              <div className="space-y-4 pt-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-sm text-slate-900">Instant Data Ingress</h5>
                    <p className="text-xs text-slate-500">Upload receipts securely from simple field terminals.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-sm text-slate-900">Community Reference Mapping</h5>
                    <p className="text-xs text-slate-500">Track local social capital indicators and vouches.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-sm text-slate-900">Psychometric Profiling</h5>
                    <p className="text-xs text-slate-500">Simple cognitive indicators measuring commitment and discipline.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:max-w-2xl bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl relative shadow-md">
              <div className="absolute top-4 right-4 text-[10px] text-indigo-600 font-bold font-mono uppercase bg-indigo-50 px-2 py-0.5 rounded">LIVE PREVIEW</div>
              <h4 className="font-display text-lg font-bold text-slate-900 mb-6 font-semibold">Simulation Sandbox Previews</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  <h5 className="font-semibold text-sm text-slate-900">Receipt OCR Extract</h5>
                  <p className="text-xs text-slate-500">Simulate parsing suppliers invoices to capture real data points including amounts and timestamps immediately.</p>
                </div>

                <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                  <h5 className="font-semibold text-sm text-slate-900">MFI Underwriting</h5>
                  <p className="text-xs text-slate-500">Banks filter merchants based on dynamic scoring metrics and issue instantly confident microfinance credit quotes.</p>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-indigo-550/5 border border-indigo-100 flex items-center justify-between">
                <span className="text-xs text-indigo-800 font-semibold">Ready to examine the high-fidelity simulator?</span>
                <button
                  onClick={onEnterSimulator}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-lg text-white transition-all cursor-pointer shadow-sm"
                >
                  Enter Sandbox
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Selection Call to Action */}
      <section id="role-cta" className="py-20 bg-slate-100 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="max-w-2xl mx-auto space-y-4">
            <h3 className="font-display font-bold text-xs tracking-widest text-cyan-600 uppercase font-mono">Sandbox Demo Access</h3>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">Join As A Stakeholder</h2>
            <p className="text-slate-600 text-sm">Select a user profile below to simulate the complete alternative credit underwriting flow.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-5 hover:border-slate-350 transition-all flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center mx-auto text-cyan-600">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-base text-slate-900">Field Agent Role</h4>
                <p className="text-xs text-slate-500">Onboard merchants, scan invoices, configure utility profiles, and write references.</p>
              </div>
              <button
                onClick={() => onJoin('agent')}
                className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-xs font-bold text-cyan-700 border border-slate-200 transition-all cursor-pointer"
              >
                Log In as Agent
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-5 hover:border-slate-350 transition-all flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mx-auto text-indigo-600">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-base text-slate-900">Micro-Merchant Role</h4>
                <p className="text-xs text-slate-500">Examine credit ratings breakdown, fill psychometric discipline metrics, see timelines.</p>
              </div>
              <button
                onClick={() => onJoin('merchant')}
                className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-xs font-bold text-indigo-700 border border-slate-200 transition-all cursor-pointer"
              >
                Log In as Merchant
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-5 hover:border-slate-350 transition-all flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mx-auto text-purple-600">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-base text-slate-900">Financial Institution</h4>
                <p className="text-xs text-slate-500">Search merchant list, inspect trust breakdowns, run underwriting models, review stats.</p>
              </div>
              <button
                onClick={() => onJoin('institution')}
                className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-xs font-bold text-purple-700 border border-slate-200 transition-all cursor-pointer"
              >
                Log In as Institution
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Advisory Board Team Section */}
      <section id="team" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="font-display font-bold text-xs tracking-wider text-cyan-600 uppercase font-mono">
              The Innovators
            </h2>
            <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Pioneering Alternative Credit Systems
            </h3>
            <p className="text-slate-600 text-sm">
              Our multidisciplinary team blending microfinance policy with decentralized ledger design.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 rounded-2xl bg-white text-center space-y-4 border border-slate-200 shadow-sm">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 mx-auto flex items-center justify-center font-display font-black text-white text-lg border border-slate-200">
                DM
              </div>
              <div>
                <h4 className="font-display font-bold text-slate-900">Dr. Amina Mwangi</h4>
                <p className="text-xs text-cyan-600 font-mono mt-1 font-semibold">Chief Risk Anthropologist</p>
                <p className="text-[11px] text-slate-500 mt-2">12+ years in micro-finance credit policies in East Africa.</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white text-center space-y-4 border border-slate-200 shadow-sm">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-650 mx-auto flex items-center justify-center font-display font-black text-white text-lg border border-slate-200">
                TL
              </div>
              <div>
                <h4 className="font-display font-bold text-slate-900">Tariq Lin</h4>
                <p className="text-xs text-indigo-600 font-mono mt-1 font-semibold">Lead Systems Architect</p>
                <p className="text-[11px] text-slate-500 mt-2">Former core payments engineer at Plaid & Mercury.</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white text-center space-y-4 border border-slate-200 shadow-sm">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 mx-auto flex items-center justify-center font-display font-black text-white text-lg border border-slate-200">
                RO
              </div>
              <div>
                <h4 className="font-display font-bold text-slate-900">Roshni Ohrie</h4>
                <p className="text-xs text-cyan-600 font-mono mt-1 font-semibold">Product Director</p>
                <p className="text-[11px] text-slate-500 mt-2">Specialist in user-centric merchant onboarding interfaces.</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white text-center space-y-4 border border-slate-200 shadow-sm">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-slate-400 to-slate-600 mx-auto flex items-center justify-center font-display font-black text-white text-lg border border-slate-250">
                JK
              </div>
              <div>
                <h4 className="font-display font-bold text-slate-900">John Kakutani</h4>
                <p className="text-xs text-slate-500 font-mono mt-1 font-semibold">Compliance & Advisory</p>
                <p className="text-[11px] text-slate-500 mt-2">Ex-central bank risk advisor for digital inclusion frameworks.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-white border-t border-slate-200 py-12 text-center text-xs text-slate-500 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex justify-center items-center gap-2">
            <span className="font-display font-bold text-sm tracking-tight text-slate-900">Trust Middleware</span>
            <span className="text-[10px] font-mono text-cyan-600 font-semibold">v1.2.0-beta</span>
          </div>
          <p>© 2026 Trust Middleware. Created for Financial Inclusion Hackathons globally. Persisted via Cloud Run secure clusters.</p>
          <div className="flex justify-center gap-6 text-[11px] text-slate-500 font-medium">
            <a href="#problem" className="hover:text-slate-900 transition-all">Problem Statement</a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-all">Underwriting Methodology</a>
            <a href="#features" className="hover:text-slate-900 transition-all">System Core</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

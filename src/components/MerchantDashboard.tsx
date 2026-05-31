/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  TrendingUp, 
  HelpCircle, 
  Banknote, 
  Activity, 
  Users, 
  MapPin, 
  Phone, 
  Clock, 
  Award,
  BookOpen,
  ArrowRight,
  Sparkles,
  ClipboardList,
  Loader2,
  CheckCircle,
  FileText,
  Zap,
  Tag
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Merchant, TrustScore, Receipt, UtilityRecord, BehavioralAssessment } from '../types';
import { 
  getMerchants, 
  getTrustScore, 
  getReceipts, 
  getUtilityRecords, 
  createOrUpdateBehavioralAssessment,
  runScoringEngine
} from '../services/dataService';

interface MerchantDashboardProps {
  demoMode: boolean;
  merchantUserId?: string; // logged in merchant
}

export const MerchantDashboard: React.FC<MerchantDashboardProps> = ({ demoMode, merchantUserId }) => {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [availableMerchants, setAvailableMerchants] = useState<Merchant[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [utilities, setUtilities] = useState<UtilityRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isApplyingLoan, setIsApplyingLoan] = useState(false);
  const [loanApplied, setLoanApplied] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'behavioral' | 'documents' | 'loan'>('profile');
  const [requestedLoanAmount, setRequestedLoanAmount] = useState<number>(5000);

  // Psychometric questionnaire state
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  
  // Questions states (answers range 1-5)
  const [q1, setQ1] = useState<number>(3); // saving habit
  const [q2, setQ2] = useState<number>(3); // loan repayment priority
  const [q3, setQ3] = useState<number>(3); // cash flow planning
  const [q4, setQ4] = useState<number>(3); // disaster backup buffer

  // Load merchant profile
  useEffect(() => {
    loadMerchantProfile();
  }, [demoMode, merchantUserId]);

  const loadMerchantProfile = async () => {
    setLoading(true);
    try {
      const allMerchants = await getMerchants(demoMode);
      setAvailableMerchants(allMerchants);
      
      // Keep currently selected merchant if valid, else fallback
      const currentId = merchant ? merchant.id : "m_amina_mwangi";
      const mat = allMerchants.find(m => m.id === currentId) || allMerchants[0];
      
      if (mat) {
        await handleMerchantSelect(mat, demoMode);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMerchantSelect = async (mat: Merchant, isDemoMode: boolean) => {
    setLoading(true);
    setMerchant(mat);
    setIsDropdownOpen(false);
    
    try {
      const s = await getTrustScore(mat.id, isDemoMode);
      setTrustScore(s);

      const recs = await getReceipts(mat.id, isDemoMode);
      setReceipts(recs);

      const utils = await getUtilityRecords(mat.id, isDemoMode);
      if (utils.length > 0) {
        setUtilities(utils[0]);
      } else {
        setUtilities(null);
      }
      
      // Reset quiz state when switching merchant
      setQuizStarted(false);
      setQuizSubmitted(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
    setQuizSubmitted(false);
  };

  const handleForceAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchant) return;
    setSubmitLoading(true);

    // Sum answers & scale to 100
    // Each question is 1 to 5. Maximum sum is 20, minimum is 4.
    // Let's divide questions into 4 scores out of 25:
    const discScore = q1 * 5; // 5-25
    const repayScore = q2 * 5; // 5-25
    const planScore = q3 * 5; // 5-25
    const rskScore = q4 * 5; // 5-25
    const finalTotal = discScore + repayScore + planScore + rskScore; // 20-100

    const assessment: BehavioralAssessment = {
      id: 'ba_' + merchant.id,
      merchantId: merchant.id,
      disciplineScore: discScore,
      repaymentScore: repayScore,
      planningScore: planScore,
      riskScore: rskScore,
      totalScore: finalTotal,
      createdAt: new Date().toISOString()
    };

    try {
      await createOrUpdateBehavioralAssessment(assessment, demoMode);
      // Recalculate score
      const recomputed = await runScoringEngine(merchant.id, demoMode);
      
      setTrustScore(recomputed);
      setMerchant(prev => prev ? { ...prev, totalScore: recomputed.totalScore, status: recomputed.totalScore >= 80 ? 'Excellent' : recomputed.totalScore >= 65 ? 'Good' : recomputed.totalScore >= 50 ? 'Moderate' : 'High Risk' } : null);
      
      setQuizSubmitted(true);
      setQuizStarted(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleApplyLoan = async () => {
    setIsApplyingLoan(true);
    // Simulate network request
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsApplyingLoan(false);
    setLoanApplied(true);
  };

  // Status badge style helper
  const getStatusStyle = (status: string) => {
    if (status === 'Excellent') return 'text-cyan-700 bg-cyan-50 border-cyan-200 font-semibold';
    if (status === 'Good') return 'text-emerald-700 bg-emerald-50 border-emerald-250 font-semibold';
    if (status === 'Moderate') return 'text-amber-700 bg-amber-50 border-amber-205 font-semibold';
    return 'text-rose-700 bg-rose-50 border-rose-200 font-semibold';
  };

  const getLoanEligibility = (score: number, income: number, expenses: number) => {
    let amount = "Not Eligible";
    let maxAmount = 0;
    let approval = "VERY LOW";
    let eligible = false;

    if (score >= 75 && income >= 50000) {
      maxAmount = 150000;
      amount = `Rs. 150,000`;
      approval = "HIGH (80-95%)";
      eligible = true;
    } else if (score >= 60 && income >= 20000) {
      maxAmount = 75000;
      amount = `Rs. 75,000`;
      approval = "MEDIUM (50-80%)";
      eligible = true;
    } else if (score >= 45) {
      maxAmount = 40000;
      amount = `Rs. 40,000`;
      approval = "LOW (20-50%)";
      eligible = true;
    }

    return { amount, approval, eligible, maxAmount };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <span className="text-xs text-slate-500 font-mono uppercase tracking-widest font-semibold">Compiling trust vectors...</span>
      </div>
    );
  }

  if (!merchant || !trustScore) {
    return (
      <div className="p-8 text-center text-slate-500">
        <h3>Could not load matching Merchant profile. Try onboarding from the Field Agent console first.</h3>
      </div>
    );
  }

  return (
    <div id="merchant-workspace" className="p-4 sm:p-6 lg:p-8 space-y-8 bg-slate-50 min-h-screen">
      
      {/* Merchant Title Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-2xl font-display font-bold text-white uppercase shrink-0">
            {merchant.fullName.charAt(0)}
          </div>
          <div className="space-y-1">
            <span className="text-xs font-mono tracking-wider text-cyan-600 uppercase font-semibold">Registered Micro-Entrepreneur</span>
            
            <div className="relative">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="font-display font-extrabold text-2xl text-slate-900 tracking-tight flex items-center gap-2 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                {merchant.fullName}
                <svg className={`w-5 h-5 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {isDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                  <div className="p-2 bg-slate-50 border-b border-slate-100 text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">
                    Simulate Other Merchant
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {availableMerchants.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => handleMerchantSelect(m, demoMode)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-center justify-between border-b border-slate-100 last:border-0 ${m.id === merchant.id ? 'bg-indigo-50/50' : ''}`}
                      >
                        <div>
                          <p className="font-semibold text-sm text-slate-900">{m.fullName}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">{m.businessType}</p>
                        </div>
                        {m.id === merchant.id && (
                          <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 items-center justify-center sm:justify-start font-medium">
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {merchant.phoneNumber}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {merchant.location}</span>
              <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> ID: {merchant.citizenshipNumber}</span>
            </div>
            
            {(merchant.monthlyIncome || merchant.monthlyExpenses) && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 items-center justify-center sm:justify-start font-semibold mt-1">
                {merchant.monthlyIncome && <span className="flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5 text-emerald-600" /> Income: Rs. {merchant.monthlyIncome.toLocaleString()}</span>}
                {merchant.monthlyExpenses && <span className="flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5 text-rose-600" /> Expenses: Rs. {merchant.monthlyExpenses.toLocaleString()}</span>}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div>
            <span className="text-[10px] text-slate-500 font-mono uppercase block text-right font-semibold">Unified Trust Status</span>
            <span className="text-2xl font-display font-black text-slate-905">{merchant.totalScore} / 100</span>
          </div>
          <div className={`px-2.5 py-1.5 rounded text-xs font-mono font-bold border uppercase ${getStatusStyle(merchant.status)}`}>
            {merchant.status}
          </div>
        </div>
      </div>

      {/* Workspace Menu Tabs */}
      <div className="flex gap-4 border-b border-slate-200 pb-px">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'profile' 
              ? 'border-b-2 border-indigo-600 text-slate-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          My Scorecard
        </button>
        <button
          onClick={() => setActiveTab('behavioral')}
          className={`pb-3 text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'behavioral' 
              ? 'border-b-2 border-indigo-600 text-slate-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4 text-cyan-550" />
          <span>Behavioral Assessment</span>
        </button>
        <button
          onClick={() => setActiveTab('loan')}
          className={`pb-3 text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'loan' 
              ? 'border-b-2 border-indigo-600 text-slate-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Banknote className="w-4 h-4 text-emerald-550" />
          <span>Apply For Loan</span>
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`pb-3 text-sm font-semibold transition-all cursor-pointer relative ${
            activeTab === 'documents' 
              ? 'border-b-2 border-indigo-600 text-slate-900 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Submitted Documents
          {receipts.length > 0 && (
            <span className="ml-1.5 bg-slate-105 text-slate-700 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
              {receipts.length} Bills
            </span>
          )}
        </button>
      </div>

      {/* Render Workspace Tab Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* PANEL A: SCORE CARD SUMMARY (always visible on left or sidebar for easy viewing) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-sm">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-base text-slate-900">Trust Instrument</h3>
            <p className="text-[11px] text-slate-500 font-mono uppercase tracking-widest font-semibold">Dynamic Score Breakdown</p>
          </div>

          {/* Interactive Score circle dial */}
          <div className="flex flex-col items-center py-6 border-y border-slate-105 relative">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="41" stroke="rgba(0, 0, 0, 0.03)" strokeWidth="6" fill="transparent" />
                <circle cx="50" cy="50" r="41" stroke="url(#merchScoreGrad)" strokeWidth="6" strokeDasharray="257.6" strokeDashoffset={257.6 - (257.6 * merchant.totalScore / 100)} strokeLinecap="round" fill="transparent" />
                <defs>
                  <linearGradient id="merchScoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0891b2" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="font-display font-black text-5xl text-slate-900 tracking-tight">{merchant.totalScore}</span>
                <span className="text-[10px] text-indigo-650 font-mono tracking-widest uppercase mt-1 font-bold">Trust Score</span>
              </div>
            </div>
            
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 font-mono font-medium">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
              <span>Calculated Live 2026-05-30Z</span>
            </div>
          </div>

          {/* Dimension Details sliders */}
          <div className="space-y-4">
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 font-semibold">Financial Behavior (35%)</span>
                <span className="text-indigo-600 font-bold font-mono">{trustScore.financialBehavior}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500" style={{ width: `${trustScore.financialBehavior}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 font-semibold">Community Trust (25%)</span>
                <span className="text-indigo-600 font-bold font-mono">{trustScore.communityTrust}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500" style={{ width: `${trustScore.communityTrust}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-555 font-semibold">Business Activity (20%)</span>
                <span className="text-indigo-600 font-bold font-mono">{trustScore.businessActivity}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500" style={{ width: `${trustScore.businessActivity}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-555 font-semibold">Behavioral Profile (20%)</span>
                <span className="text-indigo-600 font-bold font-mono">{trustScore.behavioralProfile}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500" style={{ width: `${trustScore.behavioralProfile}%` }} />
              </div>
            </div>

          </div>
        </div>

        {/* PANEL B: CORRESPONDING TAB CONTENTS */}
        <div className="lg:col-span-8 bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl min-h-[460px] shadow-sm">
          
          {/* TAB 1: SCORECARD CHART AND GENERAL EXPLANATION */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Trust rating History</h3>
                <p className="text-xs text-slate-500 font-medium">Visualization of alternative credit worthiness index scoring progression over months of verified ledger submission.</p>
              </div>

              {/* Live AreaChart */}
              <div className="w-full h-[240px] pt-4 font-sans font-semibold">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trustScore.history || [{ date: 'Initial', score: 50 }, { date: 'May', score: merchant.totalScore }]}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                      labelStyle={{ color: '#64748b', fontSize: '11px' }}
                      itemStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="pt-4 border-t border-slate-105">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-205 space-y-1.5 w-full sm:w-1/2">
                  <Award className="w-5 h-5 text-indigo-650" />
                  <h4 className="font-semibold text-xs text-slate-900">Unlock Next Score Tier</h4>
                  <p className="text-[11px] text-slate-600 font-medium">Complete the psychological discipline assessment or scan 2 supplier receipts this week to trigger a rating bounce of up to <strong>+8 credit points</strong>.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'loan' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Loan Application</h3>
                <p className="text-xs text-slate-500 font-medium">Apply for micro-credit lines safely based on your alternative trust score.</p>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 mt-4 max-w-xl mx-auto shadow-sm">
                <div className="space-y-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-2 mx-auto">
                    <Banknote className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h4 className="font-display font-bold text-base text-slate-900 text-center">Eligibility Overview</h4>
                  
                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <span className="text-xs text-slate-500 font-semibold font-mono uppercase">Current Trust Score</span>
                      <span className="text-sm text-slate-900 font-bold">{merchant.totalScore}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <span className="text-xs text-slate-500 font-semibold font-mono uppercase">Max Suggested Limit</span>
                      <span className="text-sm text-emerald-600 font-bold">{getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).amount}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <span className="text-xs text-slate-500 font-semibold font-mono uppercase">Approval Probability</span>
                      <span className="text-sm text-indigo-600 font-bold">{getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).approval}</span>
                    </div>
                  </div>

                  {getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).eligible && (
                    <div className="pt-2 px-2">
                       <label className="text-xs text-slate-700 font-medium font-mono mb-2 flex justify-between">
                         <span>Requested Amount:</span>
                         <span className="font-bold text-slate-900 uppercase">Rs. {Math.min(requestedLoanAmount, getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).maxAmount).toLocaleString()}</span>
                       </label>
                       <input 
                         type="range"
                         min="5000"
                         step="1000"
                         max={getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).maxAmount}
                         value={Math.min(requestedLoanAmount, getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).maxAmount)}
                         onChange={(e) => setRequestedLoanAmount(Number(e.target.value))}
                         className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                       />
                       <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                         <span>Rs. 5,000</span>
                         <span>Rs. {getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).maxAmount.toLocaleString()}</span>
                       </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 font-medium text-center px-4 pt-1">
                    Based on your profile, partner networks recommend qualified limits up to <strong>{getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).amount}</strong>. Select the required amount and submit.
                  </p>

                  <div className="pt-2">
                    <button 
                      disabled={!getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).eligible || loanApplied || isApplyingLoan}
                      onClick={handleApplyLoan}
                      className="w-full px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center transition-all cursor-pointer shadow-sm"
                    >
                      {isApplyingLoan ? (
                        <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Submitting securely...</span>
                      ) : loanApplied ? (
                        <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Application Under Review</span>
                      ) : (
                        `Apply for Rs. ${Math.min(requestedLoanAmount, getLoanEligibility(merchant.totalScore, merchant.monthlyIncome || 0, merchant.monthlyExpenses || 0).maxAmount).toLocaleString()}`
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PSYCHOMETRIC QUESTIONNAIRE */}
          {activeTab === 'behavioral' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Psychometric Credit Profiling</h3>
                <p className="text-xs text-slate-505 font-medium">Traditional banks check credit defaults. We measure your savings mindset, consistency priorities, and planning resilience.</p>
              </div>

              {!quizStarted && !quizSubmitted ? (
                <div className="p-8 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50 text-center space-y-6 flex flex-col items-center justify-center">
                  <ClipboardList className="w-12 h-12 text-cyan-600 opacity-85" />
                  <div className="max-w-md space-y-2">
                    <h4 className="font-display font-bold text-base text-slate-900">Alternative Mind Metrics Questionnaire</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                      This short visual questionnaire maps cognitive parameters including discipline and forward-budgeting commitment. Completing this assessment adds up to <strong>20% (maximum weighting bias)</strong> to your overall digital Trust Score.
                    </p>
                  </div>
                  <button
                    onClick={handleStartQuiz}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                  >
                    <span>Start Questionnaire</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : quizSubmitted && !quizStarted ? (
                <div className="p-8 border border-emerald-250 bg-emerald-50 rounded-3xl text-center space-y-5 flex flex-col items-center justify-center shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center border border-emerald-200">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="max-w-md space-y-2">
                    <h4 className="font-display font-bold text-base text-slate-900">Assessment Submitted Successfully</h4>
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                      Your answers have been securely logged and analyzed in real-time by the Alternative Credit scoring engine. 
                      Your Behavioral Profile matrix is now locked at <strong className="text-emerald-700 font-mono text-sm">{trustScore.behavioralProfile}%</strong>!
                    </p>
                  </div>
                  <button
                    onClick={handleStartQuiz}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs rounded-lg transition-all cursor-pointer font-semibold"
                  >
                    Rerun Assessment
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForceAssessmentSubmit} className="space-y-6">
                  {/* Question 1 */}
                  <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded font-mono font-bold">1. DISCIPLINE & RESERVE HABITS</span>
                    <h4 className="text-sm font-semibold text-slate-900 pt-1">How consistently do you set aside emergency cash reserves from your weekly business proceeds?</h4>
                    <div className="grid grid-cols-5 gap-2 pt-1.5 text-center">
                      {[1, 2, 3, 4, 5].map(v => (
                        <button
                          type="button"
                          key={v}
                          onClick={() => setQ1(v)}
                          className={`p-2.5 rounded-lg border text-xs transition-all font-mono cursor-pointer ${
                            q1 === v 
                              ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {v === 1 ? 'Never' : v === 5 ? 'Always' : v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Question 2 */}
                  <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded font-mono font-bold">2. COMMITMENT PRIORITIES</span>
                    <h4 className="text-sm font-semibold text-slate-900 pt-1">In a month where family emergencies occur, how do you prioritize allocating business assets towards supplier repayments?</h4>
                    <div className="grid grid-cols-5 gap-2 pt-1.5 text-center">
                      {[1, 2, 3, 4, 5].map(v => (
                        <button
                          type="button"
                          key={v}
                          onClick={() => setQ2(v)}
                          className={`p-2.5 rounded-lg border text-xs transition-all font-mono cursor-pointer ${
                            q2 === v 
                              ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-500 hover:text-slate-805'
                          }`}
                        >
                          {v === 1 ? 'Low Priority' : v === 5 ? 'Hostage Priority' : v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Question 3 */}
                  <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded font-mono font-bold">3. FORWARD INTENT & PLANNING</span>
                    <h4 className="text-sm font-semibold text-slate-900 pt-1">How structured and detailed are your business cash flow plans or logbooks for the upcoming 6-month period?</h4>
                    <div className="grid grid-cols-5 gap-2 pt-1.5 text-center">
                      {[1, 2, 3, 4, 5].map(v => (
                        <button
                          type="button"
                          key={v}
                          onClick={() => setQ3(v)}
                          className={`p-2.5 rounded-lg border text-xs transition-all font-mono cursor-pointer ${
                            q3 === v 
                              ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-500 hover:text-slate-805'
                          }`}
                        >
                          {v === 1 ? 'Ad-Hoc' : v === 5 ? 'Impeccable Logs' : v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Question 4 */}
                  <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-200 px-2.5 py-0.5 rounded font-mono font-bold">4. CRISIS BACKUPS & WATERFALLS</span>
                    <h4 className="text-sm font-semibold text-slate-900 pt-1">If your primary wholesale supplier runs out of inventory, how quickly can you transition to an alternative distributor?</h4>
                    <div className="grid grid-cols-5 gap-2 pt-1.5 text-center">
                      {[1, 2, 3, 4, 5].map(v => (
                        <button
                          type="button"
                          key={v}
                          onClick={() => setQ4(v)}
                          className={`p-2.5 rounded-lg border text-xs transition-all font-mono cursor-pointer ${
                            q4 === v 
                              ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-500 hover:text-slate-805'
                          }`}
                        >
                          {v === 1 ? 'High Risk / Stuck' : v === 5 ? 'Instant Fallback' : v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setQuizStarted(false)}
                      className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-100 text-xs font-semibold text-slate-500 transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    
                    <button
                      type="submit"
                      disabled={submitLoading}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-sm"
                    >
                      {submitLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Compile Cognitive Results</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: SUBMITTED DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Filed Credential Ledger</h3>
                <p className="text-xs text-slate-500 font-medium font-semibold">Scanned suppliers receipts and public utilities records synced on the physical network.</p>
              </div>

              {receipts.length === 0 ? (
                <div className="p-8 text-center text-slate-450 text-sm font-medium">
                  <FileText className="w-8 h-8 opacity-40 mx-auto mb-2 text-slate-350" />
                  <span>No bills parsed yet. Contact your field agency officer to scan commercial tickets.</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-500 block font-semibold">Active Utility payment Profile:</span>
                      <strong className="text-slate-900 mt-1 block">
                        Power: {utilities?.electricity || 'Verified'}, Water: {utilities?.water || 'Verified'}, Internet: {utilities?.internet || 'Verified'}
                      </strong>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono tracking-wide text-[10px] font-bold">
                      SYSTEM CONFIGURED
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-mono uppercase text-slate-550 tracking-wider font-semibold">Scanned Business Tickets ({receipts.length})</h4>
                    <div className="grid grid-cols-1 gap-2.5 max-h-[280px] overflow-y-auto">
                      {receipts.map((r, idx) => (
                        <div
                          key={r.id || idx}
                          className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs"
                        >
                          <div className="space-y-1">
                            <h5 className="font-bold text-slate-900">{r.vendorName}</h5>
                            <span className="text-slate-500 block font-mono font-medium">Date Filed: {r.date}</span>
                          </div>
                          
                          <div className="text-right flex items-center gap-4 animate-fade-in">
                            <div>
                              <span className="block font-mono font-bold text-slate-900 text-sm">Rs. {r.amount.toFixed(2)}</span>
                              <span className="text-[10px] text-emerald-600 block font-mono font-medium">OCR Extracted</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

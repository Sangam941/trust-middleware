/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Search, 
  SlidersHorizontal, 
  MapPin, 
  Smartphone, 
  Cpu, 
  ShieldCheck, 
  CheckCircle, 
  Clock, 
  Loader2, 
  FileText,
  Award, 
  Briefcase,
  Users,
  LineChart,
  Grid,
  ChevronRight,
  TrendingUp,
  Inbox
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { Merchant, LoanReview, Receipt, CommunityReference, UtilityRecord } from '../types';
import { 
  getMerchants, 
  getLoanReviews, 
  createLoanReview, 
  getReceipts, 
  getCommunityReferences, 
  getUtilityRecords 
} from '../services/dataService';

interface InstitutionDashboardProps {
  demoMode: boolean;
}

export const InstitutionDashboard: React.FC<InstitutionDashboardProps> = ({ demoMode }) => {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [merchantReceipts, setMerchantReceipts] = useState<Receipt[]>([]);
  const [merchantRefs, setMerchantRefs] = useState<CommunityReference[]>([]);
  const [merchantUtils, setMerchantUtils] = useState<UtilityRecord | null>(null);
  const [loanReviews, setLoanReviews] = useState<LoanReview[]>([]);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [tab, setTab] = useState<'discovery' | 'analytics'>('discovery');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');

  // Review Form state
  const [underwriterDecision, setUnderwriterDecision] = useState<'Eligible' | 'Review Required' | 'High Risk'>('Eligible');
  const [underwriterNotes, setUnderwriterNotes] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    loadInstitutionData();
  }, [demoMode]);

  const loadInstitutionData = async () => {
    setLoading(true);
    try {
      const allMerchants = await getMerchants(demoMode);
      setMerchants(allMerchants);
      if (allMerchants.length > 0) {
        setSelectedMerchant(allMerchants[0]);
        await loadMerchantDetails(allMerchants[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadMerchantDetails = async (mId: string) => {
    try {
      const recs = await getReceipts(mId, demoMode);
      setMerchantReceipts(recs);

      const references = await getCommunityReferences(mId, demoMode);
      setMerchantRefs(references);

      const utilitiesList = await getUtilityRecords(mId, demoMode);
      setMerchantUtils(utilitiesList.length > 0 ? utilitiesList[0] : null);

      const reviews = await getLoanReviews(mId, demoMode);
      setLoanReviews(reviews);

      // Reset underwriting form
      setUnderwriterNotes('');
      setReviewSuccess(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectMerchant = async (m: Merchant) => {
    setSelectedMerchant(m);
    await loadMerchantDetails(m.id);
  };

  const handleUnderwriteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMerchant) return;
    if (!underwriterNotes) {
      alert("Please summarize underwriter notes.");
      return;
    }
    setReviewLoading(true);

    const matchConfidence = selectedMerchant.totalScore >= 80 ? 95 : 
                            selectedMerchant.totalScore >= 65 ? 85 : 
                            selectedMerchant.totalScore >= 50 ? 68 : 42;

    const review: LoanReview = {
      id: 'lr_' + selectedMerchant.id + '_' + Math.floor(Math.random() * 100),
      merchantId: selectedMerchant.id,
      institutionId: "inst_officer_equity",
      institutionName: "Equity Underwriting Group",
      status: underwriterDecision,
      confidence: matchConfidence,
      notes: underwriterNotes,
      createdAt: new Date().toISOString()
    };

    try {
      await createLoanReview(review, demoMode);
      setReviewSuccess(true);
      await loadMerchantDetails(selectedMerchant.id);
    } catch (err) {
      console.error(err);
    } finally {
      setReviewLoading(false);
    }
  };

  // Computations for discovery and analytics
  const filteredMerchants = merchants.filter(m => {
    const matchesSearch = m.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.businessType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTier = selectedTier === 'All' || m.status === selectedTier;
    const matchesIndustry = selectedIndustry === 'All' || m.businessType.includes(selectedIndustry);
    return matchesSearch && matchesTier && matchesIndustry;
  });

  // Analytics Metrics computation
  const totalMerchantsCount = merchants.length;
  const avgTrustScore = Math.round(merchants.reduce((acc, curr) => acc + curr.totalScore, 0) / (totalMerchantsCount || 1));
  const approvedCount = merchants.filter(m => m.totalScore >= 65).length;
  const highRiskCount = merchants.filter(m => m.totalScore < 50).length;

  // Chart aggregation datasets (Aggregate Score Distribution)
  const scoreDistributionData = [
    { range: '0-49 (Risk)', count: merchants.filter(m => m.totalScore < 50).length },
    { range: '50-64 (Mod)', count: merchants.filter(m => m.totalScore >= 50 && m.totalScore < 65).length },
    { range: '65-79 (Good)', count: merchants.filter(m => m.totalScore >= 65 && m.totalScore < 80).length },
    { range: '80+ (Excel)', count: merchants.filter(m => m.totalScore >= 80).length }
  ];

  // Pie chart Industry distribution
  const businessTypeCounts: Record<string, number> = {};
  merchants.forEach(m => {
    const shortType = m.businessType.split('&')[0].trim();
    businessTypeCounts[shortType] = (businessTypeCounts[shortType] || 0) + 1;
  });
  const pieData = Object.keys(businessTypeCounts).map((key, idx) => ({
    name: key,
    value: businessTypeCounts[key],
    color: ['#22d3ee', '#818cf8', '#a78bfa', '#fb7185'][idx % 4]
  }));

  // Style helper for pill statuses
  const getStatusStyle = (status: string) => {
    if (status === 'Excellent' || status === 'Eligible') return 'text-cyan-705 bg-cyan-50 border border-cyan-205 font-bold';
    if (status === 'Good') return 'text-emerald-705 bg-emerald-50 border border-emerald-205 font-bold';
    if (status === 'Moderate' || status === 'Review Required') return 'text-amber-705 bg-amber-50 border border-amber-205 font-bold';
    return 'text-rose-705 bg-rose-50 border border-rose-205 font-bold';
  };

  const aiRecommendationLogic = (score: number) => {
    if (score >= 80) return { verdict: 'Eligible (Fast Track)', confidence: 96, code: 'green' };
    if (score >= 65) return { verdict: 'Review Eligible', confidence: 88, code: 'green-soft' };
    if (score >= 50) return { verdict: 'Manual Review Required', confidence: 64, code: 'yellow' };
    return { verdict: 'High Credit Risk Profile', confidence: 35, code: 'red' };
  };

  return (
    <div id="institution-workspace" className="p-4 sm:p-6 lg:p-8 space-y-8 bg-slate-50 min-h-screen">
      
      {/* Top Navigation switch */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-205 shadow-sm">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">Underwriting & Analytics Hub</h2>
          <p className="text-xs text-slate-500 font-medium mt-1">Institutional credit scoring interface for regional microfinance partner banks.</p>
        </div>

        <div className="flex gap-2 bg-slate-100 border border-slate-200 p-1.5 rounded-2xl">
          <button
            onClick={() => setTab('discovery')}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'discovery' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-605 hover:text-slate-900'
            }`}
          >
            Merchant Discovery
          </button>
          <button
            onClick={() => setTab('analytics')}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'analytics' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-605 hover:text-slate-900'
            }`}
          >
            Portfolio Analytics
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-605 animate-spin" />
          <span className="text-xs text-slate-500 font-mono font-semibold uppercase tracking-widest">Consolidating macro ledgers...</span>
        </div>
      ) : tab === 'analytics' ? (
        
        /* ANALYTICS DASHBOARD PANEL */
        <div className="space-y-8 animate-fade-in text-slate-900">
          
          {/* Metrics grids */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-semibold font-mono uppercase tracking-wider block">Vetted Portfolios</span>
                <span className="block font-display font-black text-3xl text-slate-900">{totalMerchantsCount}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600 border border-cyan-100">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-semibold font-mono uppercase tracking-wider block">Average Score Index</span>
                <span className="block font-display font-black text-3xl text-cyan-600">{avgTrustScore} / 100</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600 border border-cyan-100">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-semibold font-mono uppercase tracking-wider block">Credit Eligible (Approved)</span>
                <span className="block font-display font-black text-3xl text-emerald-600">{approvedCount}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-3xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-semibold font-mono uppercase tracking-wider block">Blocked Risk Profiles</span>
                <span className="block font-display font-black text-3xl text-rose-600">{highRiskCount}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 border border-rose-100">
                <SlidersHorizontal className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Aggregate charts grids */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <div className="lg:col-span-8 bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-4 shadow-sm">
              <div>
                <h4 className="font-display font-bold text-lg text-slate-900 tracking-tight">Trust Scores Volume Segmentation</h4>
                <p className="text-xs text-slate-500 font-medium">Current aggregations tracking merchants across standard risk thresholds.</p>
              </div>

              <div className="w-full h-[260px] pt-4 font-sans font-semibold">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scoreDistributionData} margin={{ left: -25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.03)" />
                    <XAxis dataKey="range" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                      labelStyle={{ color: '#64748b', fontSize: '11px' }}
                      itemStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={45} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-3xl space-y-6 flex flex-col justify-between shadow-sm">
              <div>
                <h4 className="font-display font-bold text-lg text-slate-900 tracking-tight">Representative sectors</h4>
                <p className="text-xs text-slate-505 font-medium">Active wholesale industries of mapped merchants.</p>
              </div>

              {/* PieChart */}
              <div className="w-full h-[185px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color ? entry.color.replace('#22d3ee', '#0891b2').replace('#818cf8','#4f46e5') : '#4f46e5'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 text-xs">
                {pieData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 leading-none">
                    <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color ? item.color.replace('#22d3ee', '#0891b2').replace('#818cf8','#4f46e5') : '#4f46e5' }} />
                      {item.name}
                    </span>
                    <span className="text-slate-900 font-mono font-black">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      ) : (

        /* PORTFOLIO DISCOVERY INDEX PANEL */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Discovery selection column */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Filtering Box Controls */}
            <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-4 shadow-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Query merchant, location, sector..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-semibold font-mono block">Scoring Tier</label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 text-xs cursor-pointer font-medium focus:outline-none focus:border-indigo-400"
                  >
                    <option value="All">All Categories</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Moderate">Moderate</option>
                    <option value="High Risk">High Risk</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-semibold font-mono block">Business Sector</label>
                  <select
                    value={selectedIndustry}
                    onChange={(e) => setSelectedIndustry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 text-xs cursor-pointer font-medium focus:outline-none focus:border-indigo-400"
                  >
                    <option value="All">All Industries</option>
                    <option value="Fresh">Produce wholesale</option>
                    <option value="Electro">Electronics / repairs</option>
                    <option value="Textiles">Textiles & Tailors</option>
                    <option value="Provision">Grocery Provision</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Merchant search results scrolling catalog */}
            <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-3 max-h-[420px] overflow-y-auto shadow-sm">
              {filteredMerchants.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-450 space-y-2 font-medium">
                  <Inbox className="w-8 h-8 opacity-30 mx-auto text-slate-400" />
                  <p>No matching index found.</p>
                </div>
              ) : (
                filteredMerchants.map((m) => {
                  const isSelected = selectedMerchant?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => handleSelectMerchant(m)}
                      className={`w-full text-left p-3.5 rounded-2xl transition-all border block cursor-pointer ${
                        isSelected 
                          ? 'bg-slate-50 border-indigo-500 shadow-sm' 
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <h4 className="font-display font-bold text-sm text-slate-900 truncate max-w-[150px]">{m.fullName}</h4>
                          <span className="text-[10px] text-slate-450 block truncate font-mono font-semibold">{m.location.split(',')[0]}</span>
                        </div>
                        
                        <div className="flex flex-col items-end shrink-0">
                          <span className="font-display font-black text-sm text-indigo-600">{m.totalScore}</span>
                          <span className={`text-[8px] font-mono leading-none font-bold uppercase rounded px-1.5 py-1 mt-1 block ${getStatusStyle(m.status)}`}>
                            {m.status}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

          </div>

          {/* Right Underwriter Workspace column */}
          <div className="lg:col-span-8 space-y-6">
            
            {selectedMerchant ? (
              <div className="space-y-6">
                
                {/* 1. Profile general block */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono uppercase">Merchant identity file</span>
                      <h3 className="font-display font-extrabold text-xl text-white mt-1">{selectedMerchant.fullName}</h3>
                      <span className="text-xs text-slate-400">{selectedMerchant.businessType}</span>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="block text-[9px] text-slate-400 font-mono uppercase text-right">Scoring Weight</span>
                        <span className="text-lg font-display font-black text-white">{selectedMerchant.totalScore} / 100</span>
                      </div>
                      <span className={`text-[10px] rounded px-2.5 py-1.5 font-mono font-bold leading-none uppercase ${getStatusStyle(selectedMerchant.status)}`}>
                        {selectedMerchant.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 font-mono uppercase block">Sovereign National citizenship registry ID</span>
                      <strong className="text-white bg-slate-950 p-2.5 rounded-lg border border-slate-850 block">{selectedMerchant.citizenshipNumber}</strong>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 font-mono uppercase block">Affiliated Physical Market stall coordinate</span>
                      <strong className="text-white bg-slate-950 p-2.5 rounded-lg border border-slate-850 block">{selectedMerchant.location}</strong>
                    </div>
                  </div>
                </div>

                {/* 2. Micro Evidence verification metrics block (Receipt ledgers, community vouches, utilities) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Receipts OCR scans feed */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4.5">
                    <h4 className="font-display font-semibold text-xs text-white uppercase tracking-wider font-mono text-cyan-400">Scanned Suppliers Invoices</h4>
                    
                    {merchantReceipts.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">No bills scans uploaded yet.</p>
                    ) : (
                      <div className="space-y-2.5 max-h-[160px] overflow-y-auto">
                        {merchantReceipts.map((r) => (
                          <div key={r.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex justify-between items-center text-[11px]">
                            <div>
                              <strong className="text-slate-200 block">{r.vendorName}</strong>
                              <span className="text-slate-500 font-mono">Date: {r.date}</span>
                            </div>
                            <span className="font-mono text-white font-bold">Rs. {r.amount.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Community social vouch logs */}
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4.5">
                    <h4 className="font-display font-semibold text-xs text-white uppercase tracking-wider font-mono text-cyan-400">Social Capital backing Vouch</h4>
                    
                    {merchantRefs.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">No social connections assigned yet.</p>
                    ) : (
                      <div className="space-y-2.5 max-h-[160px] overflow-y-auto">
                        {merchantRefs.map((ref) => (
                          <div key={ref.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1.5 text-[11px]">
                            <div className="flex justify-between items-center">
                              <strong className="text-slate-200">{ref.supplierName}</strong>
                              <span className="text-cyan-400 font-mono">Weight Bias: {ref.weight}%</span>
                            </div>
                            <p className="text-[10px] text-slate-400 leading-normal italic">"{ref.communityReference}"</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* 3. Dynamic Credit Recommendation + Manual underwriting submission block */}
                <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl space-y-6">
                  
                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <Cpu className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-400 font-mono uppercase leading-none">Automated Risk Recommendation</span>
                        <h4 className="font-display font-extrabold text-md text-white mt-1">
                          {aiRecommendationLogic(selectedMerchant.totalScore).verdict}
                        </h4>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-[10px] text-slate-400 font-mono uppercase">Decision Confidence</span>
                      <span className="font-display font-black text-lg text-white">
                        {aiRecommendationLogic(selectedMerchant.totalScore).confidence}%
                      </span>
                    </div>
                  </div>

                  {/* Underwriter filing registry form */}
                  <form onSubmit={handleUnderwriteSubmit} className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <h4 className="font-display font-bold text-sm text-slate-100">Establish formal credit recommendation</h4>
                      <p className="text-xs text-slate-400 leading-normal">Evaluate dynamic alternative metrics, and log underwriting notes. Decisions will synclatch on record.</p>
                    </div>

                    {reviewSuccess && (
                      <div className="p-3 rounded-lg bg-green-500/15 border border-green-500/25 text-green-300 text-xs flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 shrink-0" />
                        <span>Credit Recommendation registered! Review has been locked to Firestore.</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      
                      <div className="md:col-span-4 space-y-1.5">
                        <label className="text-xs text-slate-300 font-medium block">Underwriting Decision</label>
                        <select
                          value={underwriterDecision}
                          onChange={(e) => setUnderwriterDecision(e.target.value as any)}
                          className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white cursor-pointer"
                        >
                          <option value="Eligible">Eligible (Approve Line)</option>
                          <option value="Review Required">Review Required (Escalate)</option>
                          <option value="High Risk">High Risk (Reject)</option>
                        </select>
                      </div>

                      <div className="md:col-span-8 space-y-1.5">
                        <label className="text-xs text-slate-300 font-medium block">Underwriter analysis Notes</label>
                        <input
                          type="text"
                          value={underwriterNotes}
                          onChange={(e) => setUnderwriterNotes(e.target.value)}
                          placeholder="Outstanding community support and positive psychometric index. Fast-track underwriting recommended..."
                          className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-500"
                          required
                        />
                      </div>

                    </div>

                    <button
                      type="submit"
                      disabled={reviewLoading}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {reviewLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Lodge Underwriting Recommendation</span>
                    </button>
                  </form>

                  {/* Historical review logs on this merchant */}
                  {loanReviews.length > 0 && (
                    <div className="pt-4 border-t border-slate-800 space-y-3">
                      <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider">Historical Review Logs ({loanReviews.length})</h4>
                      <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                        {loanReviews.map((log) => (
                          <div key={log.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs space-y-1">
                            <div className="flex justify-between items-center">
                              <strong className="text-slate-300">{log.institutionName}</strong>
                              <span className={`text-[9px] font-mono leading-none rounded px-1.5 py-0.5 uppercase font-bold ${getStatusStyle(log.status)}`}>
                                {log.status}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-normal leading-normal">{log.notes}</p>
                            <span className="text-[9px] text-slate-500 block text-right font-mono">Confidence: {log.confidence}% — {log.createdAt.split('T')[0]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

              </div>
            ) : (
              <div className="p-12 text-slate-500 text-center text-xs">
                Select a merchant from the ledger index to analyze underwriter files.
              </div>
            )}

          </div>

        </div>

      )}

    </div>
  );
};

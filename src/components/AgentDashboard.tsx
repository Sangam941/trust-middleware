/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Phone, 
  MapPin, 
  Tag, 
  FileText, 
  Upload, 
  Zap, 
  Droplet, 
  Wifi, 
  ShieldCheck, 
  Plus, 
  Award,
  Loader2,
  CheckCircle2,
  Trash2,
  ChevronRight,
  Banknote
} from 'lucide-react';
import { Merchant, Receipt, UtilityRecord, CommunityReference } from '../types';
import { 
  getMerchants, 
  createMerchant, 
  getReceipts, 
  createReceipt, 
  getUtilityRecords, 
  createOrUpdateUtilityRecord, 
  getCommunityReferences, 
  createCommunityReference,
  runScoringEngine
} from '../services/dataService';

interface AgentDashboardProps {
  demoMode: boolean;
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({ demoMode }) => {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Forms states
  // 1. Merchant Registration
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCitizenship, setRegCitizenship] = useState('');
  const [regLocation, setRegLocation] = useState('');
  const [regBusinessType, setRegBusinessType] = useState('Fresh Food & Produce Retailer');
  const [regMonthlyIncome, setRegMonthlyIncome] = useState('');
  const [regMonthlyExpenses, setRegMonthlyExpenses] = useState('');

  // 2. OCR Receipt Upload
  const [selectedReceiptFile, setSelectedReceiptFile] = useState<string | null>(null);
  const [ocrExtracting, setOcrExtracting] = useState(false);
  const [extractedReceipt, setExtractedReceipt] = useState<{
    amount: number;
    date: string;
    vendorName: string;
  } | null>(null);

  // 3. Utilities Statuses
  const [utilityElectricity, setUtilityElectricity] = useState<'consistent' | 'average' | 'irregular'>('consistent');
  const [utilityWater, setUtilityWater] = useState<'consistent' | 'average' | 'irregular'>('consistent');
  const [utilityInternet, setUtilityInternet] = useState<'consistent' | 'average' | 'irregular'>('average');

  // 4. Community Verification
  const [supplierName, setSupplierName] = useState('');
  const [distributorName, setDistributorName] = useState('');
  const [communityRef, setCommunityRef] = useState('');
  const [trustWeight, setTrustWeight] = useState<number>(85);

  const [activeTab, setActiveTab] = useState<'register' | 'receipts' | 'utilities' | 'community'>('register');

  useEffect(() => {
    loadAllMerchants();
  }, [demoMode]);

  const loadAllMerchants = async (selectId?: string) => {
    setLoading(true);
    try {
      const data = await getMerchants(demoMode);
      setMerchants(data);
      if (data.length > 0) {
        if (selectId) {
          const match = data.find(m => m.id === selectId);
          setSelectedMerchant(match || data[0]);
        } else if (!selectedMerchant) {
          setSelectedMerchant(data[0]);
        } else {
          const match = data.find(m => m.id === selectedMerchant.id);
          setSelectedMerchant(match || data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMerchant = (merchant: Merchant) => {
    setSelectedMerchant(merchant);
    // Load existing utility parameters if any
    loadMerchantUtility(merchant.id);
  };

  const loadMerchantUtility = async (mId: string) => {
    try {
      const records = await getUtilityRecords(mId, demoMode);
      if (records.length > 0) {
        const u = records[0];
        setUtilityElectricity(u.electricity);
        setUtilityWater(u.water);
        setUtilityInternet(u.internet);
      } else {
        setUtilityElectricity('consistent');
        setUtilityWater('consistent');
        setUtilityInternet('average');
      }
    } catch (e) {
      console.error("Utility load issue", e);
    }
  };

  useEffect(() => {
    if (selectedMerchant) {
      loadMerchantUtility(selectedMerchant.id);
    }
  }, [selectedMerchant]);

  // Submit merchant creation
  const handleRegisterMerchant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone || !regCitizenship || !regLocation) {
      alert("Please complete all identification fields.");
      return;
    }
    setActionLoading(true);
    const mId = 'm_' + regName.toLowerCase().replace(/\s+/g, '_') + '_' + Math.floor(Math.random() * 1000);
    const data: Omit<Merchant, 'totalScore' | 'status'> = {
      id: mId,
      fullName: regName,
      phoneNumber: regPhone,
      citizenshipNumber: regCitizenship,
      location: regLocation,
      businessType: regBusinessType,
      monthlyIncome: regMonthlyIncome ? Number(regMonthlyIncome) : undefined,
      monthlyExpenses: regMonthlyExpenses ? Number(regMonthlyExpenses) : undefined,
      agentId: "agency_officer_1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      await createMerchant(data, demoMode);
      showToast("Merchant successfully onboarded! Initiating zero-state credit metrics.");
      // reset registration form
      setRegName('');
      setRegPhone('');
      setRegCitizenship('');
      setRegLocation('');
      setRegMonthlyIncome('');
      setRegMonthlyExpenses('');
      await loadAllMerchants(mId);
      setActiveTab('receipts');
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Mock Receipt selection for simulated OCR
  const SAMPLE_RECEIPTS = [
    {
      label: "Fresh Produce Seed Supplier Ticket (Rs. 34000.00)",
      amount: 34000.00,
      date: "2026-05-28",
      vendorName: "Kalimati Seed Growers Co.",
      img: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500&auto=format&fit=crop&q=60"
    },
    {
      label: "Cold Storage Logistics Invoice (Rs. 115000.00)",
      amount: 115000.00,
      date: "2026-05-29",
      vendorName: "Kathmandu Cold Logistics",
      img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=500&auto=format&fit=crop&q=60"
    },
    {
      label: "Hand-card Tailoring Indigo Thread Hub (Rs. 16500.00)",
      amount: 16500.00,
      date: "2026-05-24",
      vendorName: "Thamel Weavers Emporium",
      img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60"
    }
  ];

  const handleSimulateOcr = (sample: typeof SAMPLE_RECEIPTS[0]) => {
    setOcrExtracting(true);
    setSelectedReceiptFile(sample.img);
    setExtractedReceipt(null);
    
    // Simulate OCR delay of 1.5 seconds
    setTimeout(() => {
      setOcrExtracting(false);
      setExtractedReceipt({
        amount: sample.amount,
        date: sample.date,
        vendorName: sample.vendorName
      });
    }, 1500);
  };

  const handleSaveScannedReceipt = async () => {
    if (!selectedMerchant || !extractedReceipt) return;
    setActionLoading(true);

    const rId = 'rec_' + Math.floor(Math.random() * 10000);
    const receipt: Receipt = {
      id: rId,
      merchantId: selectedMerchant.id,
      amount: extractedReceipt.amount,
      date: extractedReceipt.date,
      vendorName: extractedReceipt.vendorName,
      imageUrl: selectedReceiptFile || undefined,
      extracted: true,
      agentId: "agency_officer_1",
      createdAt: new Date().toISOString()
    };

    try {
      await createReceipt(receipt, demoMode);
      // reload score
      const recomputed = await runScoringEngine(selectedMerchant.id, demoMode);
      setSelectedMerchant(prev => prev ? { ...prev, totalScore: recomputed.totalScore, status: recomputed.totalScore >= 80 ? 'Excellent' : recomputed.totalScore >= 65 ? 'Good' : recomputed.totalScore >= 50 ? 'Moderate' : 'High Risk' } : null);
      
      showToast("OCR transaction added! Alternative Trust Score updated instantly.");
      // reset
      setSelectedReceiptFile(null);
      setExtractedReceipt(null);
      await loadAllMerchants(selectedMerchant.id);
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  // Save Utilities
  const handleSaveUtilities = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMerchant) return;
    setActionLoading(true);

    const data: UtilityRecord = {
      id: 'ut_' + selectedMerchant.id,
      merchantId: selectedMerchant.id,
      electricity: utilityElectricity,
      water: utilityWater,
      internet: utilityInternet,
      agentId: "agency_officer_1",
      createdAt: new Date().toISOString()
    };

    try {
      await createOrUpdateUtilityRecord(data, demoMode);
      const recomputed = await runScoringEngine(selectedMerchant.id, demoMode);
      setSelectedMerchant(prev => prev ? { ...prev, totalScore: recomputed.totalScore, status: recomputed.totalScore >= 80 ? 'Excellent' : recomputed.totalScore >= 65 ? 'Good' : recomputed.totalScore >= 50 ? 'Moderate' : 'High Risk' } : null);
      showToast("Electricity, water & internet payment matrices updated!");
      await loadAllMerchants(selectedMerchant.id);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Community References
  const handleSaveReference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMerchant) return;
    if (!supplierName || !distributorName || !communityRef) {
      alert("Please complete all reference fields.");
      return;
    }
    setActionLoading(true);

    const data: CommunityReference = {
      id: 'ref_' + Math.floor(Math.random() * 100000),
      merchantId: selectedMerchant.id,
      supplierName,
      distributorName,
      communityReference: communityRef,
      weight: trustWeight,
      createdAt: new Date().toISOString()
    };

    try {
      await createCommunityReference(data, demoMode);
      const recomputed = await runScoringEngine(selectedMerchant.id, demoMode);
      setSelectedMerchant(prev => prev ? { ...prev, totalScore: recomputed.totalScore, status: recomputed.totalScore >= 80 ? 'Excellent' : recomputed.totalScore >= 65 ? 'Good' : recomputed.totalScore >= 50 ? 'Moderate' : 'High Risk' } : null);
      
      showToast("Supplier relationship & elder vouch verified! Trust weights integrated.");
      setSupplierName('');
      setDistributorName('');
      setCommunityRef('');
      await loadAllMerchants(selectedMerchant.id);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 4500);
  };

  // Status color pill class logic
  const getStatusClass = (status: string) => {
    if (status === 'Excellent') return 'bg-cyan-50 text-cyan-700 border border-cyan-200 font-semibold';
    if (status === 'Good') return 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold';
    if (status === 'Moderate') return 'bg-amber-50 text-amber-700 border border-amber-200 font-semibold';
    return 'bg-rose-50 text-rose-700 border border-rose-200 font-semibold';
  };

  return (
    <div id="agent-workspace" className="p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50 min-h-screen">
      
      {/* Dynamic Success Alert Banner */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-800 text-sm flex items-center gap-3 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-cyan-600 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Hand: Merchants List Selector */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-5 rounded-2xl space-y-5 shadow-sm">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200">
            <div>
              <h3 className="font-display font-bold text-slate-900 tracking-tight text-base">Merchants Ledger</h3>
              <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest font-semibold">Selected Portfolios</p>
            </div>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-mono px-2 py-0.5 rounded-full font-semibold">
              {merchants.length} Active
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {merchants.map((m) => {
                const isSelected = selectedMerchant?.id === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => handleSelectMerchant(m)}
                    className={`w-full text-left p-3.5 rounded-xl transition-all border block relative group cursor-pointer ${
                      isSelected 
                        ? 'bg-slate-50 border-indigo-600 shadow-sm ring-1 ring-indigo-100' 
                        : 'bg-white border-slate-200 hover:border-slate-305 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                       <div>
                        <h4 className="font-display font-bold text-sm text-slate-900">{m.fullName}</h4>
                        <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{m.businessType}</span>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className="font-display font-black text-sm text-indigo-600 mb-1">{m.totalScore} pts</span>
                        <span className={`text-[9px] font-mono leading-none px-2 py-0.5 rounded uppercase ${getStatusClass(m.status)}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500">Add first-time merchant?</span>
            <button
              onClick={() => setActiveTab('register')}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white flex items-center gap-1 transition-all cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register New</span>
            </button>
          </div>
        </div>

        {/* Right Hand: Action Workspace Tabs */}
        <div className="lg:col-span-8 space-y-6">
          
          {selectedMerchant && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-mono tracking-widest text-cyan-600 uppercase font-semibold">Active Merchant Evaluation</span>
                <h2 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">{selectedMerchant.fullName}</h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {selectedMerchant.phoneNumber}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {selectedMerchant.location}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-right">
                  <span className="block text-[10px] text-slate-500 font-mono uppercase font-semibold">Alternate Rating</span>
                  <span className="font-display font-black text-xl text-slate-900">{selectedMerchant.totalScore} / 100</span>
                </div>
                <div className={`px-2.5 py-1.5 rounded text-xs leading-none font-mono tracking-wider font-bold uppercase ${getStatusClass(selectedMerchant.status)}`}>
                  {selectedMerchant.status}
                </div>
              </div>
            </div>
          )}

          {/* Setup Action Panels Tabs */}
          <div className="border-b border-slate-200 flex gap-4 overflow-x-auto pb-px">
            <button
              onClick={() => setActiveTab('register')}
              className={`pb-3 text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'register' 
                  ? 'border-b-2 border-indigo-600 text-slate-900' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              1. Registry Form
            </button>
            <button
              onClick={() => setActiveTab('receipts')}
              className={`pb-3 text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'receipts' 
                  ? 'border-b-2 border-indigo-600 text-slate-900' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              2. OCR Receipt Capture
            </button>
            <button
              onClick={() => setActiveTab('utilities')}
              className={`pb-3 text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'utilities' 
                  ? 'border-b-2 border-indigo-600 text-slate-900' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              3. Utility Payment consistency
            </button>
            <button
              onClick={() => setActiveTab('community')}
              className={`pb-3 text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'community' 
                  ? 'border-b-2 border-indigo-600 text-slate-900' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              4. Community Vouch
            </button>
          </div>

          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm">
            
            {/* TAB 1: MERCHANT REGISTRATION */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegisterMerchant} className="space-y-6">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">Merchant Registration</h3>
                  <p className="text-xs text-slate-500 font-medium">Onboard a micro-merchant onto the sovereign validation cycle.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-705 font-medium">Full Legal Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Amina Mwangi"
                        className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-705 font-medium">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+254 712 345678"
                        className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-705 font-medium">National Citizenship / Voter Number</label>
                    <div className="relative">
                      <Plus className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={regCitizenship}
                        onChange={(e) => setRegCitizenship(e.target.value)}
                        placeholder="KE-9901844-A"
                        className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-705 font-medium">Industry Type</label>
                    <div className="relative">
                      <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <select
                        value={regBusinessType}
                        onChange={(e) => setRegBusinessType(e.target.value)}
                        className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-900 focus:outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option>Fresh Food & Produce Retailer</option>
                        <option>Electronics & Phone Repairs</option>
                        <option>Handicrafts, Textiles & Boutique</option>
                        <option>Local Kirana Provision Dealer</option>
                        <option>Urban Boda-Boda Courier services</option>
                        <option>Informal Welding & Carpentry Workshop</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-705 font-medium">Estimated Monthly Income (Rs.)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rs.</span>
                      <input
                        type="number"
                        value={regMonthlyIncome}
                        onChange={(e) => setRegMonthlyIncome(e.target.value)}
                        placeholder="50000"
                        className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-705 font-medium">Estimated Monthly Expenses (Rs.)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rs.</span>
                      <input
                        type="number"
                        value={regMonthlyExpenses}
                        onChange={(e) => setRegMonthlyExpenses(e.target.value)}
                        placeholder="30000"
                        className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-705 font-medium">Physical Location & Market Stall Coordinate details</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <textarea
                      value={regLocation}
                      onChange={(e) => setRegLocation(e.target.value)}
                      placeholder="Stall 45, Kibera Market District, Westlands Ward, Nairobi, Kenya"
                      rows={3}
                      className="w-full text-sm bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-150 disabled:opacity-55"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  <span>Commit Merchant Profile</span>
                </button>
              </form>
            )}

            {/* TAB 2: RECEIPT CAPTURE (OCR) */}
            {activeTab === 'receipts' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">Receipt Capture & OCR Module</h3>
                  <p className="text-xs text-slate-500">Provide real turnover validation by uploading raw purchase tickets from wholesale suppliers.</p>
                </div>

                {!selectedMerchant ? (
                  <div className="p-4 bg-amber-50 border border-amber-250 text-amber-800 rounded-xl text-xs font-semibold">
                    Please select or register a merchant first using the ledger panel on the left.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Simulated Scanner Terminal */}
                    <div className="space-y-4">
                      <h4 className="text-xs text-slate-600 font-mono uppercase tracking-wider font-semibold">Step 1: Choose Scanned Invoice Feed</h4>
                      
                      <div className="space-y-2">
                        {SAMPLE_RECEIPTS.map((sample, i) => (
                          <button
                            key={i}
                            onClick={() => handleSimulateOcr(sample)}
                            className="w-full p-3 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all text-xs font-semibold text-slate-805 flex items-center justify-between cursor-pointer"
                          >
                            <span className="text-slate-800 truncate">{sample.label}</span>
                            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                          </button>
                        ))}
                      </div>

                      <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 text-center flex flex-col items-center justify-center space-y-3">
                        <Upload className="w-8 h-8 text-slate-400" />
                        <div>
                          <span className="block text-xs font-semibold text-slate-700">Drag & Drop paper invoice receipt</span>
                          <span className="text-[10px] text-slate-550 font-medium">Supports PNG, JPG, PDF up to 4MB</span>
                        </div>
                      </div>
                    </div>

                    {/* Extraction Console Output */}
                    <div className="space-y-4">
                      <h4 className="text-xs text-slate-650 font-mono uppercase tracking-wider font-semibold">Step 2: OCR Extracted Fields</h4>

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 min-h-[220px] flex flex-col justify-between relative overflow-hidden">
                        
                        {selectedReceiptFile && (
                          <div className="absolute inset-0 opacity-10 blur-[1px] pointer-events-none">
                            <img src={selectedReceiptFile} alt="receipt background" className="w-full h-full object-cover" />
                          </div>
                        )}

                        {ocrExtracting ? (
                           <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-10">
                            <Loader2 className="w-7 h-7 text-cyan-600 animate-spin" />
                            <p className="text-xs text-cyan-750 font-mono font-semibold">Scanning characters... Extracting key fields...</p>
                          </div>
                        ) : extractedReceipt ? (
                          <div className="space-y-4 flex-1">
                            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-mono font-semibold">
                              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                              <span>Dynamic Invoice Parsed Successfully</span>
                            </div>

                            <div className="space-y-3.5 pt-2">
                              <div className="flex justify-between border-b border-slate-200 pb-1.5 text-xs">
                                <span className="text-slate-550">Supplier Vendor Name:</span>
                                <span className="text-slate-900 font-bold">{extractedReceipt.vendorName}</span>
                              </div>
                              <div className="flex justify-between border-b border-slate-200 pb-1.5 text-xs">
                                <span className="text-slate-550">Invoice Amount:</span>
                                <span className="text-slate-900 font-bold font-mono">Rs. {extractedReceipt.amount.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between border-b border-slate-200 pb-1.5 text-xs">
                                <span className="text-slate-550">Statement Date:</span>
                                <span className="text-slate-900 font-bold font-mono">{extractedReceipt.date}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-slate-400 text-xs">
                            <FileText className="w-8 h-8 opacity-40 mb-2 text-slate-350" />
                            <span className="font-medium text-slate-500">Select a scanned receipt on the left to trigger the AI OCR parsing simulation.</span>
                          </div>
                        )}

                        {extractedReceipt && !ocrExtracting && (
                          <button
                            onClick={handleSaveScannedReceipt}
                            disabled={actionLoading}
                            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-xs font-semibold text-white transition-all mt-4 cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                          >
                            <span>Save Scanned Invoice to Ledger</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: UTILITY PAYMENT VERIFICATION */}
            {activeTab === 'utilities' && (
              <form onSubmit={handleSaveUtilities} className="space-y-6">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">Utility Bill Payment Profiles</h3>
                  <p className="text-xs text-slate-550">Track merchant reliability indicators by classifying grid connection consistency statuses.</p>
                </div>

                {!selectedMerchant ? (
                  <div className="p-4 bg-amber-50 border border-amber-250 text-amber-800 rounded-xl text-xs font-semibold">
                    Please select or register a merchant first using the ledger panel on the left.
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Electricity Selector */}
                      <div className="space-y-2 p-4 bg-slate-55 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-500" />
                          <h4 className="font-bold text-xs text-slate-900">Electricity Bill</h4>
                        </div>
                        <span className="text-[10px] text-slate-500 block pb-2">National grid payment frequency.</span>
                        <select
                          value={utilityElectricity}
                          onChange={(e) => setUtilityElectricity(e.target.value as any)}
                          className="w-full text-xs bg-white border border-slate-250 rounded-lg py-2 px-3 text-slate-905 cursor-pointer"
                        >
                          <option value="consistent">Consistent payment</option>
                          <option value="average">Average delays</option>
                          <option value="irregular">Irregular / High defaults</option>
                        </select>
                      </div>

                      {/* Water Selector */}
                      <div className="space-y-2 p-4 bg-slate-55 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Droplet className="w-4 h-4 text-cyan-550" />
                          <h4 className="font-bold text-xs text-slate-900">Water Utilities</h4>
                        </div>
                        <span className="text-[10px] text-slate-500 block pb-2">Public sanitation service meters.</span>
                        <select
                          value={utilityWater}
                          onChange={(e) => setUtilityWater(e.target.value as any)}
                          className="w-full text-xs bg-white border border-slate-250 rounded-lg py-2 px-3 text-slate-905 cursor-pointer"
                        >
                          <option value="consistent">Consistent payment</option>
                          <option value="average">Average delays</option>
                          <option value="irregular">Irregular / High defaults</option>
                        </select>
                      </div>

                      {/* Broadband Selector */}
                      <div className="space-y-2 p-4 bg-slate-55 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Wifi className="w-4 h-4 text-indigo-500" />
                          <h4 className="font-bold text-xs text-slate-900">Internet broadband</h4>
                        </div>
                        <span className="text-[10px] text-slate-500 block pb-2">Wholesale order coordination networks.</span>
                        <select
                          value={utilityInternet}
                          onChange={(e) => setUtilityInternet(e.target.value as any)}
                          className="w-full text-xs bg-white border border-slate-250 rounded-lg py-2 px-3 text-slate-905 cursor-pointer"
                        >
                          <option value="consistent">Consistent payment</option>
                          <option value="average">Average delays</option>
                          <option value="irregular">Irregular / High defaults</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 shadow-sm"
                    >
                      {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Update Utility payment Consistency metrics</span>
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* TAB 4: COMMUNITY REFERENCE */}
            {activeTab === 'community' && (
              <form onSubmit={handleSaveReference} className="space-y-6">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">Community Vouching & Social Capital</h3>
                  <p className="text-xs text-slate-500 font-medium font-semibold">Map surrounding wholesalers and distributors certifying social backing to assign alternate scoring weights.</p>
                </div>

                {!selectedMerchant ? (
                  <div className="p-4 bg-amber-50 border border-amber-250 text-amber-850 rounded-xl text-xs font-semibold">
                    Please select or register a merchant first using the ledger panel on the left.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-705 font-medium">Primary Wholesaler/Supplier Name</label>
                        <input
                          type="text"
                          value={supplierName}
                          onChange={(e) => setSupplierName(e.target.value)}
                          placeholder="Mara Seed Growers Co."
                          className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-550"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-705 font-medium">Affiliated Distributor Name</label>
                        <input
                          type="text"
                          value={distributorName}
                          onChange={(e) => setDistributorName(e.target.value)}
                          placeholder="Kilimanjaro Cold Logistics"
                          className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-905 placeholder-slate-400 focus:outline-none focus:border-indigo-550"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-700 font-medium font-semibold flex justify-between">
                        <span>Assigned Vouch weight Bias</span>
                        <span className="text-cyan-600 font-mono font-bold">{trustWeight} / 100</span>
                      </label>
                      <input
                        type="range"
                        min="30"
                        max="100"
                        value={trustWeight}
                        onChange={(e) => setTrustWeight(parseInt(e.target.value))}
                        className="w-full accent-cyan-600 cursor-pointer h-2 bg-slate-100 rounded-lg"
                      />
                      <span className="text-[10px] text-slate-500 font-mono block">Quantified rating of supplier reliability mapping.</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-700 font-medium">Respected Community Elder / Market Chairman Vouch statement</label>
                      <textarea
                        value={communityRef}
                        onChange={(e) => setCommunityRef(e.target.value)}
                        placeholder="Pastor Eliud Mary / Market Chief Kiprop: Amina Mwangi has been operating Stall 45 for 4 years with impeccable integrity. We vouch for her commitment."
                        rows={3}
                        className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 shadow-sm"
                    >
                      {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Add Social Relationship Verified Reference</span>
                    </button>
                  </div>
                )}
              </form>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

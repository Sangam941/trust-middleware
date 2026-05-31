/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { 
  Merchant, 
  TrustScore, 
  Receipt, 
  UtilityRecord, 
  BehavioralAssessment, 
  CommunityReference, 
  LoanReview 
} from '../types';
import { 
  INITIAL_MERCHANTS, 
  INITIAL_TRUST_SCORES, 
  INITIAL_RECEIPTS, 
  INITIAL_UTILITIES, 
  INITIAL_ASSESSMENTS, 
  INITIAL_REFERENCES, 
  INITIAL_LOAN_REVIEWS 
} from '../data/mockData';

// Storage Cache for Demo / Fallback Modes
const isBrowser = typeof window !== 'undefined';
const getStorageItem = (key: string, defaultValue: any) => {
  if (!isBrowser) return defaultValue;
  const val = localStorage.getItem(key);
  return val ? JSON.parse(val) : defaultValue;
};
const setStorageItem = (key: string, value: any) => {
  if (isBrowser) localStorage.setItem(key, JSON.stringify(value));
};

let fallbackMerchants: Merchant[] = getStorageItem('mw_merchants', INITIAL_MERCHANTS);
// Patch any missing monthly parameters from initial data for existing fallbacks
fallbackMerchants = fallbackMerchants.map(merchant => {
  if (merchant.monthlyIncome === undefined || merchant.monthlyExpenses === undefined) {
    const initialMatch = INITIAL_MERCHANTS.find(m => m.id === merchant.id);
    if (initialMatch) {
      return { 
        ...merchant, 
        monthlyIncome: merchant.monthlyIncome ?? initialMatch.monthlyIncome, 
        monthlyExpenses: merchant.monthlyExpenses ?? initialMatch.monthlyExpenses 
      };
    }
  }
  return merchant;
});
// Will sync at the end or when updated

let fallbackTrustScores: TrustScore[] = getStorageItem('mw_trust_scores', INITIAL_TRUST_SCORES);
let fallbackReceipts: Receipt[] = getStorageItem('mw_receipts', INITIAL_RECEIPTS);
let fallbackUtilities: UtilityRecord[] = getStorageItem('mw_utilities', INITIAL_UTILITIES);
let fallbackAssessments: BehavioralAssessment[] = getStorageItem('mw_assessments', INITIAL_ASSESSMENTS);
let fallbackReferences: CommunityReference[] = getStorageItem('mw_references', INITIAL_REFERENCES);
let fallbackLoanReviews: LoanReview[] = getStorageItem('mw_loan_reviews', INITIAL_LOAN_REVIEWS);

function syncStorage() {
  setStorageItem('mw_merchants', fallbackMerchants);
  setStorageItem('mw_trust_scores', fallbackTrustScores);
  setStorageItem('mw_receipts', fallbackReceipts);
  setStorageItem('mw_utilities', fallbackUtilities);
  setStorageItem('mw_assessments', fallbackAssessments);
  setStorageItem('mw_references', fallbackReferences);
  setStorageItem('mw_loan_reviews', fallbackLoanReviews);
}

// Ensure patches map to localstorage
syncStorage();

// Check if seeding is required in Firestore (only run once if collections are completely empty)
export async function seedFirestoreCollections() {
  try {
    const merchantsSnap = await getDocs(collection(db, 'merchants'));
    if (merchantsSnap.empty) {
      console.log("Seeding Firestore with initial high-fidelity mock data...");
      
      // Seed merchants
      for (const m of INITIAL_MERCHANTS) {
        await setDoc(doc(db, 'merchants', m.id), m);
      }
      // Seed trust scores
      for (const s of INITIAL_TRUST_SCORES) {
        await setDoc(doc(db, 'trust_scores', s.merchantId), s);
      }
      // Seed receipts
      for (const r of INITIAL_RECEIPTS) {
        await setDoc(doc(db, 'receipts', r.id), r);
      }
      // Seed utilities
      for (const u of INITIAL_UTILITIES) {
        await setDoc(doc(db, 'utility_records', u.id), u);
      }
      // Seed assessments
      for (const a of INITIAL_ASSESSMENTS) {
        await setDoc(doc(db, 'behavioral_assessments', a.id), a);
      }
      // Seed references
      for (const ref of INITIAL_REFERENCES) {
        await setDoc(doc(db, 'community_references', ref.id), ref);
      }
      // Seed reviews
      for (const rev of INITIAL_LOAN_REVIEWS) {
        await setDoc(doc(db, 'loan_reviews', rev.id), rev);
      }
      console.log("Firestore seeding completed successfully.");
    }
  } catch (err) {
    console.warn("Seeding Firestore skipped or failed (permissions or connection):", err);
  }
}

// Perform Auto Seed run
if (isBrowser) {
  seedFirestoreCollections();
}

/**
 * Recalculate scoring parameters based on actual receipts, utilities, behavioral quiz and community references.
 */
export async function runScoringEngine(merchantId: string, isDemo: boolean = false): Promise<TrustScore> {
  // 1. Gather Inputs
  let receipts: Receipt[] = [];
  let utilities: UtilityRecord | null = null;
  let assessments: BehavioralAssessment | null = null;
  let references: CommunityReference[] = [];

  if (isDemo) {
    receipts = fallbackReceipts.filter(r => r.merchantId === merchantId);
    utilities = fallbackUtilities.find(u => u.merchantId === merchantId) || null;
    assessments = fallbackAssessments.find(a => a.merchantId === merchantId) || null;
    references = fallbackReferences.filter(r => r.merchantId === merchantId);
  } else {
    try {
      const recSnap = await getDocs(collection(db, 'receipts'));
      receipts = recSnap.docs
        .map(d => d.data() as Receipt)
        .filter(r => r.merchantId === merchantId);

      const utSnap = await getDocs(collection(db, 'utility_records'));
      const merchantUtils = utSnap.docs
        .map(d => d.data() as UtilityRecord)
        .filter(u => u.merchantId === merchantId);
      utilities = merchantUtils.length > 0 ? merchantUtils[0] : null;

      const assSnap = await getDocs(collection(db, 'behavioral_assessments'));
      const merchantAss = assSnap.docs
        .map(d => d.data() as BehavioralAssessment)
        .filter(a => a.merchantId === merchantId);
      assessments = merchantAss.length > 0 ? merchantAss[0] : null;

      const refSnap = await getDocs(collection(db, 'community_references'));
      references = refSnap.docs
        .map(d => d.data() as CommunityReference)
        .filter(r => r.merchantId === merchantId);
    } catch (err) {
      console.error("Scoring lookup failed, running local calculations", err);
      // fallback
      receipts = fallbackReceipts.filter(r => r.merchantId === merchantId);
      utilities = fallbackUtilities.find(u => u.merchantId === merchantId) || null;
      assessments = fallbackAssessments.find(a => a.merchantId === merchantId) || null;
      references = fallbackReferences.filter(r => r.merchantId === merchantId);
    }
  }

  // --- Calculations ---

  // A. Financial Behavior: 35%
  // Derived from: Utility levels (60 points) + Transaction turnover (40 points)
  let fbScore = 50; // default starting point
  if (utilities) {
    let utilSum = 0;
    const calcUtil = (val: string) => {
      if (val === 'consistent') return 20;
      if (val === 'average') return 12;
      return 4;
    };
    utilSum += calcUtil(utilities.electricity);
    utilSum += calcUtil(utilities.water);
    utilSum += calcUtil(utilities.internet);

    // receipts transaction turnover bonus
    const totalTransactions = receipts.reduce((acc, curr) => acc + curr.amount, 0);
    const volumeBonus = Math.min(40, Math.floor(totalTransactions / 5000)); // Rs. 5000 = 1 pt up to 40 pts

    fbScore = Math.min(100, Math.max(0, utilSum + volumeBonus));
  } else {
    // If no utilities profile, calculate strictly from receipts
    const totalTransactions = receipts.reduce((acc, curr) => acc + curr.amount, 0);
    fbScore = Math.min(100, Math.max(30, Math.floor(totalTransactions / 20)));
  }

  // B. Community Trust: 25%
  // Derived from: Average social reference vowing weights
  let ctScore = 50; // starting default
  if (references.length > 0) {
    const sumWeights = references.reduce((acc, curr) => acc + curr.weight, 0);
    ctScore = Math.floor(sumWeights / references.length);
  }

  // C. Business Activity: 20%
  // Volume of transactions entered (each scan shows activity and consistency)
  // e.g. each invoice adds 20 points up to 100 max
  let baScore = Math.min(100, receipts.length * 20);
  if (receipts.length === 0) baScore = 30; // minimal backup active baseline

  // D. Behavioral Profile: 20%
  // Formulated directly from the psychometric credit assessment
  // assessments.totalScore is out of 100
  let bpScore = 50; // starting default
  if (assessments) {
    bpScore = assessments.totalScore;
  }

  // Overall Trust Score Calculation
  // Financial Behavior: 35%
  // Community Trust: 25%
  // Business Activity: 20%
  // Behavioral Profile: 20%
  const finalTotalScore = Math.round(
    (fbScore * 0.35) + 
    (ctScore * 0.25) + 
    (baScore * 0.20) + 
    (bpScore * 0.20)
  );

  // Compute status category
  let statusStr: 'Excellent' | 'Good' | 'Moderate' | 'High Risk' = 'Moderate';
  if (finalTotalScore >= 80) statusStr = 'Excellent';
  else if (finalTotalScore >= 65) statusStr = 'Good';
  else if (finalTotalScore >= 50) statusStr = 'Moderate';
  else statusStr = 'High Risk';

  // Construct updated TrustScore record
  let existingScore: TrustScore | undefined;
  if (isDemo) {
    existingScore = fallbackTrustScores.find(ts => ts.merchantId === merchantId);
  } else {
    try {
      const scoreDoc = await getDoc(doc(db, 'trust_scores', merchantId));
      if (scoreDoc.exists()) {
        existingScore = scoreDoc.data() as TrustScore;
      }
    } catch {
      existingScore = fallbackTrustScores.find(ts => ts.merchantId === merchantId);
    }
  }

  const newHistory = existingScore?.history ? [...existingScore.history] : [
    { date: "Baseline", score: 50 }
  ];
  const lastPoint = newHistory[newHistory.length - 1];
  const currentDateLabel = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  
  if (!lastPoint || lastPoint.score !== finalTotalScore) {
    newHistory.push({ date: currentDateLabel, score: finalTotalScore });
    if (newHistory.length > 8) {
      newHistory.shift(); // bound size to keep layout visual
    }
  }

  const updatedTrustScore: TrustScore = {
    merchantId,
    financialBehavior: fbScore,
    communityTrust: ctScore,
    businessActivity: baScore,
    behavioralProfile: bpScore,
    totalScore: finalTotalScore,
    updatedAt: new Date().toISOString(),
    history: newHistory
  };

  // Persist updated scores and merchant ratings
  if (isDemo) {
    // Sync memory
    fallbackTrustScores = fallbackTrustScores.filter(s => s.merchantId !== merchantId);
    fallbackTrustScores.push(updatedTrustScore);

    fallbackMerchants = fallbackMerchants.map(m => {
      if (m.id === merchantId) {
        return {
          ...m,
          totalScore: finalTotalScore,
          status: statusStr,
          updatedAt: new Date().toISOString()
        };
      }
      return m;
    });

    syncStorage();
  } else {
    try {
      await setDoc(doc(db, 'trust_scores', merchantId), updatedTrustScore);
      
      const merchantRef = doc(db, 'merchants', merchantId);
      const merchDoc = await getDoc(merchantRef);
      if (merchDoc.exists()) {
        await updateDoc(merchantRef, {
          totalScore: finalTotalScore,
          status: statusStr,
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.warn("Firestore score write skipped, updating locals:", err);
      // Keep locals alive
      fallbackTrustScores = fallbackTrustScores.filter(s => s.merchantId !== merchantId);
      fallbackTrustScores.push(updatedTrustScore);
      fallbackMerchants = fallbackMerchants.map(m => {
        if (m.id === merchantId) {
          return {
            ...m,
            totalScore: finalTotalScore,
            status: statusStr,
            updatedAt: new Date().toISOString()
          };
        }
        return m;
      });
      syncStorage();
    }
  }

  return updatedTrustScore;
}

// Database Actions

export async function getMerchants(isDemo: boolean = false): Promise<Merchant[]> {
  if (isDemo) {
    return fallbackMerchants;
  }
  try {
    const snap = await getDocs(collection(db, 'merchants'));
    if (snap.empty) {
      // populate locals as safe start
      return fallbackMerchants;
    }
    return snap.docs.map(doc => doc.data() as Merchant);
  } catch (err) {
    console.warn("getMerchants Firestore failed, using locals", err);
    return fallbackMerchants;
  }
}

export async function createMerchant(merchant: Omit<Merchant, 'totalScore' | 'status'>, isDemo: boolean = false): Promise<Merchant> {
  const newMerchant: Merchant = {
    ...merchant,
    totalScore: 50,
    status: 'Moderate',
  };

  if (isDemo) {
    fallbackMerchants.push(newMerchant);
    
    // Seed an initial blank trust score document for this merchant
    const initialScore: TrustScore = {
      merchantId: merchant.id,
      financialBehavior: 50,
      communityTrust: 50,
      businessActivity: 30,
      behavioralProfile: 50,
      totalScore: 50,
      history: [{ date: "Initiated", score: 50 }],
      updatedAt: new Date().toISOString()
    };
    fallbackTrustScores.push(initialScore);
    
    syncStorage();
  } else {
    try {
      await setDoc(doc(db, 'merchants', merchant.id), newMerchant);
      
      const initialScore: TrustScore = {
        merchantId: merchant.id,
        financialBehavior: 50,
        communityTrust: 50,
        businessActivity: 30,
        behavioralProfile: 50,
        totalScore: 50,
        history: [{ date: "Initiated", score: 50 }],
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'trust_scores', merchant.id), initialScore);
    } catch (fError) {
      handleFirestoreError(fError, OperationType.CREATE, `merchants/${merchant.id}`);
    }
  }
  return newMerchant;
}

export async function getTrustScore(merchantId: string, isDemo: boolean = false): Promise<TrustScore> {
  if (isDemo) {
    return fallbackTrustScores.find(ts => ts.merchantId === merchantId) || {
      merchantId,
      financialBehavior: 50,
      communityTrust: 50,
      businessActivity: 30,
      behavioralProfile: 50,
      totalScore: 50,
      updatedAt: new Date().toISOString()
    };
  }
  try {
    const scoreDoc = await getDoc(doc(db, 'trust_scores', merchantId));
    if (scoreDoc.exists()) {
      return scoreDoc.data() as TrustScore;
    }
    // If not found, run calculations to yield one
    return await runScoringEngine(merchantId, false);
  } catch (err) {
    console.warn("getTrustScore Firestore failed", err);
    return fallbackTrustScores.find(ts => ts.merchantId === merchantId) || {
      merchantId,
      financialBehavior: 50,
      communityTrust: 50,
      businessActivity: 30,
      behavioralProfile: 50,
      totalScore: 50,
      updatedAt: new Date().toISOString()
    };
  }
}

export async function getReceipts(merchantId?: string, isDemo: boolean = false): Promise<Receipt[]> {
  if (isDemo) {
    return merchantId ? fallbackReceipts.filter(r => r.merchantId === merchantId) : fallbackReceipts;
  }
  try {
    const snap = await getDocs(collection(db, 'receipts'));
    const list = snap.docs.map(doc => doc.data() as Receipt);
    return merchantId ? list.filter(r => r.merchantId === merchantId) : list;
  } catch (err) {
    console.warn("getReceipts Firestore fails", err);
    return merchantId ? fallbackReceipts.filter(r => r.merchantId === merchantId) : fallbackReceipts;
  }
}

export async function createReceipt(receipt: Receipt, isDemo: boolean = false): Promise<Receipt> {
  if (isDemo) {
    fallbackReceipts.push(receipt);
    syncStorage();
    // dynamic score rerun
    await runScoringEngine(receipt.merchantId, true);
  } else {
    try {
      await setDoc(doc(db, 'receipts', receipt.id), receipt);
      // dynamic score rerun
      await runScoringEngine(receipt.merchantId, false);
    } catch (fError) {
      handleFirestoreError(fError, OperationType.CREATE, `receipts/${receipt.id}`);
    }
  }
  return receipt;
}

export async function getUtilityRecords(merchantId?: string, isDemo: boolean = false): Promise<UtilityRecord[]> {
  if (isDemo) {
    return merchantId ? fallbackUtilities.filter(u => u.merchantId === merchantId) : fallbackUtilities;
  }
  try {
    const snap = await getDocs(collection(db, 'utility_records'));
    const list = snap.docs.map(doc => doc.data() as UtilityRecord);
    return merchantId ? list.filter(u => u.merchantId === merchantId) : list;
  } catch (err) {
    return merchantId ? fallbackUtilities.filter(u => u.merchantId === merchantId) : fallbackUtilities;
  }
}

export async function createOrUpdateUtilityRecord(record: UtilityRecord, isDemo: boolean = false): Promise<UtilityRecord> {
  if (isDemo) {
    fallbackUtilities = fallbackUtilities.filter(u => u.merchantId !== record.merchantId);
    fallbackUtilities.push(record);
    syncStorage();
    await runScoringEngine(record.merchantId, true);
  } else {
    try {
      await setDoc(doc(db, 'utility_records', record.id), record);
      await runScoringEngine(record.merchantId, false);
    } catch (fError) {
      handleFirestoreError(fError, OperationType.WRITE, `utility_records/${record.id}`);
    }
  }
  return record;
}

export async function getBehavioralAssessments(merchantId?: string, isDemo: boolean = false): Promise<BehavioralAssessment[]> {
  if (isDemo) {
    return merchantId ? fallbackAssessments.filter(a => a.merchantId === merchantId) : fallbackAssessments;
  }
  try {
    const snap = await getDocs(collection(db, 'behavioral_assessments'));
    const list = snap.docs.map(doc => doc.data() as BehavioralAssessment);
    return merchantId ? list.filter(a => a.merchantId === merchantId) : list;
  } catch (err) {
    return merchantId ? fallbackAssessments.filter(a => a.merchantId === merchantId) : fallbackAssessments;
  }
}

export async function createOrUpdateBehavioralAssessment(record: BehavioralAssessment, isDemo: boolean = false): Promise<BehavioralAssessment> {
  if (isDemo) {
    fallbackAssessments = fallbackAssessments.filter(a => a.merchantId !== record.merchantId);
    fallbackAssessments.push(record);
    syncStorage();
    await runScoringEngine(record.merchantId, true);
  } else {
    try {
      await setDoc(doc(db, 'behavioral_assessments', record.id), record);
      await runScoringEngine(record.merchantId, false);
    } catch (fError) {
      handleFirestoreError(fError, OperationType.WRITE, `behavioral_assessments/${record.id}`);
    }
  }
  return record;
}

export async function getCommunityReferences(merchantId?: string, isDemo: boolean = false): Promise<CommunityReference[]> {
  if (isDemo) {
    return merchantId ? fallbackReferences.filter(r => r.merchantId === merchantId) : fallbackReferences;
  }
  try {
    const snap = await getDocs(collection(db, 'community_references'));
    const list = snap.docs.map(doc => doc.data() as CommunityReference);
    return merchantId ? list.filter(r => r.merchantId === merchantId) : list;
  } catch (err) {
    return merchantId ? fallbackReferences.filter(r => r.merchantId === merchantId) : fallbackReferences;
  }
}

export async function createCommunityReference(record: CommunityReference, isDemo: boolean = false): Promise<CommunityReference> {
  if (isDemo) {
    fallbackReferences.push(record);
    syncStorage();
    await runScoringEngine(record.merchantId, true);
  } else {
    try {
      await setDoc(doc(db, 'community_references', record.id), record);
      await runScoringEngine(record.merchantId, false);
    } catch (fError) {
      handleFirestoreError(fError, OperationType.CREATE, `community_references/${record.id}`);
    }
  }
  return record;
}

export async function getLoanReviews(merchantId?: string, isDemo: boolean = false): Promise<LoanReview[]> {
  if (isDemo) {
    return merchantId ? fallbackLoanReviews.filter(l => l.merchantId === merchantId) : fallbackLoanReviews;
  }
  try {
    const snap = await getDocs(collection(db, 'loan_reviews'));
    const list = snap.docs.map(doc => doc.data() as LoanReview);
    return merchantId ? list.filter(l => l.merchantId === merchantId) : list;
  } catch (err) {
    return merchantId ? fallbackLoanReviews.filter(l => l.merchantId === merchantId) : fallbackLoanReviews;
  }
}

export async function createLoanReview(record: LoanReview, isDemo: boolean = false): Promise<LoanReview> {
  if (isDemo) {
    fallbackLoanReviews.push(record);
    syncStorage();
  } else {
    try {
      await setDoc(doc(db, 'loan_reviews', record.id), record);
    } catch (fError) {
      handleFirestoreError(fError, OperationType.CREATE, `loan_reviews/${record.id}`);
    }
  }
  return record;
}

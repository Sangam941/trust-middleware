/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'agent' | 'merchant' | 'institution';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  fullName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Merchant {
  id: string; // generated uid
  userId?: string; // links if the merchant creates an account
  fullName: string;
  phoneNumber: string;
  citizenshipNumber: string;
  location: string;
  businessType: string;
  agentId: string;
  totalScore: number;
  status: 'Excellent' | 'Good' | 'Moderate' | 'High Risk';
  monthlyIncome?: number;
  monthlyExpenses?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrustScore {
  merchantId: string;
  financialBehavior: number; // 0-100
  communityTrust: number; // 0-100
  businessActivity: number; // 0-100
  behavioralProfile: number; // 0-100
  totalScore: number; // calculated total
  history?: Array<{ date: string; score: number }>;
  updatedAt: string;
}

export interface Receipt {
  id: string;
  merchantId: string;
  amount: number;
  date: string;
  vendorName: string;
  imageUrl?: string;
  extracted: boolean;
  agentId: string;
  createdAt: string;
}

export interface UtilityRecord {
  id: string;
  merchantId: string;
  electricity: 'consistent' | 'average' | 'irregular';
  water: 'consistent' | 'average' | 'irregular';
  internet: 'consistent' | 'average' | 'irregular';
  agentId: string;
  createdAt: string;
}

export interface BehavioralAssessment {
  id: string;
  merchantId: string;
  disciplineScore: number; // 0-25
  repaymentScore: number; // 0-25
  planningScore: number; // 0-25
  riskScore: number; // 0-25
  totalScore: number; // sum of elements (0-100)
  createdAt: string;
}

export interface CommunityReference {
  id: string;
  merchantId: string;
  supplierName: string;
  distributorName: string;
  communityReference: string;
  weight: number; // 0-100 reference bias
  createdAt: string;
}

export interface LoanReview {
  id: string;
  merchantId: string;
  institutionId: string;
  institutionName: string;
  status: 'Eligible' | 'Review Required' | 'High Risk';
  confidence: number; // 0-100 confidence value
  notes: string;
  createdAt: string;
}

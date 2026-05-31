/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Merchant, TrustScore, Receipt, UtilityRecord, BehavioralAssessment, CommunityReference, LoanReview } from '../types';

export const INITIAL_MERCHANTS: Merchant[] = [
  {
    id: "m_amina_mwangi",
    fullName: "Sunita Shrestha",
    phoneNumber: "+977 984 1234567",
    citizenshipNumber: "NP-1234-5678-A",
    location: "Asan Bazaar Stall 45, Kathmandu, Nepal",
    businessType: "Fresh Produce Wholesale & Retail",
    agentId: "agency_officer_1",
    totalScore: 84,
    status: "Excellent",
    monthlyIncome: 65000,
    monthlyExpenses: 40000,
    createdAt: "2026-03-10T08:00:00Z",
    updatedAt: "2026-05-30T10:00:00Z",
    userId: "demo-uid" // linked for the Amina login
  },
  {
    id: "m_samuel_teh",
    fullName: "Rajesh Maharjan",
    phoneNumber: "+977 981 9876543",
    citizenshipNumber: "NP-4321-8765-B",
    location: "New Road Electronics, Kathmandu, Nepal",
    businessType: "Mobile & Electronics Repair Shop",
    agentId: "agency_officer_1",
    totalScore: 71,
    status: "Good",
    monthlyIncome: 45000,
    monthlyExpenses: 30000,
    createdAt: "2026-04-15T09:30:00Z",
    updatedAt: "2026-05-29T14:20:00Z"
  },
  {
    id: "m_fatoumata_diallo",
    fullName: "Muna Thapa",
    phoneNumber: "+977 986 4128990",
    citizenshipNumber: "NP-9876-1234-C",
    location: "Pokhara Lakeside Market, Pokhara, Nepal",
    businessType: "Textiles, Fabrics & Boutique Tailoring",
    agentId: "agency_officer_2",
    totalScore: 59,
    status: "Moderate",
    monthlyIncome: 25000,
    monthlyExpenses: 18000,
    createdAt: "2025-12-05T11:00:00Z",
    updatedAt: "2026-05-28T16:45:00Z"
  },
  {
    id: "m_rajesh_kumar",
    fullName: "Dinesh Chaudhary",
    phoneNumber: "+977 980 9876543",
    citizenshipNumber: "NP-5678-4321-D",
    location: "Birgunj Main Road, Birgunj, Nepal",
    businessType: "Local Kirana & Provision Store",
    agentId: "agency_officer_1",
    totalScore: 35,
    status: "High Risk",
    monthlyIncome: 12000,
    monthlyExpenses: 14000,
    createdAt: "2026-05-01T14:00:00Z",
    updatedAt: "2026-05-30T11:15:00Z"
  }
];

export const INITIAL_TRUST_SCORES: TrustScore[] = [
  {
    merchantId: "m_amina_mwangi",
    financialBehavior: 88,
    communityTrust: 92,
    businessActivity: 80,
    behavioralProfile: 75,
    totalScore: 84,
    updatedAt: "2026-05-30T10:00:00Z",
    history: [
      { date: "Jan", score: 62 },
      { date: "Feb", score: 68 },
      { date: "Mar", score: 75 },
      { date: "Apr", score: 79 },
      { date: "May", score: 84 }
    ]
  },
  {
    merchantId: "m_samuel_teh",
    financialBehavior: 72,
    communityTrust: 75,
    businessActivity: 68,
    behavioralProfile: 70,
    totalScore: 71,
    updatedAt: "2026-05-29T14:20:00Z",
    history: [
      { date: "Mar", score: 65 },
      { date: "Apr", score: 67 },
      { date: "May", score: 71 }
    ]
  },
  {
    merchantId: "m_fatoumata_diallo",
    financialBehavior: 55,
    communityTrust: 65,
    businessActivity: 60,
    behavioralProfile: 58,
    totalScore: 59,
    updatedAt: "2026-05-28T16:45:00Z",
    history: [
      { date: "Jan", score: 50 },
      { date: "Feb", score: 52 },
      { date: "Mar", score: 57 },
      { date: "Apr", score: 55 },
      { date: "May", score: 59 }
    ]
  },
  {
    merchantId: "m_rajesh_kumar",
    financialBehavior: 30,
    communityTrust: 45,
    businessActivity: 35,
    behavioralProfile: 32,
    totalScore: 35,
    updatedAt: "2026-05-30T11:15:00Z",
    history: [
      { date: "May", score: 35 }
    ]
  }
];

export const INITIAL_RECEIPTS: Receipt[] = [
  {
    id: "rec_amina_01",
    merchantId: "m_amina_mwangi",
    amount: 32450.00,
    date: "2026-05-28",
    vendorName: "Kalimati Tarkari Market",
    extracted: true,
    agentId: "agency_officer_1",
    createdAt: "2026-05-28T10:00:00Z"
  },
  {
    id: "rec_amina_02",
    merchantId: "m_amina_mwangi",
    amount: 145000.00,
    date: "2026-05-29",
    vendorName: "Kathmandu Cold Store",
    extracted: true,
    agentId: "agency_officer_1",
    createdAt: "2026-05-29T11:15:00Z"
  },
  {
    id: "rec_samuel_01",
    merchantId: "m_samuel_teh",
    amount: 41200.00,
    date: "2026-05-25",
    vendorName: "Mahabouddha Wholesale",
    extracted: true,
    agentId: "agency_officer_1",
    createdAt: "2026-05-25T14:30:00Z"
  },
  {
    id: "rec_fatoumata_01",
    merchantId: "m_fatoumata_diallo",
    amount: 19000.00,
    date: "2026-05-27",
    vendorName: "Thamel Garments",
    extracted: true,
    agentId: "agency_officer_2",
    createdAt: "2026-05-27T09:45:00Z"
  },
  {
    id: "rec_rajesh_01",
    merchantId: "m_rajesh_kumar",
    amount: 8500.00,
    date: "2026-05-29",
    vendorName: "Birgunj Masala Udhyog",
    extracted: true,
    agentId: "agency_officer_1",
    createdAt: "2026-05-29T16:00:00Z"
  }
];

export const INITIAL_UTILITIES: UtilityRecord[] = [
  {
    id: "ut_amina",
    merchantId: "m_amina_mwangi",
    electricity: "consistent",
    water: "consistent",
    internet: "average",
    agentId: "agency_officer_1",
    createdAt: "2026-05-10T12:00:00Z"
  },
  {
    id: "ut_samuel",
    merchantId: "m_samuel_teh",
    electricity: "consistent",
    water: "average",
    internet: "consistent",
    agentId: "agency_officer_1",
    createdAt: "2026-05-12T13:40:00Z"
  },
  {
    id: "ut_fatoumata",
    merchantId: "m_fatoumata_diallo",
    electricity: "average",
    water: "irregular",
    internet: "average",
    agentId: "agency_officer_2",
    createdAt: "2026-05-15T15:20:00Z"
  },
  {
    id: "ut_rajesh",
    merchantId: "m_rajesh_kumar",
    electricity: "irregular",
    water: "irregular",
    internet: "irregular",
    agentId: "agency_officer_1",
    createdAt: "2026-05-29T10:00:00Z"
  }
];

export const INITIAL_ASSESSMENTS: BehavioralAssessment[] = [
  {
    id: "ba_amina",
    merchantId: "m_amina_mwangi",
    disciplineScore: 24,
    repaymentScore: 25,
    planningScore: 23,
    riskScore: 22,
    totalScore: 94,
    createdAt: "2026-05-20T10:00:00Z"
  },
  {
    id: "ba_samuel",
    merchantId: "m_samuel_teh",
    disciplineScore: 22,
    repaymentScore: 21,
    planningScore: 20,
    riskScore: 18,
    totalScore: 81,
    createdAt: "2026-05-22T14:00:00Z"
  },
  {
    id: "ba_fatoumata",
    merchantId: "m_fatoumata_diallo",
    disciplineScore: 18,
    repaymentScore: 17,
    planningScore: 16,
    riskScore: 15,
    totalScore: 66,
    createdAt: "2026-05-25T11:30:00Z"
  },
  {
    id: "ba_rajesh",
    merchantId: "m_rajesh_kumar",
    disciplineScore: 12,
    repaymentScore: 10,
    planningScore: 11,
    riskScore: 9,
    totalScore: 42,
    createdAt: "2026-05-30T09:00:00Z"
  }
];

export const INITIAL_REFERENCES: CommunityReference[] = [
  {
    id: "cr_amina_01",
    merchantId: "m_amina_mwangi",
    supplierName: "Bhaktapur Rice Mill",
    distributorName: "Kathmandu Logistics",
    communityReference: "Ward Chairman Hari Bahadur",
    weight: 95,
    createdAt: "2026-05-18T10:00:00Z"
  },
  {
    id: "cr_amina_02",
    merchantId: "m_amina_mwangi",
    supplierName: "Eco-Organic Fertilisers",
    distributorName: "Araniko Express",
    communityReference: "Local Women's Group Leader Sita",
    weight: 90,
    createdAt: "2026-05-21T11:00:00Z"
  },
  {
    id: "cr_samuel_01",
    merchantId: "m_samuel_teh",
    supplierName: "Plaza IC Terminal",
    distributorName: "Pathao Express",
    communityReference: "Tole Sudhar Samiti Chairman Ram",
    weight: 80,
    createdAt: "2026-05-19T14:00:00Z"
  },
  {
    id: "cr_fatoumata_01",
    merchantId: "m_fatoumata_diallo",
    supplierName: "Kaolack Dye Works",
    distributorName: "Siddhartha Yatayat",
    communityReference: "Ward Member Shyam",
    weight: 70,
    createdAt: "2026-05-20T15:30:00Z"
  },
  {
    id: "cr_rajesh_01",
    merchantId: "m_rajesh_kumar",
    supplierName: "Madaan Wholesale Spices",
    distributorName: "Local Rickshaw Hub",
    communityReference: "Area Police Officer",
    weight: 45,
    createdAt: "2026-05-29T10:30:00Z"
  }
];

export const INITIAL_LOAN_REVIEWS: LoanReview[] = [
  {
    id: "lr_amina_01",
    merchantId: "m_amina_mwangi",
    institutionId: "inst_officer_equity",
    institutionName: "Nabil Bank Nepal",
    status: "Eligible",
    confidence: 96,
    notes: "Outstanding community vouching, 94% behavioral commitment, and consistent utilities. Underwriting fast-track approved for micro-credit up to Rs. 250,000.",
    createdAt: "2026-05-30T11:00:00Z"
  },
  {
    id: "lr_samuel_01",
    merchantId: "m_samuel_teh",
    institutionId: "inst_officer_bca",
    institutionName: "Global IME Bank",
    status: "Eligible",
    confidence: 88,
    notes: "Solid repair revenues, clean electrical reliability history, good active references. Global IME Microfinance credit line recommendation of Rs. 150,000 with 12% interest.",
    createdAt: "2026-05-29T15:30:00Z"
  }
];

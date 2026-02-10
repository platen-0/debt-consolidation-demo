// ============================================================
// Core Types for Debt Consolidation Funnel
// ============================================================

export interface DebtEntry {
  id: string;
  type: 'credit_card' | 'medical' | 'personal_loan' | 'auto' | 'student' | 'other';
  creditor?: string;
  balance: number;
  interestRate?: number;
  interestRateUnknown: boolean;
  monthlyPayment?: number;
}

export interface DebtAnalysis {
  totalDebt: number;
  monthlyInterest: number;
  annualInterest: number;
  currentPayoffMonths: number;
  currentTotalInterest: number;
  debtsByRateTier: {
    high: { total: number; percentage: number };
    medium: { total: number; percentage: number };
    low: { total: number; percentage: number };
  };
  consolidationEstimate: {
    rateRange: { min: number; max: number };
    paymentRange: { min: number; max: number };
    savingsRange: { min: number; max: number };
    payoffMonthsRange: { min: number; max: number };
  };
}

export interface LoanParams {
  loanAmount: number;
  interestRate: number;
  termYears: 3 | 5 | 7;
  extraPayment: number;
}

export interface ContactInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface ContactPreferences {
  method: 'call' | 'text' | 'email';
  bestTime: 'morning' | 'afternoon' | 'evening' | 'anytime';
  consentToContact: boolean;
}

export interface QualificationAnswers {
  income: string;
  creditRange: string;
  homeownership: string;
  primaryGoal: string;
}

export interface Provider {
  id: string;
  name: string;
  logo: string;
  productType: string;
  rateRange: { min: number; max: number };
  matchScore: number;
  approvalOdds: 'very_high' | 'high' | 'moderate' | 'low';
  matchReasons: string[];
  rating: number;
  reviewCount: number;
  features: string[];
}

export interface FunnelState {
  // Progress
  currentStep: number;
  completedSteps: number[];

  // Debt data
  primaryDebtType: string;
  debts: DebtEntry[];

  // Analysis results
  debtAnalysis: DebtAnalysis | null;

  // Qualification
  qualification: QualificationAnswers;

  // Modeler
  selectedLoanParams: LoanParams;

  // Contact
  contactInfo: ContactInfo | null;
  contactPreferences: ContactPreferences;

  // Matches
  selectedProviders: string[];

  // Engagement tracking
  exitIntentShown: boolean;
  emailCaptured: boolean;
  capturedEmail: string;

  // AI
  aiInsight: string | null;
}

export type DebtType = {
  id: string;
  label: string;
  icon: string;
  description?: string;
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ConsolidationOption {
  id: string;
  title: string;
  description: string;
  estimatedPayment?: { min: number; max: number };
  estimatedSavings?: { min: number; max: number };
  pros: string[];
  cons: string[];
  bestFor: string;
}

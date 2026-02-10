import type { DebtType, ConsolidationOption, Provider } from '@/types';

export const DEBT_TYPES: DebtType[] = [
  { id: 'credit_card', label: 'Credit Card Debt', icon: '💳' },
  { id: 'medical', label: 'Medical Bills', icon: '🏥' },
  { id: 'personal_loan', label: 'Personal Loans', icon: '💰' },
  { id: 'auto_loan', label: 'Auto Loan', icon: '🚗' },
  { id: 'student_loan', label: 'Student Loans', icon: '🎓' },
  { id: 'other', label: 'Other', icon: '📋' },
];

export const PROGRESS_WEIGHTS: Record<number, number> = {
  1: 20,
  2: 45,
  3: 55,
  4: 65,
  5: 80,
  6: 85,
  7: 95,
  8: 100,
};

export const STEP_LABELS: Record<number, { phase: string; label: string }> = {
  1: { phase: 'Step 1 of 4', label: 'Tell us about your situation' },
  2: { phase: 'Step 1 of 4', label: 'Tell us about your situation' },
  3: { phase: 'Step 2 of 4', label: 'Your Debt Snapshot' },
  4: { phase: 'Step 2 of 4', label: 'Your Options' },
  5: { phase: 'Step 3 of 4', label: 'Personalize Your Matches' },
  6: { phase: 'Step 3 of 4', label: 'Your Personalized Plan' },
  7: { phase: 'Step 4 of 4', label: 'See Your Matches' },
  8: { phase: 'Step 4 of 4', label: 'Your Matches Are Ready' },
};

export const INCOME_RANGES = [
  { value: 'under_30k', label: 'Under $30,000' },
  { value: '30_50k', label: '$30,000 - $50,000' },
  { value: '50_75k', label: '$50,000 - $75,000' },
  { value: '75_100k', label: '$75,000 - $100,000' },
  { value: 'over_100k', label: 'Over $100,000' },
];

export const CREDIT_RANGES = [
  { value: 'excellent', label: 'Excellent (750+)' },
  { value: 'good', label: 'Good (700-749)' },
  { value: 'fair', label: 'Fair (650-699)' },
  { value: 'needs_work', label: 'Needs Work (below 650)' },
  { value: 'unsure', label: "I'm not sure" },
];

export const HOMEOWNER_OPTIONS = [
  { value: 'own_mortgage', label: 'Own (with mortgage)' },
  { value: 'own_free', label: 'Own (no mortgage)' },
  { value: 'rent', label: 'Rent' },
];

export const GOAL_OPTIONS = [
  { value: 'lowest_payment', label: 'Lowest monthly payment' },
  { value: 'fastest_payoff', label: 'Fastest path to debt-free' },
  { value: 'lowest_cost', label: 'Lowest total cost' },
  { value: 'simplicity', label: 'Simplicity — one payment, no hassle' },
];

export const CONSOLIDATION_OPTIONS: ConsolidationOption[] = [
  {
    id: 'consolidation_loan',
    title: 'Debt Consolidation Loan',
    description: 'One loan to pay off all debts. Single monthly payment.',
    pros: [
      'Fixed rate and payment',
      'Single monthly payment',
      'Clear payoff date',
      'May lower your rate',
    ],
    cons: [
      'Fixed payment even in slow months',
      'May require fair-good credit',
      'Origination fees possible',
    ],
    bestFor: 'Stable income, fair-good credit',
  },
  {
    id: 'balance_transfer',
    title: 'Balance Transfer Card',
    description: '0% intro APR for 12-21 months. Best if you can pay fast.',
    pros: [
      '0% APR intro period',
      'No interest for 12-21 months',
      'Can save thousands in interest',
    ],
    cons: [
      'High rate after promo ends',
      'Transfer fees (3-5%)',
      'Requires good-excellent credit',
    ],
    bestFor: 'Good credit, can pay off in promo period',
  },
  {
    id: 'debt_management',
    title: 'Debt Management Program',
    description:
      'Work with a credit counseling agency to negotiate lower rates.',
    pros: [
      'Reduced interest rates',
      'Single monthly payment',
      'Professional guidance',
      'No credit check required',
    ],
    cons: [
      'Monthly fees',
      'May take 3-5 years',
      'Must close credit cards',
    ],
    bestFor: 'Struggling with payments, need guidance',
  },
  {
    id: 'other',
    title: 'Other Options',
    description:
      'Debt settlement, bankruptcy, or DIY strategies for specific situations.',
    pros: [
      'May reduce total debt owed',
      'Options for severe situations',
      'DIY methods cost nothing',
    ],
    cons: [
      'Can severely impact credit',
      'Tax implications possible',
      'May take years to recover',
    ],
    bestFor: 'Severe debt situations or self-directed approach',
  },
];

export const MOCK_PROVIDERS: Provider[] = [
  {
    id: 'sofi',
    name: 'SoFi',
    logo: '/logos/Sofi.png',
    productType: 'Personal Loans',
    rateRange: { min: 8.99, max: 25.81 },
    matchScore: 0,
    approvalOdds: 'very_high',
    matchReasons: [],
    rating: 4.6,
    reviewCount: 3200,
    features: ['No origination fees', 'Unemployment protection', 'Same-day funding'],
  },
  {
    id: 'lightstream',
    name: 'LightStream',
    logo: '/logos/LightStream.png',
    productType: 'Personal Loans',
    rateRange: { min: 7.49, max: 25.49 },
    matchScore: 0,
    approvalOdds: 'high',
    matchReasons: [],
    rating: 4.5,
    reviewCount: 2800,
    features: ['Rate beat program', 'No fees at all', 'Same-day funding'],
  },
  {
    id: 'upstart',
    name: 'Upstart',
    logo: '/logos/Upstart.png',
    productType: 'Personal Loans',
    rateRange: { min: 9.99, max: 35.97 },
    matchScore: 0,
    approvalOdds: 'high',
    matchReasons: [],
    rating: 4.4,
    reviewCount: 4100,
    features: ['Direct creditor payment', 'Flexible terms', 'Joint applications'],
  },
  {
    id: 'besteg',
    name: 'Best Egg',
    logo: '/logos/Best egg.png',
    productType: 'Personal Loans',
    rateRange: { min: 8.99, max: 35.99 },
    matchScore: 0,
    approvalOdds: 'moderate',
    matchReasons: [],
    rating: 4.3,
    reviewCount: 1900,
    features: ['Fast funding', 'Flexible amounts', 'Secured loan option'],
  },
];

// Activity ticker messages
export const TICKER_NAMES = [
  'John', 'Maria', 'David', 'Sarah', 'James',
  'Jennifer', 'Michael', 'Lisa', 'Robert', 'Amanda',
  'Chris', 'Nicole', 'Brandon', 'Ashley', 'Kevin',
];

export const TICKER_CITIES = [
  'Denver', 'Phoenix', 'Austin', 'Portland', 'Charlotte',
  'Nashville', 'Tampa', 'San Diego', 'Raleigh', 'Minneapolis',
  'Atlanta', 'Seattle', 'Dallas', 'Orlando', 'Boston',
];

// Default interest rates when user selects "I don't know"
export const DEFAULT_RATES: Record<string, number> = {
  credit_card: 22.77,
  medical: 0,
  personal_loan: 11.48,
  auto: 7.18,
  student: 5.8,
  other: 15.0,
};

// Rate ranges for consolidation estimate based on credit
export const CONSOLIDATION_RATE_RANGES: Record<string, { min: number; max: number }> = {
  excellent: { min: 7.5, max: 12.0 },
  good: { min: 10.0, max: 16.0 },
  fair: { min: 14.0, max: 22.0 },
  needs_work: { min: 18.0, max: 30.0 },
  unsure: { min: 10.0, max: 20.0 },
};

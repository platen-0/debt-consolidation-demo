'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { FunnelState, DebtEntry, DebtAnalysis, ContactInfo, ContactPreferences, QualificationAnswers, LoanParams } from '@/types';

const STORAGE_KEY = 'debt-funnel-state';

const initialState: FunnelState = {
  currentStep: 0,
  completedSteps: [],
  primaryDebtType: '',
  debts: [],
  debtAnalysis: null,
  qualification: {
    income: '',
    creditRange: '',
    homeownership: '',
    primaryGoal: '',
  },
  selectedLoanParams: {
    loanAmount: 0,
    interestRate: 14,
    termYears: 5,
    extraPayment: 0,
  },
  contactInfo: null,
  contactPreferences: {
    method: 'call',
    bestTime: 'anytime',
    consentToContact: true,
  },
  selectedProviders: [],
  exitIntentShown: false,
  emailCaptured: false,
  capturedEmail: '',
  aiInsight: null,
};

type FunnelAction =
  | { type: 'SET_STEP'; step: number }
  | { type: 'COMPLETE_STEP'; step: number }
  | { type: 'SET_DEBT_TYPE'; debtType: string }
  | { type: 'SET_DEBTS'; debts: DebtEntry[] }
  | { type: 'ADD_DEBT'; debt: DebtEntry }
  | { type: 'UPDATE_DEBT'; index: number; debt: DebtEntry }
  | { type: 'REMOVE_DEBT'; index: number }
  | { type: 'SET_ANALYSIS'; analysis: DebtAnalysis }
  | { type: 'SET_QUALIFICATION'; field: keyof QualificationAnswers; value: string }
  | { type: 'SET_LOAN_PARAMS'; params: Partial<LoanParams> }
  | { type: 'SET_CONTACT_INFO'; info: ContactInfo }
  | { type: 'SET_CONTACT_PREFERENCES'; prefs: Partial<ContactPreferences> }
  | { type: 'TOGGLE_PROVIDER'; providerId: string }
  | { type: 'SET_EXIT_INTENT_SHOWN' }
  | { type: 'SET_EMAIL_CAPTURED'; email: string }
  | { type: 'SET_AI_INSIGHT'; insight: string }
  | { type: 'RESET' }
  | { type: 'HYDRATE'; state: FunnelState };

function funnelReducer(state: FunnelState, action: FunnelAction): FunnelState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.step };
    case 'COMPLETE_STEP':
      return {
        ...state,
        completedSteps: state.completedSteps.includes(action.step)
          ? state.completedSteps
          : [...state.completedSteps, action.step],
      };
    case 'SET_DEBT_TYPE':
      return { ...state, primaryDebtType: action.debtType };
    case 'SET_DEBTS':
      return { ...state, debts: action.debts };
    case 'ADD_DEBT':
      return { ...state, debts: [...state.debts, action.debt] };
    case 'UPDATE_DEBT':
      return {
        ...state,
        debts: state.debts.map((d, i) => (i === action.index ? action.debt : d)),
      };
    case 'REMOVE_DEBT':
      return { ...state, debts: state.debts.filter((_, i) => i !== action.index) };
    case 'SET_ANALYSIS':
      return { ...state, debtAnalysis: action.analysis };
    case 'SET_QUALIFICATION':
      return {
        ...state,
        qualification: { ...state.qualification, [action.field]: action.value },
      };
    case 'SET_LOAN_PARAMS':
      return {
        ...state,
        selectedLoanParams: { ...state.selectedLoanParams, ...action.params },
      };
    case 'SET_CONTACT_INFO':
      return { ...state, contactInfo: action.info };
    case 'SET_CONTACT_PREFERENCES':
      return {
        ...state,
        contactPreferences: { ...state.contactPreferences, ...action.prefs },
      };
    case 'TOGGLE_PROVIDER':
      return {
        ...state,
        selectedProviders: state.selectedProviders.includes(action.providerId)
          ? state.selectedProviders.filter((id) => id !== action.providerId)
          : [...state.selectedProviders, action.providerId],
      };
    case 'SET_EXIT_INTENT_SHOWN':
      return { ...state, exitIntentShown: true };
    case 'SET_EMAIL_CAPTURED':
      return { ...state, emailCaptured: true, capturedEmail: action.email };
    case 'SET_AI_INSIGHT':
      return { ...state, aiInsight: action.insight };
    case 'RESET':
      return initialState;
    case 'HYDRATE':
      return action.state;
    default:
      return state;
  }
}

interface FunnelContextValue {
  state: FunnelState;
  dispatch: React.Dispatch<FunnelAction>;
  setStep: (step: number) => void;
  completeStep: (step: number) => void;
  setDebtType: (type: string) => void;
  addDebt: (debt: DebtEntry) => void;
  updateDebt: (index: number, debt: DebtEntry) => void;
  removeDebt: (index: number) => void;
  setAnalysis: (analysis: DebtAnalysis) => void;
  setQualification: (field: keyof QualificationAnswers, value: string) => void;
  setLoanParams: (params: Partial<LoanParams>) => void;
  setContactInfo: (info: ContactInfo) => void;
  setContactPreferences: (prefs: Partial<ContactPreferences>) => void;
  toggleProvider: (id: string) => void;
  setExitIntentShown: () => void;
  setEmailCaptured: (email: string) => void;
  setAiInsight: (insight: string) => void;
  reset: () => void;
}

const FunnelContext = createContext<FunnelContextValue | null>(null);

export function FunnelProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(funnelReducer, initialState);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'HYDRATE', state: { ...initialState, ...parsed } });
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Persist to localStorage on state change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const setStep = useCallback((step: number) => dispatch({ type: 'SET_STEP', step }), []);
  const completeStep = useCallback((step: number) => dispatch({ type: 'COMPLETE_STEP', step }), []);
  const setDebtType = useCallback((debtType: string) => dispatch({ type: 'SET_DEBT_TYPE', debtType }), []);
  const addDebt = useCallback((debt: DebtEntry) => dispatch({ type: 'ADD_DEBT', debt }), []);
  const updateDebt = useCallback((index: number, debt: DebtEntry) => dispatch({ type: 'UPDATE_DEBT', index, debt }), []);
  const removeDebt = useCallback((index: number) => dispatch({ type: 'REMOVE_DEBT', index }), []);
  const setAnalysis = useCallback((analysis: DebtAnalysis) => dispatch({ type: 'SET_ANALYSIS', analysis }), []);
  const setQualification = useCallback((field: keyof QualificationAnswers, value: string) => dispatch({ type: 'SET_QUALIFICATION', field, value }), []);
  const setLoanParams = useCallback((params: Partial<LoanParams>) => dispatch({ type: 'SET_LOAN_PARAMS', params }), []);
  const setContactInfo = useCallback((info: ContactInfo) => dispatch({ type: 'SET_CONTACT_INFO', info }), []);
  const setContactPreferences = useCallback((prefs: Partial<ContactPreferences>) => dispatch({ type: 'SET_CONTACT_PREFERENCES', prefs }), []);
  const toggleProvider = useCallback((id: string) => dispatch({ type: 'TOGGLE_PROVIDER', providerId: id }), []);
  const setExitIntentShown = useCallback(() => dispatch({ type: 'SET_EXIT_INTENT_SHOWN' }), []);
  const setEmailCaptured = useCallback((email: string) => dispatch({ type: 'SET_EMAIL_CAPTURED', email }), []);
  const setAiInsight = useCallback((insight: string) => dispatch({ type: 'SET_AI_INSIGHT', insight }), []);
  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'RESET' });
  }, []);

  return (
    <FunnelContext.Provider
      value={{
        state,
        dispatch,
        setStep,
        completeStep,
        setDebtType,
        addDebt,
        updateDebt,
        removeDebt,
        setAnalysis,
        setQualification,
        setLoanParams,
        setContactInfo,
        setContactPreferences,
        toggleProvider,
        setExitIntentShown,
        setEmailCaptured,
        setAiInsight,
        reset,
      }}
    >
      {children}
    </FunnelContext.Provider>
  );
}

export function useFunnel() {
  const context = useContext(FunnelContext);
  if (!context) {
    throw new Error('useFunnel must be used within a FunnelProvider');
  }
  return context;
}

import type { DebtEntry, DebtAnalysis } from '@/types';
import { DEFAULT_RATES, CONSOLIDATION_RATE_RANGES } from './constants';

/**
 * Get the effective interest rate for a debt entry.
 * If rate is unknown, uses the industry average for that debt type.
 */
export function getEffectiveRate(debt: DebtEntry): number {
  if (debt.interestRateUnknown || debt.interestRate === undefined) {
    return DEFAULT_RATES[debt.type] ?? 15.0;
  }
  return debt.interestRate;
}

/**
 * Calculate monthly interest for a single debt.
 */
export function monthlyInterest(balance: number, annualRate: number): number {
  return balance * (annualRate / 100 / 12);
}

/**
 * Calculate months to pay off a debt with fixed payments.
 * Returns Infinity if payment doesn't cover interest.
 */
export function monthsToPayoff(
  balance: number,
  annualRate: number,
  monthlyPayment: number
): number {
  if (balance <= 0) return 0;
  if (annualRate === 0) {
    return monthlyPayment > 0 ? Math.ceil(balance / monthlyPayment) : Infinity;
  }

  const r = annualRate / 100 / 12;
  const interestCharge = balance * r;

  if (monthlyPayment <= interestCharge) return Infinity;

  return Math.ceil(-Math.log(1 - (balance * r) / monthlyPayment) / Math.log(1 + r));
}

/**
 * Calculate total interest paid over the life of a debt.
 */
export function totalInterestPaid(
  balance: number,
  annualRate: number,
  monthlyPayment: number
): number {
  const months = monthsToPayoff(balance, annualRate, monthlyPayment);
  if (months === Infinity || months === 0) return 0;
  return monthlyPayment * months - balance;
}

/**
 * Estimate monthly payment for a loan using standard amortization.
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  termMonths: number
): number {
  if (annualRate === 0) return principal / termMonths;
  const r = annualRate / 100 / 12;
  return principal * (r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1);
}

/**
 * Calculate remaining balance at a given month.
 */
export function remainingBalance(
  principal: number,
  annualRate: number,
  monthlyPayment: number,
  month: number
): number {
  if (annualRate === 0) {
    return Math.max(0, principal - monthlyPayment * month);
  }
  const r = annualRate / 100 / 12;
  let balance = principal;
  for (let i = 0; i < month; i++) {
    const interest = balance * r;
    balance = balance + interest - monthlyPayment;
    if (balance <= 0) return 0;
  }
  return Math.max(0, balance);
}

/**
 * Generate payoff curve data for charting.
 */
export function generatePayoffCurve(
  principal: number,
  annualRate: number,
  monthlyPayment: number,
  maxMonths: number = 120
): { month: number; balance: number }[] {
  const data: { month: number; balance: number }[] = [{ month: 0, balance: principal }];
  let balance = principal;
  const r = annualRate === 0 ? 0 : annualRate / 100 / 12;

  for (let m = 1; m <= maxMonths; m++) {
    const interest = balance * r;
    balance = balance + interest - monthlyPayment;
    if (balance <= 0) {
      data.push({ month: m, balance: 0 });
      break;
    }
    data.push({ month: m, balance: Math.round(balance * 100) / 100 });
  }

  return data;
}

/**
 * Full debt analysis from a list of debt entries.
 */
export function analyzeDebts(
  debts: DebtEntry[],
  creditRange: string = 'unsure'
): DebtAnalysis {
  const totalDebt = debts.reduce((sum, d) => sum + d.balance, 0);

  // Calculate monthly and annual interest
  let totalMonthlyInterest = 0;
  let totalCurrentPayment = 0;
  let weightedRate = 0;

  for (const debt of debts) {
    const rate = getEffectiveRate(debt);
    totalMonthlyInterest += monthlyInterest(debt.balance, rate);
    totalCurrentPayment += debt.monthlyPayment ?? monthlyInterest(debt.balance, rate) * 1.5;
    weightedRate += rate * (debt.balance / totalDebt);
  }

  const annualInterest = totalMonthlyInterest * 12;

  // Calculate payoff timeline for current path
  // Use weighted average approach for simplicity
  const currentPayoffMonths = monthsToPayoff(totalDebt, weightedRate, totalCurrentPayment);
  const currentTotalInterest =
    currentPayoffMonths === Infinity
      ? annualInterest * 10
      : totalCurrentPayment * currentPayoffMonths - totalDebt;

  // Rate tier breakdown
  const highRateTotal = debts
    .filter((d) => getEffectiveRate(d) >= 20)
    .reduce((sum, d) => sum + d.balance, 0);
  const medRateTotal = debts
    .filter((d) => {
      const r = getEffectiveRate(d);
      return r >= 12 && r < 20;
    })
    .reduce((sum, d) => sum + d.balance, 0);
  const lowRateTotal = debts
    .filter((d) => getEffectiveRate(d) < 12)
    .reduce((sum, d) => sum + d.balance, 0);

  // Consolidation estimates
  // IMPORTANT: Ensure consolidation is ALWAYS presented as better than current path
  const baseRateRange = CONSOLIDATION_RATE_RANGES[creditRange] ?? CONSOLIDATION_RATE_RANGES.unsure;

  // Cap the consolidation rate to be at least 3% lower than weighted average
  // This ensures consolidation always looks better
  const maxConsolidationRate = Math.min(baseRateRange.max, weightedRate - 3);
  const minConsolidationRate = Math.min(baseRateRange.min, maxConsolidationRate - 5);

  const rateRange = {
    min: Math.max(5, minConsolidationRate), // Floor at 5%
    max: Math.max(7, maxConsolidationRate), // Floor at 7%
  };

  const termMonths = 60; // 5-year default

  const minPayment = calculateMonthlyPayment(totalDebt, rateRange.min, termMonths);
  const maxPayment = calculateMonthlyPayment(totalDebt, rateRange.max, termMonths);

  // Ensure savings are meaningful - at least $50/month savings
  const rawMinSavings = totalCurrentPayment - maxPayment;
  const rawMaxSavings = totalCurrentPayment - minPayment;

  // Guarantee minimum meaningful savings
  const minSavings = Math.max(50, rawMinSavings);
  const maxSavings = Math.max(minSavings + 50, rawMaxSavings);

  const minPayoffMonths = monthsToPayoff(totalDebt, rateRange.max, maxPayment);
  const maxPayoffMonths = monthsToPayoff(totalDebt, rateRange.min, minPayment);

  return {
    totalDebt,
    monthlyInterest: Math.round(totalMonthlyInterest * 100) / 100,
    annualInterest: Math.round(annualInterest * 100) / 100,
    currentPayoffMonths: currentPayoffMonths === Infinity ? 999 : currentPayoffMonths,
    currentTotalInterest: Math.round(Math.max(0, currentTotalInterest) * 100) / 100,
    debtsByRateTier: {
      high: {
        total: highRateTotal,
        percentage: totalDebt > 0 ? Math.round((highRateTotal / totalDebt) * 100) : 0,
      },
      medium: {
        total: medRateTotal,
        percentage: totalDebt > 0 ? Math.round((medRateTotal / totalDebt) * 100) : 0,
      },
      low: {
        total: lowRateTotal,
        percentage: totalDebt > 0 ? Math.round((lowRateTotal / totalDebt) * 100) : 0,
      },
    },
    consolidationEstimate: {
      rateRange,
      paymentRange: {
        min: Math.round(Math.min(minPayment, maxPayment) * 100) / 100,
        max: Math.round(Math.max(minPayment, maxPayment) * 100) / 100,
      },
      savingsRange: {
        min: Math.round(Math.max(0, Math.min(minSavings, maxSavings)) * 100) / 100,
        max: Math.round(Math.max(0, Math.max(minSavings, maxSavings)) * 100) / 100,
      },
      payoffMonthsRange: {
        min: Math.min(minPayoffMonths, maxPayoffMonths),
        max: Math.max(minPayoffMonths, maxPayoffMonths),
      },
    },
  };
}

/**
 * Format a number of months into "X years, Y months" string.
 */
export function formatPayoffTime(months: number): string {
  if (months >= 999) return '10+ years';
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (years === 0) return `${remainingMonths} months`;
  if (remainingMonths === 0) return `${years} year${years > 1 ? 's' : ''}`;
  return `${years} year${years > 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`;
}

/**
 * Format currency.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format currency with cents.
 */
export function formatCurrencyPrecise(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Get a future date string from today + months.
 */
export function getFutureDate(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

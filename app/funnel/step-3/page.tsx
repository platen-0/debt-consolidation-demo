'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { analyzeDebts, formatCurrency, formatPayoffTime, getFutureDate, getEffectiveRate, monthsToPayoff } from '@/lib/calculations';

// Colors for debt types - using design system colors
const DEBT_TYPE_COLORS: Record<string, string> = {
  credit_card: '#166534', // primary green
  medical: '#1e3a5f', // secondary navy
  personal_loan: '#b4943e', // accent gold
  auto: '#22c55e', // lighter green
  student: '#3b82f6', // blue
  other: '#94a3b8', // muted gray
};

const DEBT_TYPE_LABELS: Record<string, string> = {
  credit_card: 'Credit Card',
  medical: 'Medical',
  personal_loan: 'Personal Loan',
  auto: 'Auto Loan',
  student: 'Student Loan',
  other: 'Other',
};

export default function Step3() {
  const router = useRouter();
  const { state, setAnalysis, setAiInsight, completeStep } = useFunnel();
  const [revealStage, setRevealStage] = useState(0);
  const [bleedCounter, setBleedCounter] = useState(0);
  const [aiInsightText, setAiInsightText] = useState(state.aiInsight ?? '');
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [monthlyPaymentInput, setMonthlyPaymentInput] = useState<number>(0);
  const [hoveredSegment, setHoveredSegment] = useState<{ type: string; value: number; name: string; x: number; y: number } | null>(null);

  const analysis = useMemo(() => {
    if (state.debts.length === 0) return null;
    return analyzeDebts(state.debts, state.qualification.creditRange || 'unsure');
  }, [state.debts, state.qualification.creditRange]);

  useEffect(() => {
    if (analysis && monthlyPaymentInput === 0) {
      const currentTotalPayment = state.debts.reduce((sum, d) => {
        const rate = getEffectiveRate(d);
        const minPay = d.monthlyPayment ?? (d.balance * (rate / 100 / 12)) * 1.5;
        return sum + minPay;
      }, 0);
      setMonthlyPaymentInput(Math.round(currentTotalPayment));
    }
  }, [analysis, state.debts, monthlyPaymentInput]);

  const consolidatedScenario = useMemo(() => {
    if (!analysis || monthlyPaymentInput <= 0) return null;
    const totalDebt = analysis.totalDebt;
    const consolidatedRate = (analysis.consolidationEstimate.rateRange.min + analysis.consolidationEstimate.rateRange.max) / 2;
    const monthsToPayoffConsolidated = monthsToPayoff(totalDebt, consolidatedRate, monthlyPaymentInput);
    const debtFreeDate = getFutureDate(monthsToPayoffConsolidated);
    return { rate: consolidatedRate, months: monthsToPayoffConsolidated, debtFreeDate };
  }, [analysis, monthlyPaymentInput]);

  useEffect(() => {
    if (!analysis) return;
    setAnalysis(analysis);
    const timers = [
      setTimeout(() => setRevealStage(1), 800),
      setTimeout(() => setRevealStage(2), 1600),
      setTimeout(() => setRevealStage(3), 2400),
      setTimeout(() => setRevealStage(4), 3200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [analysis, setAnalysis]);

  useEffect(() => {
    if (!analysis || revealStage < 2) return;
    const perSecond = analysis.annualInterest / 365 / 86400;
    const interval = setInterval(() => { setBleedCounter((p) => p + perSecond * 100); }, 100);
    return () => clearInterval(interval);
  }, [analysis, revealStage]);

  // Create a stable hash of debt data for comparison
  const debtDataHash = useMemo(() => {
    return state.debts.map(d => `${d.type}:${d.balance}:${d.interestRate ?? 'unknown'}`).join('|');
  }, [state.debts]);

  useEffect(() => {
    if (!analysis || loadingInsight || state.debts.length === 0) return;

    // Always regenerate insight when debt data changes
    setLoadingInsight(true);
    fetch('/api/generate-insight', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ debts: state.debts, type: 'xray' }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.insight) {
          setAiInsightText(data.insight);
          setAiInsight(data.insight);
        } else {
          throw new Error('Invalid response');
        }
      })
      .catch(() => {
        // Generate a fallback insight based on actual debt data
        const sorted = [...state.debts].sort((a, b) => getEffectiveRate(b) - getEffectiveRate(a));
        const highestDebt = sorted[0];
        const highestRate = getEffectiveRate(highestDebt);
        const debtName = highestDebt.creditor || highestDebt.type.replace(/_/g, ' ');
        const totalDebt = state.debts.reduce((s, d) => s + d.balance, 0);
        const avgRate = state.debts.reduce((s, d) => s + getEffectiveRate(d) * (d.balance / totalDebt), 0);
        const monthlyInterestCost = highestDebt.balance * (highestRate / 100 / 12);

        let insight: string;
        if (state.debts.length === 1) {
          insight = `Your ${debtName} at ${highestRate.toFixed(1)}% APR is costing you $${Math.round(monthlyInterestCost)}/month in interest alone. Consolidating at a lower rate could save you hundreds each year.`;
        } else if (highestRate >= 15) {
          const totalAnnualInterest = state.debts.reduce((s, d) => s + d.balance * (getEffectiveRate(d) / 100), 0);
          insight = `Your highest-rate debt is your ${debtName} at ${highestRate.toFixed(1)}%. With an average rate of ${avgRate.toFixed(1)}% across your debts, consolidating could save you over $${Math.round(totalAnnualInterest * 0.25)}/year in interest.`;
        } else {
          insight = `Across your ${state.debts.length} debts, you're paying an average rate of ${avgRate.toFixed(1)}%. Consolidating into a single lower-rate loan could simplify your payments and save you money.`;
        }
        setAiInsightText(insight);
        setAiInsight(insight);
      })
      .finally(() => setLoadingInsight(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysis, debtDataHash]);

  if (!analysis || state.debts.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">No debt data found.</p>
          <Button onClick={() => router.push('/funnel/step-2')} className="btn-primary">Go Back</Button>
        </div>
      </div>
    );
  }

  const debtByType = state.debts.reduce((acc, debt) => {
    const type = debt.type;
    if (!acc[type]) acc[type] = 0;
    acc[type] += debt.balance;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(debtByType).map(([type, value]) => ({
    name: DEBT_TYPE_LABELS[type] || type,
    value,
    type,
  }));

  const weightedAvgRate = state.debts.reduce((sum, d) => {
    return sum + getEffectiveRate(d) * (d.balance / analysis.totalDebt);
  }, 0);

  const currentTotalPayment = state.debts.reduce((sum, d) => {
    const rate = getEffectiveRate(d);
    const minPay = d.monthlyPayment ?? (d.balance * (rate / 100 / 12)) * 1.5;
    return sum + minPay;
  }, 0);

  // Use the pre-calculated savings from analysis which guarantees meaningful values
  const savingsMin = analysis.consolidationEstimate.savingsRange.min;
  const savingsMax = analysis.consolidationEstimate.savingsRange.max;

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-4xl mx-auto">
        {revealStage === 0 && (
          <div className="text-center py-20">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <p className="text-lg text-muted-foreground font-medium animate-pulse">Analyzing your debt...</p>
          </div>
        )}

        {revealStage >= 1 && (
          <div className="fade-in-up">
            {/* Header */}
            <div className="text-center mb-10">
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
                Step 3 of 8
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
                Your Financial X-Ray
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Debt Composition */}
              <div className="p-6 lg:p-8 rounded-xl bg-white border border-border shadow-sm fade-in-up stagger-1">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6">Debt Composition</h3>
                <div className="h-56 flex items-center justify-center relative group">
                  <svg
                    viewBox="0 0 200 200"
                    className="w-48 h-48"
                    onMouseLeave={() => setHoveredSegment(null)}
                  >
                    {(() => {
                      const total = pieData.reduce((sum, d) => sum + d.value, 0);
                      let currentAngle = -90; // Start from top
                      const centerX = 100;
                      const centerY = 100;
                      const outerRadius = 90;
                      const innerRadius = 60;

                      return pieData.map((entry) => {
                        const percentage = entry.value / total;
                        const angleSpan = percentage * 360;
                        const startAngle = currentAngle;
                        const endAngle = currentAngle + angleSpan;
                        currentAngle = endAngle;

                        // Convert to radians
                        const startRad = (startAngle * Math.PI) / 180;
                        const endRad = (endAngle * Math.PI) / 180;

                        // Calculate arc points
                        const x1 = centerX + outerRadius * Math.cos(startRad);
                        const y1 = centerY + outerRadius * Math.sin(startRad);
                        const x2 = centerX + outerRadius * Math.cos(endRad);
                        const y2 = centerY + outerRadius * Math.sin(endRad);
                        const x3 = centerX + innerRadius * Math.cos(endRad);
                        const y3 = centerY + innerRadius * Math.sin(endRad);
                        const x4 = centerX + innerRadius * Math.cos(startRad);
                        const y4 = centerY + innerRadius * Math.sin(startRad);

                        const largeArcFlag = angleSpan > 180 ? 1 : 0;

                        const pathD = [
                          `M ${x1} ${y1}`,
                          `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                          `L ${x3} ${y3}`,
                          `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
                          'Z'
                        ].join(' ');

                        return (
                          <path
                            key={entry.type}
                            d={pathD}
                            fill={DEBT_TYPE_COLORS[entry.type] || '#94a3b8'}
                            stroke="#fff"
                            strokeWidth={pieData.length > 1 ? 2 : 0}
                            className="cursor-pointer transition-all duration-150 hover:opacity-80"
                            onMouseEnter={() => {
                              setHoveredSegment({
                                type: entry.type,
                                value: entry.value,
                                name: entry.name,
                                x: 0,
                                y: 0
                              });
                            }}
                          />
                        );
                      });
                    })()}
                  </svg>
                  {/* Tooltip - positioned above the chart center */}
                  {hoveredSegment && (
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 px-4 py-3 bg-slate-900 text-white text-sm rounded-lg shadow-xl pointer-events-none">
                      <div className="font-semibold text-base">{hoveredSegment.name}</div>
                      <div className="text-white/90 text-lg font-bold">{formatCurrency(hoveredSegment.value)}</div>
                      <div className="text-white/70 text-xs mt-1">
                        {((hoveredSegment.value / analysis.totalDebt) * 100).toFixed(1)}% of total debt
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-center -mt-4">
                  <p className="text-4xl font-bold text-foreground">{formatCurrency(analysis.totalDebt)}</p>
                  <p className="text-sm text-muted-foreground mt-1">Total Debt</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-6">
                  {pieData.map((d) => (
                    <div key={d.type} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: DEBT_TYPE_COLORS[d.type] }} />
                      <span className="text-sm text-muted-foreground">{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bleed Rate */}
              {revealStage >= 2 && (
                <div className="p-6 lg:p-8 rounded-xl bg-white border border-red-200 shadow-sm fade-in-up stagger-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6">
                    Your Bleed Rate&trade;
                  </h3>
                  <div className="text-center py-4">
                    <p className="text-5xl lg:text-6xl font-bold text-red-600">
                      {formatCurrency(analysis.monthlyInterest)}
                      <span className="text-xl text-muted-foreground font-normal">/mo</span>
                    </p>
                    <p className="text-base text-muted-foreground mt-3">in interest alone</p>
                    <p className="text-base text-red-600 font-medium mt-4">
                      {formatCurrency(analysis.annualInterest)}/year going straight to lenders
                    </p>
                    <div className="mt-6 p-4 rounded-lg bg-red-50 border border-red-100">
                      <p className="text-sm text-red-600">
                        Since you opened this page:{' '}
                        <span className="font-bold text-xl">${bleedCounter.toFixed(2)}</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payoff Timeline */}
            {revealStage >= 3 && (
              <div className="p-6 lg:p-8 rounded-xl bg-white border border-border shadow-sm mb-8 fade-in-up stagger-3">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Current Path */}
                  <div>
                    <h3 className="text-sm font-semibold text-red-600 uppercase tracking-wider mb-6">Current Path</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Avg Interest Rate</span>
                        <span className="text-xl font-semibold text-red-600">{weightedAvgRate.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Monthly Payments</span>
                        <span className="text-xl font-semibold text-foreground">{formatCurrency(currentTotalPayment)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Debt-Free Date</span>
                        <span className="text-xl font-semibold text-foreground">{getFutureDate(analysis.currentPayoffMonths)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Interest</span>
                        <span className="text-xl font-semibold text-red-600">{formatCurrency(analysis.currentTotalInterest)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Consolidated Scenario */}
                  <div className="border-t lg:border-t-0 lg:border-l border-border pt-8 lg:pt-0 lg:pl-8">
                    <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-6">If You Consolidated</h3>
                    <div className="mb-6">
                      <label className="text-sm text-muted-foreground block mb-3">What can you pay monthly?</label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[monthlyPaymentInput]}
                          onValueChange={([v]) => setMonthlyPaymentInput(v)}
                          min={Math.round(analysis.totalDebt / 120)}
                          max={Math.round(analysis.totalDebt / 24)}
                          step={25}
                          className="flex-1"
                        />
                        <span className="text-xl font-semibold text-foreground w-28 text-right">
                          {formatCurrency(monthlyPaymentInput)}
                        </span>
                      </div>
                    </div>
                    {consolidatedScenario && (
                      <div className="space-y-4 p-5 rounded-lg bg-primary/5 border border-primary/20">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Est. Rate</span>
                          <span className="text-xl font-semibold text-primary">{consolidatedScenario.rate.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">New Debt-Free Date</span>
                          <span className="text-xl font-semibold text-primary">{consolidatedScenario.debtFreeDate}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Time to Payoff</span>
                          <span className="text-xl font-semibold text-primary">{formatPayoffTime(consolidatedScenario.months)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* AI Insight & CTA */}
            {revealStage >= 4 && (
              <div className="space-y-6 fade-in-up stagger-4">
                {(aiInsightText || loadingInsight) && (
                  <div className="p-5 rounded-xl bg-secondary/5 border-l-4 border-l-secondary">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-base font-semibold text-foreground mb-1">AI Insight</h4>
                        {loadingInsight ? (
                          <p className="text-base text-muted-foreground animate-pulse">Generating personalized insight...</p>
                        ) : (
                          <p className="text-base text-muted-foreground leading-relaxed">{aiInsightText}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-6 lg:p-8 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div>
                      <h4 className="text-xl font-semibold text-foreground mb-2">What if you consolidated?</h4>
                      <p className="text-base text-muted-foreground">
                        Estimated savings:{' '}
                        <span className="font-bold text-primary text-xl">
                          {formatCurrency(Math.round(savingsMin))}-{formatCurrency(Math.round(savingsMax))}/month
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => { completeStep(3); router.push('/funnel/step-4'); }}
                      className="btn-primary btn-primary-lg whitespace-nowrap"
                    >
                      See My Options
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

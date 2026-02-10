'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  calculateMonthlyPayment,
  generatePayoffCurve,
  formatCurrency,
  formatPayoffTime,
  getFutureDate,
} from '@/lib/calculations';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';

const TERM_OPTIONS: { value: 3 | 5 | 7; label: string }[] = [
  { value: 3, label: '3 years' },
  { value: 5, label: '5 years' },
  { value: 7, label: '7 years' },
];

export default function Step6() {
  const router = useRouter();
  const { state, setLoanParams, completeStep } = useFunnel();
  const [mounted, setMounted] = useState(false);
  const analysis = state.debtAnalysis;

  useEffect(() => {
    setMounted(true);
  }, []);

  const params = state.selectedLoanParams;
  const loanAmount = analysis?.totalDebt ?? 0;

  // Ensure loan amount is set
  useMemo(() => {
    if (loanAmount > 0 && params.loanAmount !== loanAmount) {
      setLoanParams({ loanAmount });
    }
  }, [loanAmount, params.loanAmount, setLoanParams]);

  const consolidatedPayment = useMemo(
    () => calculateMonthlyPayment(loanAmount, params.interestRate, params.termYears * 12),
    [loanAmount, params.interestRate, params.termYears]
  );

  const totalPaymentWithExtra = consolidatedPayment + params.extraPayment;

  const currentPayment = useMemo(() => {
    if (!analysis) return 0;
    return state.debts.reduce((sum, d) => {
      const rate = d.interestRate ?? 22;
      const minPay = d.monthlyPayment ?? (d.balance * (rate / 100 / 12)) * 1.5;
      return sum + minPay;
    }, 0);
  }, [analysis, state.debts]);

  const currentWeightedRate = useMemo(() => {
    if (!analysis || loanAmount === 0) return 22;
    return state.debts.reduce((sum, d) => {
      const rate = d.interestRate ?? 22;
      return sum + rate * (d.balance / loanAmount);
    }, 0);
  }, [analysis, state.debts, loanAmount]);

  const currentCurve = useMemo(
    () => generatePayoffCurve(loanAmount, currentWeightedRate, currentPayment, 120),
    [loanAmount, currentWeightedRate, currentPayment]
  );

  const consolidatedCurve = useMemo(
    () => generatePayoffCurve(loanAmount, params.interestRate, totalPaymentWithExtra, 120),
    [loanAmount, params.interestRate, totalPaymentWithExtra]
  );

  // Chart data with quarterly intervals for better visibility
  const chartData = useMemo(() => {
    const maxLen = Math.max(currentCurve.length, consolidatedCurve.length);
    const data: { month: number; current: number; consolidated: number }[] = [];
    // Sample every 3 months for cleaner chart
    for (let i = 0; i < maxLen; i += 3) {
      data.push({
        month: i,
        current: currentCurve[Math.min(i, currentCurve.length - 1)]?.balance ?? 0,
        consolidated: consolidatedCurve[Math.min(i, consolidatedCurve.length - 1)]?.balance ?? 0,
      });
    }
    // Ensure we include the final points
    if (data[data.length - 1]?.month !== maxLen - 1) {
      data.push({
        month: maxLen - 1,
        current: currentCurve[currentCurve.length - 1]?.balance ?? 0,
        consolidated: consolidatedCurve[consolidatedCurve.length - 1]?.balance ?? 0,
      });
    }
    return data;
  }, [currentCurve, consolidatedCurve]);

  const rawMonthlySavings = currentPayment - totalPaymentWithExtra;
  const monthlySavings = rawMonthlySavings; // Can be negative if payment goes up
  const consolidatedMonths = consolidatedCurve.length - 1;
  const currentMonths = currentCurve.length - 1;
  const monthsSaved = Math.max(0, currentMonths - consolidatedMonths);

  const currentTotalCost = currentPayment * currentMonths;
  const consolidatedTotalCost = totalPaymentWithExtra * consolidatedMonths;
  const totalSavings = Math.max(0, currentTotalCost - consolidatedTotalCost);

  // Calculate relative rate reduction percentage (e.g., 20% → 15% is 25% reduction)
  const rateReduction = currentWeightedRate > 0
    ? ((currentWeightedRate - params.interestRate) / currentWeightedRate) * 100
    : 0;

  // Whether we're showing payment savings or just faster payoff
  const hasPaymentSavings = monthlySavings > 0;
  const showPaymentComparison = hasPaymentSavings;

  // Calculate max Y value for better chart scaling
  const maxBalance = Math.max(loanAmount * 1.1, ...chartData.map(d => Math.max(d.current, d.consolidated)));

  if (!analysis || loanAmount === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center glass p-8 rounded-2xl border border-border">
          <p className="text-muted-foreground mb-4">No debt data found.</p>
          <Button onClick={() => router.push('/funnel/step-2')} className="btn-primary">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
            Step 6 of 8
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
            Your Personalized Payoff Model
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Adjust the sliders to see how different scenarios affect your payoff.
          </p>
        </div>

        {/* How Consolidation Helps */}
        <div className={`p-4 rounded-xl bg-primary/5 border border-primary/20 mb-6 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground mb-1">How consolidation saves you money</p>
              <p className="text-sm text-muted-foreground">
                By lowering your interest rate from <span className="font-semibold text-red-600">{currentWeightedRate.toFixed(1)}%</span> to{' '}
                <span className="font-semibold text-primary">{params.interestRate.toFixed(1)}%</span>{' '}
                (a <span className="font-semibold text-primary">{rateReduction.toFixed(0)}% reduction</span>), you have two options:
                keep payments the same and pay off faster, or lower your monthly payment while still saving on interest.
              </p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
          <div className="p-4 rounded-xl bg-white border border-primary/30 shadow-sm flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground mb-1">New Payment</p>
            <p className="text-2xl lg:text-3xl font-bold text-foreground">{formatCurrency(totalPaymentWithExtra)}</p>
            <p className="text-sm text-muted-foreground">/month</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-border shadow-sm flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground mb-1">Rate Reduction</p>
            <p className="text-2xl lg:text-3xl font-bold text-primary">{rateReduction.toFixed(0)}%</p>
            <p className="text-sm text-muted-foreground">lower rate</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-border shadow-sm flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground mb-1">Debt-Free In</p>
            <p className="text-2xl lg:text-3xl font-bold text-foreground">{formatPayoffTime(consolidatedMonths)}</p>
            <p className="text-sm text-primary">{monthsSaved > 0 ? `${monthsSaved} mo sooner` : ''}</p>
          </div>
          <div className="p-4 rounded-xl bg-primary flex flex-col items-center justify-center">
            <p className="text-sm text-white/80 mb-1">Debt-Free Date</p>
            <p className="text-xl lg:text-2xl font-bold text-white">{getFutureDate(consolidatedMonths)}</p>
            <p className="text-sm text-white/80">estimated</p>
          </div>
        </div>

        {/* Main Layout: Controls on left, Chart on right */}
        <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 ${mounted ? 'fade-in-up stagger-3' : 'opacity-0'}`}>
          {/* Controls - Left Column */}
          <div className="p-5 rounded-xl bg-white border border-border shadow-sm lg:col-span-1">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-5">
              Adjust Your Plan
            </h3>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-foreground">Interest Rate</label>
                  <span className="text-lg font-bold text-primary">{params.interestRate.toFixed(1)}%</span>
                </div>
                <Slider
                  value={[params.interestRate]}
                  onValueChange={([v]) => setLoanParams({ interestRate: v })}
                  min={5}
                  max={30}
                  step={0.5}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>5%</span>
                  <span>30%</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-foreground">Loan Term</label>
                  <span className="text-lg font-bold text-foreground">{params.termYears} years</span>
                </div>
                <div className="flex gap-2">
                  {TERM_OPTIONS.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setLoanParams({ termYears: t.value })}
                      className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        params.termYears === t.value
                          ? 'bg-primary/10 border border-primary text-primary'
                          : 'bg-white border border-border text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-foreground">Extra Payment</label>
                  <span className="text-lg font-bold text-foreground">{formatCurrency(params.extraPayment)}</span>
                </div>
                <Slider
                  value={[params.extraPayment]}
                  onValueChange={([v]) => setLoanParams({ extraPayment: v })}
                  min={0}
                  max={500}
                  step={25}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>$0</span>
                  <span>$500/mo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chart - Right Column (2/3 width) */}
          <div className="p-5 rounded-xl bg-white border border-border shadow-sm lg:col-span-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              Payoff Comparison
            </h3>
            <div className="h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 9, fill: '#6b7280' }}
                    tickFormatter={(m) => {
                      const months = m as number;
                      if (months === 0) return 'Now';
                      const date = new Date();
                      date.setMonth(date.getMonth() + months);
                      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                      return `${monthNames[date.getMonth()]} '${String(date.getFullYear()).slice(-2)}`;
                    }}
                    interval={2}
                    axisLine={{ stroke: '#e5e7eb' }}
                    tickLine={{ stroke: '#e5e7eb' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    tickFormatter={(v) => `$${Math.round((v as number) / 1000)}k`}
                    domain={[0, maxBalance]}
                    scale="linear"
                    type="number"
                    axisLine={{ stroke: '#e5e7eb' }}
                    tickLine={{ stroke: '#e5e7eb' }}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatCurrency(value as number),
                      name === 'current' ? 'Current Path' : 'Consolidated',
                    ]}
                    labelFormatter={(m) => {
                      const months = m as number;
                      const years = Math.floor(months / 12);
                      const remainingMonths = months % 12;
                      if (years === 0) return `Month ${months}`;
                      if (remainingMonths === 0) return `Year ${years}`;
                      return `Year ${years}, Month ${remainingMonths}`;
                    }}
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      color: '#1f2937',
                    }}
                    itemStyle={{ color: '#1f2937' }}
                    labelStyle={{ color: '#6b7280' }}
                  />
                  <Legend
                    formatter={(v) => (v === 'current' ? 'Current Path' : 'Consolidated')}
                    wrapperStyle={{ paddingTop: 10, color: '#6b7280' }}
                  />
                  <ReferenceLine y={0} stroke="#e5e7eb" />
                  <Line
                    type="monotone"
                    dataKey="current"
                    stroke="#dc2626"
                    strokeWidth={3}
                    dot={false}
                    strokeDasharray="8 4"
                  />
                  <Line
                    type="monotone"
                    dataKey="consolidated"
                    stroke="#166534"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Comparison table */}
        <div className={`p-5 rounded-xl bg-white border border-border shadow-sm mb-8 ${mounted ? 'fade-in-up stagger-4' : 'opacity-0'}`}>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Side-by-Side Comparison
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 text-muted-foreground font-medium"></th>
                  <th className="text-right py-3 text-red-600 font-medium">Current Path</th>
                  <th className="text-right py-3 text-primary font-medium">Consolidated</th>
                  <th className="text-right py-3 text-muted-foreground font-medium">Difference</th>
                </tr>
              </thead>
              <tbody>
                {showPaymentComparison && (
                  <tr className="border-b border-border">
                    <td className="py-3 text-foreground">Monthly Payment</td>
                    <td className="text-right py-3 font-medium text-foreground">{formatCurrency(currentPayment)}</td>
                    <td className="text-right py-3 font-semibold text-primary">{formatCurrency(totalPaymentWithExtra)}</td>
                    <td className="text-right py-3 font-medium text-primary">-{formatCurrency(monthlySavings)}</td>
                  </tr>
                )}
                <tr className="border-b border-border">
                  <td className="py-3 text-foreground">Interest Rate</td>
                  <td className="text-right py-3 font-medium text-foreground">{currentWeightedRate.toFixed(1)}%</td>
                  <td className="text-right py-3 font-semibold text-primary">{params.interestRate.toFixed(1)}%</td>
                  <td className="text-right py-3 font-medium text-primary">{rateReduction.toFixed(0)}% lower</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 text-foreground">Payoff Time</td>
                  <td className="text-right py-3 font-medium text-foreground">{formatPayoffTime(currentMonths)}</td>
                  <td className="text-right py-3 font-semibold text-primary">{formatPayoffTime(consolidatedMonths)}</td>
                  <td className="text-right py-3 font-medium text-primary">{monthsSaved > 0 ? `-${monthsSaved} mo` : '—'}</td>
                </tr>
                <tr>
                  <td className="py-3 text-foreground">Total Cost</td>
                  <td className="text-right py-3 font-medium text-foreground">{formatCurrency(currentTotalCost)}</td>
                  <td className="text-right py-3 font-semibold text-primary">{formatCurrency(consolidatedTotalCost)}</td>
                  <td className="text-right py-3 font-medium text-primary">{totalSavings > 0 ? `-${formatCurrency(totalSavings)}` : '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA */}
        <div className={`text-center ${mounted ? 'fade-in-up stagger-5' : 'opacity-0'}`}>
          <button
            onClick={() => {
              completeStep(6);
              router.push('/funnel/step-7');
            }}
            className="btn-primary btn-primary-lg text-lg px-10"
          >
            Lock In My Plan
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
          <p className="text-sm text-muted-foreground mt-4">No commitment required</p>
        </div>
      </div>
    </div>
  );
}

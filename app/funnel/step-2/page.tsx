'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/calculations';
import type { DebtEntry } from '@/types';

function createEmptyDebt(type: string = 'credit_card'): DebtEntry {
  return {
    id: crypto.randomUUID(),
    type: type as DebtEntry['type'],
    creditor: '',
    balance: 0,
    interestRate: undefined,
    interestRateUnknown: false,
    monthlyPayment: undefined,
  };
}

const DEBT_TYPE_OPTIONS = [
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'medical', label: 'Medical' },
  { value: 'personal_loan', label: 'Personal Loan' },
  { value: 'auto', label: 'Auto Loan' },
  { value: 'student', label: 'Student Loan' },
  { value: 'other', label: 'Other' },
];

function DebtCardForm({ debt, index, onChange, onRemove, canRemove }: {
  debt: DebtEntry; index: number; onChange: (debt: DebtEntry) => void; onRemove: () => void; canRemove: boolean;
}) {
  return (
    <div className="relative p-6 lg:p-8 rounded-xl bg-white border border-border shadow-sm transition-all duration-300">
      {/* Remove button */}
      {canRemove && (
        <button
          onClick={onRemove}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      {/* Card number */}
      <div className="absolute -top-3 left-6 px-3 py-1 rounded-full bg-primary text-white text-xs font-bold">
        Debt #{index + 1}
      </div>

      <div className="space-y-6 mt-2">
        {/* Debt Type */}
        <div>
          <Label className="text-sm text-muted-foreground mb-3 block">Debt Type</Label>
          <div className="flex flex-wrap gap-2">
            {DEBT_TYPE_OPTIONS.map((opt) => {
              const isSelected = debt.type === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => onChange({ ...debt, type: opt.value as DebtEntry['type'] })}
                  className={`text-sm px-4 py-2 rounded-lg border transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary/10 border-primary text-primary font-medium'
                      : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Creditor */}
        <div>
          <Label htmlFor={`creditor-${index}`} className="text-sm text-muted-foreground">Creditor (optional)</Label>
          <Input
            id={`creditor-${index}`}
            placeholder="e.g., Chase, Discover..."
            value={debt.creditor ?? ''}
            onChange={(e) => onChange({ ...debt, creditor: e.target.value })}
            className="mt-2 h-12 bg-input border-border text-foreground placeholder:text-muted-foreground rounded-xl"
          />
        </div>

        {/* Balance and Payment row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor={`balance-${index}`} className="text-sm text-muted-foreground">Balance *</Label>
            <div className="relative mt-2">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id={`balance-${index}`}
                type="number"
                min={0}
                placeholder="0"
                value={debt.balance || ''}
                onChange={(e) => onChange({ ...debt, balance: parseFloat(e.target.value) || 0 })}
                className="pl-8 h-12 bg-input border-border text-foreground rounded-xl"
              />
            </div>
          </div>
          <div>
            <Label htmlFor={`payment-${index}`} className="text-sm text-muted-foreground">Monthly Payment</Label>
            <div className="relative mt-2">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id={`payment-${index}`}
                type="number"
                min={0}
                placeholder="0"
                value={debt.monthlyPayment ?? ''}
                onChange={(e) => onChange({ ...debt, monthlyPayment: e.target.value ? parseFloat(e.target.value) : undefined })}
                className="pl-8 h-12 bg-input border-border text-foreground rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Interest Rate */}
        <div>
          <Label htmlFor={`rate-${index}`} className="text-sm text-muted-foreground">Interest Rate (APR)</Label>
          {!debt.interestRateUnknown ? (
            <div className="relative mt-2">
              <Input
                id={`rate-${index}`}
                type="number"
                min={0}
                max={40}
                step={0.01}
                placeholder="e.g., 22.99"
                value={debt.interestRate ?? ''}
                onChange={(e) => onChange({ ...debt, interestRate: e.target.value ? parseFloat(e.target.value) : undefined })}
                className="h-12 bg-input border-border text-foreground rounded-xl pr-10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground mt-2 italic">
              We&apos;ll use the national average for this debt type.
            </p>
          )}
          <div className="flex items-center gap-2 mt-3">
            <Checkbox
              id={`unknown-${index}`}
              checked={debt.interestRateUnknown}
              onCheckedChange={(checked) => onChange({ ...debt, interestRateUnknown: !!checked, interestRate: undefined })}
              className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
            />
            <Label htmlFor={`unknown-${index}`} className="text-sm text-muted-foreground cursor-pointer">
              I don&apos;t know my rate
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Step2() {
  const router = useRouter();
  const { state, dispatch, completeStep } = useFunnel();
  const [debts, setDebts] = useState<DebtEntry[]>(
    state.debts.length > 0 ? state.debts : [createEmptyDebt(state.primaryDebtType || 'credit_card')]
  );
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDebtChange = useCallback((index: number, debt: DebtEntry) => {
    setDebts((prev) => prev.map((d, i) => (i === index ? debt : d)));
  }, []);

  const handleRemoveDebt = useCallback((index: number) => {
    setDebts((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleDemoScan = async () => {
    setIsScanning(true);
    for (const step of ['Reading your statement...', 'Extracting balance and rate...', 'Almost done...']) {
      setScanStep(step);
      await new Promise((r) => setTimeout(r, 800));
    }
    setDebts((prev) => [...prev, {
      id: crypto.randomUUID(), type: 'credit_card', creditor: 'Chase Sapphire',
      balance: 8450, interestRate: 24.99, interestRateUnknown: false, monthlyPayment: 253,
    }]);
    setIsScanning(false);
    setScanStep('');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    for (const step of ['Uploading document...', 'Analyzing with AI...', 'Extracting debt information...']) {
      setScanStep(step);
      await new Promise((r) => setTimeout(r, 1000));
    }

    const creditors = ['Bank of America', 'Capital One', 'American Express', 'Citi', 'Wells Fargo'];
    const creditor = creditors[Math.floor(Math.random() * creditors.length)];
    const balance = Math.floor(Math.random() * 15000) + 2000;
    const rate = Math.floor(Math.random() * 10 + 18 * 100) / 100;
    const payment = Math.floor(balance * 0.03);

    setDebts((prev) => [...prev, {
      id: crypto.randomUUID(), type: 'credit_card', creditor,
      balance, interestRate: rate, interestRateUnknown: false, monthlyPayment: payment,
    }]);
    setIsScanning(false);
    setScanStep('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const totalDebt = debts.reduce((sum, d) => sum + d.balance, 0);
  const debtCount = debts.filter((d) => d.balance > 0).length;

  const handleContinue = () => {
    dispatch({ type: 'SET_DEBTS', debts });
    completeStep(2);
    router.push('/funnel/step-3');
  };

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
            Step 2 of 8
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
            Let&apos;s add your debts
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            The more accurate, the better your Debt Snapshot will be.
          </p>
        </div>

        {/* Scanning Options */}
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
          {/* Demo Scanner */}
          <button
            onClick={handleDemoScan}
            disabled={isScanning}
            className="group flex items-center gap-4 p-5 rounded-xl bg-white border border-border hover:border-primary/50 hover:shadow-sm transition-all duration-200 disabled:opacity-60"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="text-left flex-1">
              <div className="flex items-center gap-2">
                <p className="text-base font-semibold text-foreground">Try Demo Scan</p>
                <Badge className="bg-accent/20 text-accent text-xs border-0">Demo</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">See how statement scanning works</p>
            </div>
          </button>

          {/* Real File Upload */}
          <label className="group flex items-center gap-4 p-5 rounded-xl bg-white border border-border hover:border-primary/50 hover:shadow-sm transition-all duration-200 cursor-pointer">
            <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-6 h-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <div className="text-left flex-1">
              <p className="text-base font-semibold text-foreground">Upload Statement</p>
              <p className="text-sm text-muted-foreground mt-0.5">PDF or image file</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isScanning}
            />
          </label>
        </div>

        {/* Scanning Progress */}
        {isScanning && (
          <div className="mb-8 p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium text-primary">{scanStep}</span>
            </div>
          </div>
        )}

        {/* Divider */}
        <div className={`flex items-center gap-4 mb-8 ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
          <div className="flex-1 h-px bg-border" />
          <span className="text-sm text-muted-foreground">or add manually</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Debt Cards */}
        <div className={`space-y-6 mb-8 ${mounted ? 'fade-in-up stagger-3' : 'opacity-0'}`}>
          {debts.map((debt, index) => (
            <DebtCardForm
              key={debt.id}
              debt={debt}
              index={index}
              onChange={(d) => handleDebtChange(index, d)}
              onRemove={() => handleRemoveDebt(index)}
              canRemove={debts.length > 1}
            />
          ))}
        </div>

        {/* Add another debt button */}
        <button
          onClick={() => setDebts((prev) => [...prev, createEmptyDebt()])}
          className={`w-full py-4 rounded-xl border-2 border-dashed border-border text-base font-medium text-muted-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-200 mb-10 ${mounted ? 'fade-in-up stagger-4' : 'opacity-0'}`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add another debt
          </span>
        </button>

        {/* Sticky footer */}
        <div className={`sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-border -mx-6 px-6 pt-5 pb-6 ${mounted ? 'fade-in-up stagger-5' : 'opacity-0'}`}>
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Total debt</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(totalDebt)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Accounts</p>
                <p className="text-2xl font-bold text-primary">{debtCount}</p>
              </div>
            </div>
            <button
              onClick={handleContinue}
              disabled={debtCount === 0}
              className={`w-full btn-primary btn-primary-lg ${debtCount === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Continue to Your Debt Snapshot
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useFunnel } from '@/context/FunnelContext';
import { Badge } from '@/components/ui/badge';
import { MOCK_PROVIDERS } from '@/lib/constants';
import { formatCurrency } from '@/lib/calculations';
import type { Provider } from '@/types';

function calculateMatchScore(provider: Provider, state: { qualification: { creditRange: string; primaryGoal: string }; debtAnalysis: { totalDebt: number } | null }): number {
  let score = 70;
  const credit = state.qualification.creditRange;

  if (provider.id === 'sofi') {
    if (credit === 'excellent' || credit === 'good') score += 20;
    else if (credit === 'fair') score += 10;
  } else if (provider.id === 'lightstream') {
    if (credit === 'excellent') score += 25;
    else if (credit === 'good') score += 15;
  } else if (provider.id === 'upstart') {
    if (credit === 'fair' || credit === 'needs_work') score += 15;
    else score += 10;
  } else if (provider.id === 'besteg') {
    if (credit === 'fair') score += 15;
    else score += 10;
  }

  const total = state.debtAnalysis?.totalDebt ?? 0;
  if (total >= 10000 && total <= 50000) score += 5;

  return Math.min(98, Math.max(60, score + Math.floor(Math.random() * 5)));
}

function getApprovalOdds(credit: string, provider: Provider): 'very_high' | 'high' | 'moderate' | 'low' {
  if (credit === 'excellent') return 'very_high';
  if (credit === 'good') {
    if (provider.id === 'lightstream' || provider.id === 'sofi') return 'very_high';
    return 'high';
  }
  if (credit === 'fair') {
    if (provider.id === 'upstart' || provider.id === 'besteg') return 'high';
    return 'moderate';
  }
  if (provider.id === 'upstart') return 'moderate';
  return 'low';
}

function getMatchReasons(provider: Provider, credit: string, goal: string): string[] {
  const reasons: string[] = [];

  if (provider.features.length > 0) {
    reasons.push(provider.features[0]);
  }

  if (credit === 'excellent' || credit === 'good') {
    reasons.push('Your credit qualifies you for competitive rates');
  } else if (credit === 'fair') {
    reasons.push('Accepts fair credit applicants');
  }

  if (goal === 'lowest_payment') reasons.push('Flexible terms for lower payments');
  else if (goal === 'fastest_payoff') reasons.push('Options for accelerated payoff');
  else if (goal === 'simplicity') reasons.push('Simple single-payment structure');
  else reasons.push('Competitive total cost of borrowing');

  return reasons.slice(0, 3);
}

const ODDS_LABELS: Record<string, { label: string; color: string }> = {
  very_high: { label: 'Very High', color: 'bg-primary/10 text-primary' },
  high: { label: 'High', color: 'bg-primary/5 text-primary' },
  moderate: { label: 'Moderate', color: 'bg-accent/10 text-accent' },
  low: { label: 'Low', color: 'bg-muted text-muted-foreground' },
};

export default function Step8() {
  const router = useRouter();
  const { state, toggleProvider, completeStep, reset } = useFunnel();
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate providers once and keep order fixed
  const providers = useMemo(() => {
    return MOCK_PROVIDERS.map((p) => ({
      ...p,
      matchScore: calculateMatchScore(p, state),
      approvalOdds: getApprovalOdds(state.qualification.creditRange, p),
      matchReasons: getMatchReasons(p, state.qualification.creditRange, state.qualification.primaryGoal),
    })).sort((a, b) => b.matchScore - a.matchScore);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.qualification.creditRange, state.qualification.primaryGoal, state.debtAnalysis?.totalDebt]);

  const handleSubmit = () => {
    completeStep(8);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex-1 px-6 py-8">
        <div className="max-w-lg mx-auto text-center">
          <div className={`${mounted ? 'fade-in-up' : 'opacity-0'}`}>
            <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="font-serif text-3xl lg:text-4xl text-foreground mb-3">
              You&apos;re All Set, {state.contactInfo?.firstName || 'there'}!
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Your selected lenders have been notified. You&apos;ll hear from them within 24 hours via your preferred contact method.
            </p>
          </div>

          <div className={`p-5 rounded-xl bg-white border border-border shadow-sm mb-8 text-left ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">Your Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Total Debt</span>
                <span className="font-medium text-foreground">{formatCurrency(state.debtAnalysis?.totalDebt ?? 0)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Lenders Selected</span>
                <span className="font-medium text-foreground">{state.selectedProviders.length}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Contact Method</span>
                <span className="font-medium text-foreground capitalize">{state.contactPreferences.method}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Best Time</span>
                <span className="font-medium text-foreground capitalize">{state.contactPreferences.bestTime}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-6">
            This is a demo application. No actual lender connections are being made.
          </p>

          <button
            onClick={() => {
              reset();
              router.push('/');
            }}
            className="px-6 py-3 rounded-lg border border-border text-foreground hover:bg-muted/50 transition-colors font-medium"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
            Step 8 of 8
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
            Your Matched Lenders
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Based on your profile, here are your best matches. Select at least one to continue.
          </p>
        </div>

        {/* Provider Cards */}
        <div className={`space-y-4 mb-6 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
          {providers.map((provider, index) => {
            const odds = ODDS_LABELS[provider.approvalOdds];
            const isSelected = state.selectedProviders.includes(provider.id);

            return (
              <div
                key={provider.id}
                className={`p-5 rounded-xl transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-white border-2 border-primary shadow-md'
                    : 'bg-white border border-border hover:border-primary/50 hover:shadow-sm'
                }`}
                onClick={() => toggleProvider(provider.id)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-lg bg-white border border-border flex items-center justify-center p-2 overflow-hidden">
                      <Image
                        src={provider.logo}
                        alt={provider.name}
                        width={48}
                        height={48}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-lg text-foreground">{provider.name}</h3>
                        {index === 0 && (
                          <Badge className="bg-primary/10 text-primary border-0 text-xs">Best Match</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{provider.productType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{provider.matchScore}%</div>
                    <p className="text-xs text-muted-foreground">match</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                    <p className="text-xs text-muted-foreground mb-0.5">Rate Range</p>
                    <p className="text-sm font-medium text-foreground">{provider.rateRange.min}% - {provider.rateRange.max}%</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                    <p className="text-xs text-muted-foreground mb-0.5">Approval Odds</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${odds.color}`}>
                      {odds.label}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                    <p className="text-xs text-muted-foreground mb-0.5">Rating</p>
                    <div className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-sm font-medium text-foreground">{provider.rating}</span>
                      <span className="text-xs text-muted-foreground">({provider.reviewCount.toLocaleString()})</span>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Why you match:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {provider.matchReasons.map((reason, i) => (
                      <span key={i} className="text-xs bg-muted/50 border border-border text-muted-foreground px-2.5 py-1 rounded-full">
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <div className="flex flex-wrap gap-3">
                    {provider.features.map((f, i) => (
                      <span key={i} className="text-xs text-primary flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </span>
                    ))}
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                    }`}
                  >
                    {isSelected && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sticky CTA */}
        <div className={`sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-border pt-4 pb-6 -mx-6 px-6 ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
          <div className="max-w-2xl mx-auto">
            <button
              onClick={handleSubmit}
              disabled={state.selectedProviders.length === 0}
              className={`w-full btn-primary btn-primary-lg ${
                state.selectedProviders.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {state.selectedProviders.length === 0
                ? 'Select at least one lender'
                : `Connect with ${state.selectedProviders.length} Lender${state.selectedProviders.length > 1 ? 's' : ''}`}
              {state.selectedProviders.length > 0 && (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              )}
            </button>
            <p className="text-xs text-muted-foreground text-center mt-3">
              Free, no obligation. Lenders will compete for your business.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

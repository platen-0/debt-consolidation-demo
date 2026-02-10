'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CONSOLIDATION_OPTIONS } from '@/lib/constants';
import { formatCurrency } from '@/lib/calculations';

const OPTION_CTA_TEXT: Record<string, string> = {
  consolidation_loan: 'Continue with Consolidation Loan',
  balance_transfer: 'Explore Balance Transfer Cards',
  debt_management: 'Learn About Debt Management',
  other: 'Explore Other Options',
};

export default function Step4() {
  const router = useRouter();
  const { state, completeStep } = useFunnel();
  const [selectedId, setSelectedId] = useState<string>('consolidation_loan');
  const [expandedId, setExpandedId] = useState<string>('consolidation_loan');
  const [mounted, setMounted] = useState(false);
  const totalDebt = state.debtAnalysis?.totalDebt ?? 0;
  const estimate = state.debtAnalysis?.consolidationEstimate;

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleExpand = (optionId: string) => {
    setExpandedId(expandedId === optionId ? '' : optionId);
  };

  const handleSelect = (optionId: string) => {
    setSelectedId(optionId);
    setExpandedId(optionId);
  };

  const ctaText = OPTION_CTA_TEXT[selectedId] || 'Continue';

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
            Step 4 of 8
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
            Your personalized options
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Based on your {formatCurrency(totalDebt)} in debt, here are paths worth exploring.
          </p>
        </div>

        {/* Options */}
        <div className={`space-y-4 mb-10 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
          {CONSOLIDATION_OPTIONS.map((option, index) => {
            const isRecommended = index === 0;
            const isExpanded = expandedId === option.id;
            const isSelected = selectedId === option.id;

            return (
              <div
                key={option.id}
                className={`rounded-xl overflow-hidden transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-white border-2 border-primary shadow-md'
                    : isRecommended
                    ? 'bg-white border border-primary/30 shadow-sm'
                    : 'bg-white border border-border hover:border-primary/50 hover:shadow-sm'
                }`}
                onClick={() => handleSelect(option.id)}
              >
                <div className="p-5 lg:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {/* Radio button */}
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                            isSelected ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                          }`}
                        >
                          {isSelected && (
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-foreground">{option.title}</h3>
                        {isRecommended && (
                          <Badge className="bg-primary/10 text-primary border-0 text-xs">Best Fit</Badge>
                        )}
                      </div>
                      <p className="text-base text-muted-foreground ml-8">{option.description}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExpand(option.id);
                      }}
                      className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                      <svg
                        className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>

                  {isExpanded && isRecommended && estimate && (
                    <div className="mt-4 ml-8 p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <p className="text-base text-foreground">
                        For your {formatCurrency(totalDebt)}:{' '}
                        <span className="font-semibold text-primary">
                          Est. payment {formatCurrency(estimate.paymentRange.min)}-{formatCurrency(estimate.paymentRange.max)}/mo
                        </span>
                      </p>
                      {estimate.savingsRange.max > 0 && (
                        <p className="text-base text-primary font-medium mt-2">
                          Potential savings: {formatCurrency(estimate.savingsRange.min)}-{formatCurrency(estimate.savingsRange.max)}/mo vs. current
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {isExpanded && (
                  <div className="px-5 lg:px-6 pb-5 lg:pb-6 border-t border-border pt-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 ml-8">
                      <div>
                        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Pros</p>
                        <ul className="space-y-2">
                          {option.pros.map((pro) => (
                            <li key={pro} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <svg className="w-4 h-4 text-primary mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-accent uppercase tracking-wider mb-3">Consider</p>
                        <ul className="space-y-2">
                          {option.cons.map((con) => (
                            <li key={con} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <svg className="w-4 h-4 text-accent mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.999L13.732 4.001c-.77-1.333-2.694-1.333-3.464 0L3.34 16.001C2.57 17.335 3.536 19 5.076 19z" />
                              </svg>
                              {con}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-4 ml-8">Best for: {option.bestFor}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className={`${mounted ? 'fade-in-up stagger-4' : 'opacity-0'}`}>
          <button
            onClick={() => {
              completeStep(4);
              router.push('/funnel/step-5');
            }}
            className="w-full btn-primary btn-primary-lg"
          >
            {ctaText}
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

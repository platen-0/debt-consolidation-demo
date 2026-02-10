'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { Button } from '@/components/ui/button';
import { INCOME_RANGES, CREDIT_RANGES, HOMEOWNER_OPTIONS, GOAL_OPTIONS } from '@/lib/constants';

type SubScreen = 'income' | 'credit' | 'homeowner' | 'goal';

const SCREENS: { key: SubScreen; field: 'income' | 'creditRange' | 'homeownership' | 'primaryGoal'; title: string; subtitle: string; icon: string }[] = [
  { key: 'income', field: 'income', title: 'What is your annual household income?', subtitle: 'This helps us find realistic options for your budget.', icon: '💰' },
  { key: 'credit', field: 'creditRange', title: 'How would you describe your credit?', subtitle: "Don't worry — there's no credit check. This just helps us estimate rates.", icon: '📊' },
  { key: 'homeowner', field: 'homeownership', title: 'Do you own or rent your home?', subtitle: 'Homeowners may have additional consolidation options.', icon: '🏠' },
  { key: 'goal', field: 'primaryGoal', title: 'What matters most to you?', subtitle: "We'll prioritize options based on your top goal.", icon: '🎯' },
];

function getOptions(key: SubScreen) {
  switch (key) {
    case 'income': return INCOME_RANGES;
    case 'credit': return CREDIT_RANGES;
    case 'homeowner': return HOMEOWNER_OPTIONS;
    case 'goal': return GOAL_OPTIONS;
  }
}

export default function Step5() {
  const router = useRouter();
  const { state, setQualification, completeStep } = useFunnel();
  const [screenIndex, setScreenIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const screen = SCREENS[screenIndex];
  const options = getOptions(screen.key);
  const selectedValue = state.qualification[screen.field];

  const handleSelect = (value: string) => {
    setQualification(screen.field, value);
    setTransitioning(true);

    if (screenIndex < SCREENS.length - 1) {
      setTimeout(() => {
        setScreenIndex((prev) => prev + 1);
        setTransitioning(false);
      }, 400);
    } else {
      completeStep(5);
      setTimeout(() => router.push('/funnel/step-6'), 400);
    }
  };

  const handleBack = () => {
    setTransitioning(true);
    setTimeout(() => {
      setScreenIndex((prev) => prev - 1);
      setTransitioning(false);
    }, 200);
  };

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-xl mx-auto">
        {/* Progress Dots */}
        <div className={`flex items-center justify-center gap-2 mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          {SCREENS.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i < screenIndex
                  ? 'w-6 bg-primary/60'
                  : i === screenIndex
                  ? 'w-10 bg-primary'
                  : 'w-2 bg-muted'
              }`}
            />
          ))}
        </div>

        {/* Question Card */}
        <div
          className={`transition-all duration-300 ${
            transitioning ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
          } ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}
          key={screen.key}
        >
          {/* Icon */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 mb-5">
              <span className="text-3xl">{screen.icon}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-foreground mb-3">
              {screen.title}
            </h1>
            <p className="text-base text-muted-foreground max-w-md mx-auto">
              {screen.subtitle}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {options.map((opt, index) => (
              <button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`w-full p-4 rounded-xl text-left transition-all duration-200 flex items-center justify-between group ${
                  selectedValue === opt.value
                    ? 'bg-white border-2 border-primary shadow-md'
                    : 'bg-white border border-border hover:border-primary/50 hover:shadow-sm'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span className={`text-base font-medium ${
                  selectedValue === opt.value ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
                }`}>
                  {opt.label}
                </span>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    selectedValue === opt.value
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground/30 group-hover:border-primary/50'
                  }`}
                >
                  {selectedValue === opt.value && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Back Button */}
        {screenIndex > 0 && (
          <div className={`mt-8 ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
            <Button
              variant="ghost"
              onClick={handleBack}
              className="text-muted-foreground hover:text-foreground hover:bg-muted/50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </Button>
          </div>
        )}

        {/* Bottom Info */}
        <div className={`mt-10 text-center ${mounted ? 'fade-in-up stagger-3' : 'opacity-0'}`}>
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            No credit check required
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { useState, useEffect } from 'react';

const DEBT_OPTIONS = [
  {
    id: 'credit_card',
    label: 'Credit Cards',
    description: 'Store cards, bank cards, etc.',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    id: 'medical',
    label: 'Medical Bills',
    description: 'Hospital, doctor, pharmacy',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'personal_loan',
    label: 'Personal Loans',
    description: 'Bank loans, online lenders',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'auto_loan',
    label: 'Auto Loan',
    description: 'Car payments, vehicle loans',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
      </svg>
    ),
  },
  {
    id: 'student_loan',
    label: 'Student Loans',
    description: 'Federal, private, or PLUS',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
      </svg>
    ),
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Collections, taxes, etc.',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function Step1() {
  const router = useRouter();
  const { setDebtType, completeStep } = useFunnel();
  const [selected, setSelected] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggle = (typeId: string) => {
    setSelected((prev) =>
      prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]
    );
  };

  const handleContinue = () => {
    if (selected.length === 0) return;
    const debtType = selected.length === 1 ? selected[0] : 'multiple';
    setDebtType(debtType);
    completeStep(1);
    router.push('/funnel/step-2');
  };

  return (
    <div className="flex-1 flex items-center justify-center px-6 py-10 lg:py-16">
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className={`text-center mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
            Step 1 of 8
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
            What&apos;s weighing on you?
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Select all that apply. We&apos;ll personalize your analysis.
          </p>
        </div>

        {/* Options grid */}
        <div className={`grid grid-cols-2 lg:grid-cols-3 gap-4 mb-10 ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
          {DEBT_OPTIONS.map((type, index) => {
            const isSelected = selected.includes(type.id);

            return (
              <button
                key={type.id}
                onClick={() => handleToggle(type.id)}
                className={`group relative flex flex-col items-center gap-3 p-5 lg:p-6 rounded-xl border-2 transition-all duration-200 ${
                  mounted ? `scale-in stagger-${index + 1}` : 'opacity-0'
                } ${
                  isSelected
                    ? 'bg-primary/5 border-primary shadow-md'
                    : 'bg-white border-border hover:border-primary/50 hover:shadow-sm'
                }`}
              >
                {/* Icon */}
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                  }`}
                >
                  {type.icon}
                </div>

                {/* Label */}
                <div className="text-center">
                  <span className="text-sm lg:text-base font-semibold text-foreground block">
                    {type.label}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {type.description}
                  </p>
                </div>

                {/* Selected indicator */}
                {isSelected && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* CTA */}
        <div className={`flex flex-col items-center gap-3 ${mounted ? 'fade-in-up stagger-5' : 'opacity-0'}`}>
          <button
            onClick={handleContinue}
            disabled={selected.length === 0}
            className={`btn-primary btn-primary-lg transition-all duration-200 ${
              selected.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Continue
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>

          {selected.length > 0 && (
            <p className="text-sm text-muted-foreground">
              <span className="text-primary font-semibold">{selected.length}</span>
              {' '}type{selected.length !== 1 ? 's' : ''} selected
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

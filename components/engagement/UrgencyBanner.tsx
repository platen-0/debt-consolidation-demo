'use client';

import { getTodayFormatted } from '@/lib/engagement';

interface UrgencyBannerProps {
  currentStep: number;
}

export function UrgencyBanner({ currentStep }: UrgencyBannerProps) {
  if (currentStep < 5) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-100 px-4 py-2 text-center">
      <p className="text-xs text-amber-700">
        Rates as of {getTodayFormatted()} — Rates change frequently based on market conditions
      </p>
    </div>
  );
}

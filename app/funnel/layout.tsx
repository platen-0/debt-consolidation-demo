'use client';

import { useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { ProgressBar } from '@/components/funnel/ProgressBar';
import { ExitIntentModal } from '@/components/engagement/ExitIntentModal';
import { UrgencyBanner } from '@/components/engagement/UrgencyBanner';
import { ChatAssistant } from '@/components/engagement/ChatAssistant';
import { useExitIntent } from '@/hooks/useExitIntent';
import { useFunnel } from '@/context/FunnelContext';

function getStepFromPath(pathname: string): number {
  const match = pathname.match(/step-(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

export default function FunnelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentStep = getStepFromPath(pathname);
  const { state, setExitIntentShown, setEmailCaptured } = useFunnel();
  const [showExitModal, setShowExitModal] = useState(false);

  const handleExitIntent = useCallback(() => {
    if (!state.exitIntentShown && currentStep >= 2) {
      setShowExitModal(true);
      setExitIntentShown();
    }
  }, [state.exitIntentShown, currentStep, setExitIntentShown]);

  useExitIntent(handleExitIntent, !state.exitIntentShown && currentStep >= 2);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Subtle background pattern */}
      <div className="fixed inset-0 bg-subtle-pattern pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <ProgressBar currentStep={currentStep} />
        <UrgencyBanner currentStep={currentStep} />
        <main className="flex-1 flex flex-col">{children}</main>
        <ChatAssistant />
        <ExitIntentModal
          open={showExitModal}
          onClose={() => setShowExitModal(false)}
          currentStep={currentStep}
          onSaveProgress={(email) => {
            setEmailCaptured(email);
            setShowExitModal(false);
          }}
          onContinue={() => setShowExitModal(false)}
        />
      </div>
    </div>
  );
}

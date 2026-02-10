'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ExitIntentModalProps {
  open: boolean;
  onClose: () => void;
  currentStep: number;
  onSaveProgress: (email: string) => void;
  onContinue: () => void;
}

export function ExitIntentModal({
  open,
  onClose,
  currentStep,
  onSaveProgress,
  onContinue,
}: ExitIntentModalProps) {
  const [email, setEmail] = useState('');

  if (currentStep <= 1) return null;

  // Early steps: save progress with email
  if (currentStep <= 3) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">
              Your progress isn&apos;t saved yet
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500 mb-4">
            Enter your email to save your Debt Snapshot and continue later.
          </p>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button
              onClick={() => {
                if (email) onSaveProgress(email);
              }}
              className="bg-emerald-500 hover:bg-emerald-400 text-white"
            >
              Save Progress
            </Button>
          </div>
          <button
            onClick={onClose}
            className="text-sm text-gray-400 hover:text-gray-600 mt-2 block mx-auto"
          >
            No thanks, I&apos;ll start over
          </button>
        </DialogContent>
      </Dialog>
    );
  }

  // Mid funnel: encouragement
  if (currentStep <= 6) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">You&apos;re almost there!</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500 mb-4">
            You&apos;ve already done the hard part. Your personalized options are
            being calculated.
          </p>
          <Button
            onClick={onContinue}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white"
          >
            Continue
          </Button>
          <button
            onClick={() => {
              onClose();
            }}
            className="text-sm text-gray-400 hover:text-gray-600 mt-1 block mx-auto"
          >
            Save and exit
          </button>
        </DialogContent>
      </Dialog>
    );
  }

  // Late funnel: matches ready
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Your 4 matched options are ready
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-500 mb-4">
          Just one more step to see your matches.
        </p>
        <Button
          onClick={onContinue}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white"
        >
          See My Matches
        </Button>
        <button
          onClick={onClose}
          className="text-sm text-gray-400 hover:text-gray-600 mt-1 block mx-auto"
        >
          No thanks, I&apos;ll explore on my own
        </button>
      </DialogContent>
    </Dialog>
  );
}

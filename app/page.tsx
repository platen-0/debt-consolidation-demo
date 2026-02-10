'use client';

import { useRouter } from 'next/navigation';
import { HeroSection } from '@/components/landing/HeroSection';
import { SocialProofBar } from '@/components/landing/SocialProofBar';
import { TestimonialCarousel } from '@/components/landing/TestimonialCarousel';
import { TrustBadges } from '@/components/landing/TrustBadges';
import { getTodayFormatted } from '@/lib/engagement';

export default function LandingPage() {
  const router = useRouter();

  const handleCtaClick = () => {
    router.push('/funnel/step-1');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">DC</span>
            </div>
            <span className="font-semibold text-lg text-foreground">DebtClear</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
              <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-xs font-medium">Bank-level Security</span>
            </div>
            <div className="h-4 w-px bg-border hidden sm:block" />
            <span className="text-xs text-muted-foreground hidden md:inline">
              Rates as of {getTodayFormatted()}
            </span>
          </div>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div className="h-16" />

      <HeroSection onCtaClick={handleCtaClick} />
      <SocialProofBar />
      <TrustBadges />
      <TestimonialCarousel />

      {/* Final CTA Section */}
      <section className="relative py-20 lg:py-28 bg-navy overflow-hidden">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(22, 101, 52, 0.3) 0%, transparent 50%),
                              radial-gradient(circle at 80% 50%, rgba(180, 148, 62, 0.2) 0%, transparent 50%)`,
          }}
        />

        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white mb-5 leading-tight">
            Ready to see what your debt is{' '}
            <span className="text-[#22c55e]">really</span> costing you?
          </h2>
          <p className="text-lg text-white/70 mb-10 max-w-xl mx-auto">
            Join over 500,000 people who&apos;ve taken control of their finances
          </p>

          <button
            onClick={handleCtaClick}
            className="inline-flex items-center gap-3 px-8 py-4 bg-white text-secondary font-semibold text-lg rounded-lg hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            Get My Free Analysis
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8 text-sm text-white/60">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#22c55e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              No credit check
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#22c55e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              100% free
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#22c55e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Takes 3 minutes
            </span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#f8f6f3] border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-bold text-xs">DC</span>
              </div>
              <span className="text-sm text-muted-foreground">DebtClear Demo</span>
            </div>
            <p className="text-xs text-muted-foreground text-center md:text-right max-w-md">
              This is a demo lead generation funnel. No actual financial advice is provided.
            </p>
          </div>
          <div className="divider my-6" />
          <p className="text-xs text-muted-foreground text-center">
            &copy; {new Date().getFullYear()} DebtClear Demo. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

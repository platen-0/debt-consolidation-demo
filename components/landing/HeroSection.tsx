'use client';

import { useEffect, useState } from 'react';
import { generateTickerMessage, getTodayCount } from '@/lib/engagement';

interface HeroSectionProps {
  onCtaClick: () => void;
}

export function HeroSection({ onCtaClick }: HeroSectionProps) {
  const [tickerMessage, setTickerMessage] = useState('');
  const [todayCount, setTodayCount] = useState('');
  const [fadeIn, setFadeIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTickerMessage(generateTickerMessage());
    setTodayCount(getTodayCount());
    setFadeIn(true);
    setMounted(true);

    const interval = setInterval(() => {
      setFadeIn(false);
      setTimeout(() => {
        setTickerMessage(generateTickerMessage());
        setFadeIn(true);
      }, 300);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative overflow-hidden bg-subtle-pattern">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/50" />

      <div className="relative w-full max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto text-center">
          {/* Trust badges row */}
          <div className={`flex flex-wrap items-center justify-center gap-3 mb-8 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
            <div className="trust-badge">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              256-bit SSL Encrypted
            </div>
            <div className="trust-badge-navy">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              No Credit Check
            </div>
            <div className="trust-badge-gold">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Takes 3 Minutes
            </div>
          </div>

          {/* Main headline */}
          <h1 className={`font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.1] mb-6 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
            <span className="text-foreground">See what&apos;s </span>
            <span className="text-primary">really</span>
            <br className="hidden sm:block" />
            <span className="text-foreground"> costing you</span>
          </h1>

          {/* Subheadline */}
          <p className={`text-xl sm:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
            Americans with credit card debt pay <span className="text-foreground font-semibold">$1,380/year</span> in interest alone.
            <br className="hidden sm:block" />
            Join 500,000+ people who have taken <span className="text-foreground font-semibold">financial control</span> with us.
          </p>

          {/* CTA area */}
          <div className={`flex flex-col items-center gap-4 ${mounted ? 'fade-in-up stagger-3' : 'opacity-0'}`}>
            <button
              onClick={onCtaClick}
              className="btn-primary btn-primary-lg group"
            >
              <span>Find My Savings</span>
              <svg
                className="w-5 h-5 transition-transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <p className="text-sm text-muted-foreground">
              Free analysis &bull; No obligation &bull; Instant results
            </p>
          </div>

          {/* Social proof ticker */}
          <div className={`mt-12 ${mounted ? 'fade-in-up stagger-4' : 'opacity-0'}`}>
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-white border border-border shadow-sm">
              {/* Live indicator */}
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16a34a] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#16a34a]" />
                </span>
                <span className="text-sm font-medium text-[#16a34a]">Live</span>
              </div>

              <div className="w-px h-5 bg-border" />

              {/* Ticker message */}
              <p className={`text-sm text-muted-foreground transition-opacity duration-300 ${fadeIn ? 'opacity-100' : 'opacity-0'}`}>
                {tickerMessage}
              </p>
            </div>

            {todayCount && (
              <p className="mt-4 text-sm text-muted-foreground">
                <span className="text-primary font-semibold">{todayCount}</span> people analyzed their debt today
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

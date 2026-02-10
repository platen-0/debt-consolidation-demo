'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const STATS = [
  {
    value: '500K+',
    label: 'Users Trust Us',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    value: '$2.1B',
    label: 'Debt Analyzed',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    value: '$340',
    label: 'Avg. Monthly Savings',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

// Partner brands with actual logo files
// isSquare flag for logos that need to be scaled up (square icons vs wide wordmarks)
const PARTNERS = [
  { name: 'SoFi', logo: '/logos/Sofi.png', isSquare: false },
  { name: 'LendingClub', logo: '/logos/LendingClub.svg', isSquare: false },
  { name: 'Marcus', logo: '/logos/marcus.webp', isSquare: false },
  { name: 'Discover', logo: '/logos/Discover.png', isSquare: false },
  { name: 'Prosper', logo: '/logos/Prosper.png', isSquare: false },
  { name: 'Upstart', logo: '/logos/Upstart.png', isSquare: true },
  { name: 'Best Egg', logo: '/logos/Best egg.png', isSquare: false },
  { name: 'Avant', logo: '/logos/avant.png', isSquare: false },
  { name: 'LightStream', logo: '/logos/LightStream.png', isSquare: false },
  { name: 'Payoff', logo: '/logos/payoff.jpg', isSquare: false },
];

export function SocialProofBar() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative py-16 lg:py-20 bg-white border-y border-border">
      <div className="relative max-w-5xl mx-auto px-6">
        {/* Rating row - FIRST and prominent */}
        <div className={`flex flex-col items-center justify-center mb-12 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-8 h-8 lg:w-10 lg:h-10 ${star <= 4 ? 'text-amber-400' : 'text-amber-400/40'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl lg:text-4xl font-bold text-foreground">4.8</span>
              <span className="text-muted-foreground text-lg">/5</span>
            </div>
          </div>
          <span className="text-base text-muted-foreground">
            Based on 12,847 reviews
          </span>
        </div>

        {/* Divider */}
        <div className="divider mb-12" />

        {/* Stats row - centered and larger */}
        <div className={`flex flex-col sm:flex-row items-center justify-center gap-10 lg:gap-20 mb-14 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
          {STATS.map((stat, index) => (
            <div
              key={stat.label}
              className={`flex items-center gap-5 ${mounted ? `fade-in-up stagger-${index + 1}` : 'opacity-0'}`}
            >
              <div className="icon-container-navy w-14 h-14 flex-shrink-0">
                {stat.icon}
              </div>
              <div>
                <div className="text-3xl lg:text-4xl font-serif text-foreground">
                  {stat.value}
                </div>
                <div className="text-base text-muted-foreground">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="divider mb-12" />

        {/* Partners rolling ticker */}
        <div className={`${mounted ? 'fade-in-up stagger-4' : 'opacity-0'}`}>
          <h3 className="text-lg lg:text-xl font-semibold text-foreground text-center mb-6">Trusted by Leading Brands</h3>
          <div className="relative overflow-hidden">
            {/* Gradient masks */}
            <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

            {/* Rolling ticker */}
            <div className="flex animate-scroll">
              {/* First set */}
              {PARTNERS.map((partner, idx) => (
                <div
                  key={`first-${idx}`}
                  className="flex items-center justify-center px-8 py-4 mx-4 shrink-0"
                >
                  <div className={`flex items-center justify-center ${partner.isSquare ? 'w-[140px] h-[140px]' : 'w-[160px] h-[70px]'}`}>
                    <Image
                      src={partner.logo}
                      alt={partner.name}
                      width={partner.isSquare ? 140 : 160}
                      height={partner.isSquare ? 140 : 70}
                      className="max-w-full max-h-full object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                    />
                  </div>
                </div>
              ))}
              {/* Second set for seamless loop */}
              {PARTNERS.map((partner, idx) => (
                <div
                  key={`second-${idx}`}
                  className="flex items-center justify-center px-8 py-4 mx-4 shrink-0"
                >
                  <div className={`flex items-center justify-center ${partner.isSquare ? 'w-[140px] h-[140px]' : 'w-[160px] h-[70px]'}`}>
                    <Image
                      src={partner.logo}
                      alt={partner.name}
                      width={partner.isSquare ? 140 : 160}
                      height={partner.isSquare ? 140 : 70}
                      className="max-w-full max-h-full object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

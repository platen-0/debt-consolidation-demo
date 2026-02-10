'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFunnel } from '@/context/FunnelContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { ContactInfo } from '@/types';

const CONTACT_METHODS = [
  { value: 'call' as const, label: 'Phone Call', icon: '📞' },
  { value: 'text' as const, label: 'Text Message', icon: '📱' },
  { value: 'email' as const, label: 'Email', icon: '✉️' },
];

const BEST_TIMES = [
  { value: 'morning' as const, label: 'Morning (9am-12pm)' },
  { value: 'afternoon' as const, label: 'Afternoon (12pm-5pm)' },
  { value: 'evening' as const, label: 'Evening (5pm-8pm)' },
  { value: 'anytime' as const, label: 'Anytime' },
];

const DEMO_DATA: ContactInfo = {
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@example.com',
  phone: '(555) 123-4567',
};

export default function Step7() {
  const router = useRouter();
  const { state, setContactInfo, setContactPreferences, completeStep } = useFunnel();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<ContactInfo>({
    firstName: state.contactInfo?.firstName ?? '',
    lastName: state.contactInfo?.lastName ?? '',
    email: state.capturedEmail || state.contactInfo?.email || '',
    phone: state.contactInfo?.phone ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInfo, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ContactInfo, string>> = {};
    if (!form.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!form.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}$/.test(form.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSubmitting(true);
    setContactInfo(form);
    completeStep(7);
    setTimeout(() => router.push('/funnel/step-8'), 800);
  };

  const handleFillDemo = () => {
    setForm(DEMO_DATA);
    setErrors({});
  };

  const updateField = (field: keyof ContactInfo, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div className="flex-1 px-6 py-8 lg:py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className={`text-center mb-10 ${mounted ? 'fade-in-up' : 'opacity-0'}`}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-sm font-medium text-primary mb-4">
            Step 7 of 8
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground mb-3">
            You&apos;re almost there!
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Your personalized lender matches are ready. Where should we send them?
          </p>
        </div>

        {/* Contact Form */}
        <div className={`p-5 lg:p-6 rounded-xl bg-white border border-border shadow-sm mb-5 ${mounted ? 'fade-in-up stagger-1' : 'opacity-0'}`}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-foreground">Contact Information</h3>
            <button
              onClick={handleFillDemo}
              className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              <Badge className="bg-accent/20 text-accent border-0 text-xs">Demo</Badge>
              Fill with sample data
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName" className="text-sm text-muted-foreground">First Name</Label>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  placeholder="John"
                  className={`mt-1.5 h-11 bg-white border-border text-foreground placeholder:text-muted-foreground rounded-lg ${errors.firstName ? 'border-red-500' : ''}`}
                />
                {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
              </div>
              <div>
                <Label htmlFor="lastName" className="text-sm text-muted-foreground">Last Name</Label>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  placeholder="Smith"
                  className={`mt-1.5 h-11 bg-white border-border text-foreground placeholder:text-muted-foreground rounded-lg ${errors.lastName ? 'border-red-500' : ''}`}
                />
                {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
              </div>
            </div>
            <div>
              <Label htmlFor="email" className="text-sm text-muted-foreground">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="john@example.com"
                className={`mt-1.5 h-11 bg-white border-border text-foreground placeholder:text-muted-foreground rounded-lg ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
            <div>
              <Label htmlFor="phone" className="text-sm text-muted-foreground">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="(555) 123-4567"
                className={`mt-1.5 h-11 bg-white border-border text-foreground placeholder:text-muted-foreground rounded-lg ${errors.phone ? 'border-red-500' : ''}`}
              />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
          </div>
        </div>

        {/* Contact Method */}
        <div className={`p-5 lg:p-6 rounded-xl bg-white border border-border shadow-sm mb-5 ${mounted ? 'fade-in-up stagger-2' : 'opacity-0'}`}>
          <h3 className="text-base font-semibold text-foreground mb-4">Preferred contact method</h3>
          <div className="flex gap-3">
            {CONTACT_METHODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setContactPreferences({ method: m.value })}
                className={`flex-1 py-4 px-3 rounded-lg text-sm font-medium transition-all duration-200 flex flex-col items-center gap-2 ${
                  state.contactPreferences.method === m.value
                    ? 'bg-primary/5 border-2 border-primary'
                    : 'bg-white border border-border hover:border-primary/50'
                }`}
              >
                <span className="text-2xl">{m.icon}</span>
                <span className={state.contactPreferences.method === m.value ? 'text-primary font-medium' : 'text-muted-foreground'}>
                  {m.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Best Time */}
        <div className={`p-5 lg:p-6 rounded-xl bg-white border border-border shadow-sm mb-5 ${mounted ? 'fade-in-up stagger-3' : 'opacity-0'}`}>
          <h3 className="text-base font-semibold text-foreground mb-4">Best time to reach you</h3>
          <div className="grid grid-cols-2 gap-3">
            {BEST_TIMES.map((t) => (
              <button
                key={t.value}
                onClick={() => setContactPreferences({ bestTime: t.value })}
                className={`py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                  state.contactPreferences.bestTime === t.value
                    ? 'bg-primary/5 border-2 border-primary text-primary'
                    : 'bg-white border border-border text-muted-foreground hover:border-primary/50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Consent */}
        <div className={`mb-6 ${mounted ? 'fade-in-up stagger-4' : 'opacity-0'}`}>
          <label className="flex items-start gap-3 cursor-pointer p-4 rounded-lg bg-muted/30 border border-border">
            <input
              type="checkbox"
              checked={state.contactPreferences.consentToContact}
              onChange={(e) => setContactPreferences({ consentToContact: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded border-border bg-white accent-primary"
            />
            <span className="text-sm text-muted-foreground leading-relaxed">
              By checking this box, I agree to be contacted by phone, email, or text message regarding debt
              consolidation options. I understand this is a demo and no actual services will be provided.
              Message and data rates may apply.
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <div className={`${mounted ? 'fade-in-up stagger-5' : 'opacity-0'}`}>
          <button
            onClick={handleSubmit}
            disabled={submitting || !state.contactPreferences.consentToContact}
            className={`w-full btn-primary btn-primary-lg ${
              submitting || !state.contactPreferences.consentToContact ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {submitting ? (
              <span className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Finding your matches...
              </span>
            ) : (
              <>
                Get My Personalized Matches
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 mt-5 text-sm text-muted-foreground">
            <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>Your information is encrypted and secure</span>
          </div>
        </div>
      </div>
    </div>
  );
}

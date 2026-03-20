'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SubscribePage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubscribe() {
    setLoading(true);
    const res = await fetch('/api/stripe/create-checkout', { method: 'POST' });
    const { url, error } = await res.json();

    if (error) {
      alert(error);
      setLoading(false);
      return;
    }

    if (url) window.location.href = url;
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.08) 0%, #0A0A0A 60%)' }}
    >
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 border border-[rgba(201,168,76,0.45)] mb-6">
          <span className="text-2xl font-cinzel text-[#C9A84C] font-bold">G</span>
        </div>
        <h1 className="font-cinzel text-2xl font-bold tracking-[0.3em] uppercase text-[#F8F6F0] mb-2">
          Golden Age Society
        </h1>
        <p className="font-cormorant text-[#C8C4B8] italic text-xl">Η ΓΝΩΣΗ ΕΙΝΑΙ ΔΥΝΑΜΗ</p>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-8 text-center">
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-2">
            Premium Membership
          </h2>
          <p className="font-cinzel text-4xl font-bold text-[#F8F6F0] mb-1">
            $49<span className="text-lg text-[#C8C4B8]">/mo</span>
          </p>
          <p className="text-sm text-[#C8C4B8] mb-8">
            Unlimited access to all schools, courses, and live sessions
          </p>

          <div className="space-y-3 text-left mb-8">
            {[
              'Access to all published schools',
              'Unlimited course enrollment',
              'Discord-style live chat',
              'Live sessions & livestreams',
              'Book 1:1 sessions with teachers',
            ].map(feature => (
              <div key={feature} className="flex items-center gap-3 text-sm">
                <span className="text-[#6DBF8A]">✓</span>
                <span className="text-[#C8C4B8]">{feature}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full bg-[#C9A84C] text-[#0A0A0A] font-cinzel font-semibold text-sm tracking-wider uppercase py-4 transition-all hover:bg-[#E8C96A] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading...' : 'Start Membership'}
          </button>

          <p className="text-xs text-[#7A6230] mt-4">
            Cancel anytime • Secure payment via Stripe
          </p>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => router.push('/student')}
            className="text-xs text-[#7A6230] hover:text-[#C9A84C] transition-colors"
          >
            Already a member? Go to dashboard →
          </button>
        </div>
      </div>
    </div>
  );
}

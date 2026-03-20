'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    });

    if (resetError) {
      setError(resetError.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.08) 0%, #0A0A0A 60%)' }}
    >
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 border border-[rgba(201,168,76,0.45)] mb-5">
          <span className="text-xl font-cinzel text-[#C9A84C] font-bold">G</span>
        </div>
        <h1 className="font-cinzel text-xl font-bold tracking-[0.3em] uppercase text-[#F8F6F0] mb-1">
          Golden Age Society
        </h1>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-8">
          {sent ? (
            <div className="text-center">
              <div className="text-4xl mb-4">✉️</div>
              <h2 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-4">
                Check Your Email
              </h2>
              <p className="text-[#C8C4B8] text-sm mb-6">
                We&apos;ve sent a password reset link to <strong className="text-[#F8F6F0]">{email}</strong>
              </p>
              <Link href="/login">
                <Button variant="outline" className="w-full">Back to Sign In</Button>
              </Link>
            </div>
          ) : (
            <>
              <h2 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-1">
                Reset Password
              </h2>
              <p className="text-[#C8C4B8] text-sm mb-8">
                Enter your email and we&apos;ll send you a reset link
              </p>

              {error && (
                <div className="bg-[rgba(223,107,107,0.1)] border border-[rgba(223,107,107,0.3)] text-[#DF6B6B] px-4 py-3 text-sm mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={handleReset} className="space-y-5">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  className="w-full"
                >
                  Send Reset Link
                </Button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  href="/login"
                  className="text-xs text-[#C8C4B8] hover:text-[#C9A84C] transition-colors"
                >
                  ← Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Get user role for redirect
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      const role = profile?.role;
      if (role === 'admin') router.push('/admin');
      else if (role === 'teacher') router.push('/teacher');
      else router.push('/student');
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{
        background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.08) 0%, #0A0A0A 60%)',
      }}
    >
      {/* Logo / Brand */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 border border-[rgba(201,168,76,0.45)] mb-6">
          <span className="text-2xl font-cinzel text-[#C9A84C] font-bold">G</span>
        </div>
        <h1 className="font-cinzel text-2xl font-bold tracking-[0.3em] uppercase text-[#F8F6F0] mb-2">
          Golden Age Society
        </h1>
        <p className="font-cormorant text-[#C8C4B8] italic text-lg">
          Η ΓΝΩΣΗ ΕΙΝΑΙ ΔΥΝΑΜΗ
        </p>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md">
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-8">
          <h2 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-1">
            Member Access
          </h2>
          <p className="text-[#C8C4B8] text-sm mb-8">
            Sign in to continue your journey
          </p>

          {error && (
            <div className="bg-[rgba(223,107,107,0.1)] border border-[rgba(223,107,107,0.3)] text-[#DF6B6B] px-4 py-3 text-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <div>
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <div className="mt-2 text-right">
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#C8C4B8] hover:text-[#C9A84C] transition-colors font-inter"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-[rgba(201,168,76,0.18)] text-center">
            <p className="text-[#C8C4B8] text-sm">
              Not a member?{' '}
              <Link
                href="/signup"
                className="text-[#C9A84C] hover:text-[#E8C96A] transition-colors font-cinzel text-xs tracking-wider uppercase"
              >
                Apply for Access
              </Link>
            </p>
          </div>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 bg-[rgba(201,168,76,0.05)] border border-[rgba(201,168,76,0.12)] p-4 text-xs text-[#C8C4B8]">
          <p className="font-cinzel text-[#C9A84C] mb-2 tracking-wider">DEMO CREDENTIALS</p>
          <div className="space-y-1 font-mono">
            <p>admin@goldenagesociety.com / admin123</p>
            <p>remi@goldenagesociety.com / teacher123</p>
            <p>marcus@goldenagesociety.com / student123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

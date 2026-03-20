'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Role = 'student' | 'teacher';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4"
        style={{ background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.08) 0%, #0A0A0A 60%)' }}
      >
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 border border-[rgba(201,168,76,0.45)] mb-6">
            <span className="text-2xl font-cinzel text-[#C9A84C] font-bold">✓</span>
          </div>
          <h2 className="font-cinzel text-xl tracking-widest uppercase text-[#F8F6F0] mb-4">
            Welcome to the Society
          </h2>
          <p className="text-[#C8C4B8] text-sm mb-8">
            Check your email to confirm your account, then sign in to begin your journey.
          </p>
          <Link href="/login">
            <Button variant="primary" className="w-full">Back to Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.08) 0%, #0A0A0A 60%)' }}
    >
      {/* Brand */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 border border-[rgba(201,168,76,0.45)] mb-5">
          <span className="text-xl font-cinzel text-[#C9A84C] font-bold">G</span>
        </div>
        <h1 className="font-cinzel text-xl font-bold tracking-[0.3em] uppercase text-[#F8F6F0] mb-1">
          Golden Age Society
        </h1>
        <p className="font-cormorant text-[#C8C4B8] italic">Η ΓΝΩΣΗ ΕΙΝΑΙ ΔΥΝΑΜΗ</p>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-8">
          <h2 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-1">
            Request Access
          </h2>
          <p className="text-[#C8C4B8] text-sm mb-8">Join the society and unlock knowledge</p>

          {error && (
            <div className="bg-[rgba(223,107,107,0.1)] border border-[rgba(223,107,107,0.3)] text-[#DF6B6B] px-4 py-3 text-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-5">
            <Input
              label="Full Name"
              type="text"
              placeholder="Your full name"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Create a password (min 6 chars)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={6}
              required
            />

            {/* Role Selector */}
            <div>
              <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-3">
                I am joining as
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['student', 'teacher'] as Role[]).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`px-4 py-3 border text-sm font-cinzel tracking-wider uppercase transition-all ${
                      role === r
                        ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.1)] text-[#C9A84C]'
                        : 'border-[rgba(201,168,76,0.18)] text-[#C8C4B8] hover:border-[rgba(201,168,76,0.35)]'
                    }`}
                  >
                    {r === 'student' ? '🎓 Student' : '📚 Teacher'}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full"
            >
              Create Account
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-[rgba(201,168,76,0.18)] text-center">
            <p className="text-[#C8C4B8] text-sm">
              Already a member?{' '}
              <Link
                href="/login"
                className="text-[#C9A84C] hover:text-[#E8C96A] transition-colors font-cinzel text-xs tracking-wider uppercase"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

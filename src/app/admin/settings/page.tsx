'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'Golden Age Society',
    tagline: 'Η ΓΝΩΣΗ ΕΙΝΑΙ ΔΥΝΑΜΗ',
    subscriptionPrice: '49',
    currency: 'USD',
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    // In production, save to DB or env
    await new Promise(r => setTimeout(r, 800));
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Settings
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Platform */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-5">
            Platform Identity
          </h2>
          <div className="space-y-4">
            <Input
              label="Platform Name"
              value={settings.platformName}
              onChange={e => setSettings(p => ({ ...p, platformName: e.target.value }))}
            />
            <Input
              label="Tagline"
              value={settings.tagline}
              onChange={e => setSettings(p => ({ ...p, tagline: e.target.value }))}
            />
          </div>
        </div>

        {/* Subscription */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-5">
            Subscription Pricing
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Monthly Price (USD)"
              type="number"
              value={settings.subscriptionPrice}
              onChange={e => setSettings(p => ({ ...p, subscriptionPrice: e.target.value }))}
            />
            <div>
              <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
                Currency
              </label>
              <select
                className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors"
                value={settings.currency}
                onChange={e => setSettings(p => ({ ...p, currency: e.target.value }))}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-[#7A6230] mt-3">
            Note: Update the Stripe price ID in your environment variables when changing prices.
          </p>
        </div>

        {/* Demo Accounts */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-3">
            Demo Credentials
          </h2>
          <div className="font-mono text-xs text-[#C8C4B8] space-y-1">
            <p>Admin: admin@goldenagesociety.com / admin123</p>
            <p>Teacher: remi@goldenagesociety.com / teacher123</p>
            <p>Student: marcus@goldenagesociety.com / student123</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button type="submit" variant="primary" loading={saving}>
            Save Settings
          </Button>
          {saved && (
            <span className="text-xs text-[#6DBF8A] font-cinzel tracking-wider uppercase">
              ✓ Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

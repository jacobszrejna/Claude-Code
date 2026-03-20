'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

const navItems = [
  { href: '/admin', label: 'Overview', icon: '⬡' },
  { href: '/admin/schools', label: 'Schools', icon: '🏛' },
  { href: '/admin/courses', label: 'Courses', icon: '📚' },
  { href: '/admin/teachers', label: 'Teachers', icon: '👤' },
  { href: '/admin/students', label: 'Students', icon: '🎓' },
  { href: '/admin/chat', label: 'Live Chat', icon: '💬' },
  { href: '/admin/livestreams', label: 'Livestreams', icon: '📡' },
  { href: '/admin/settings', label: 'Settings', icon: '⚙' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  }

  return (
    <aside className="w-60 min-h-screen bg-[#141414] border-r border-[rgba(201,168,76,0.18)] flex flex-col">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-[rgba(201,168,76,0.18)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border border-[rgba(201,168,76,0.45)] flex items-center justify-center">
            <span className="font-cinzel text-[#C9A84C] text-sm font-bold">G</span>
          </div>
          <div>
            <p className="font-cinzel text-xs tracking-widest uppercase text-[#F8F6F0]">Golden Age</p>
            <p className="font-cinzel text-xs text-[#C9A84C] tracking-wider">Admin</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        <div className="px-4 mb-3">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#7A6230]">Navigation</p>
        </div>
        {navItems.map(item => {
          const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 text-sm font-inter transition-colors',
                isActive
                  ? 'text-[#C9A84C] bg-[rgba(201,168,76,0.08)] border-l-2 border-[#C9A84C]'
                  : 'text-[#C8C4B8] hover:text-[#C9A84C] hover:bg-[rgba(201,168,76,0.05)]'
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-4 py-4 border-t border-[rgba(201,168,76,0.18)]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#C8C4B8] hover:text-[#DF6B6B] transition-colors"
        >
          <span>↪</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}

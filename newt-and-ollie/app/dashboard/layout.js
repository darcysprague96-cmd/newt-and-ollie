'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabaseClient';

const TABS = [
  { href: '/dashboard', label: 'Habits' },
  { href: '/dashboard/budget', label: 'Budget' },
  { href: '/dashboard/calendar', label: 'Calendar' },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = supabaseBrowser();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-cream text-ink pb-24">
      <header className="px-5 pt-6 pb-3 flex items-center justify-between">
        <h1 className="text-lg font-bold">Newt & Ollie</h1>
        <button onClick={handleSignOut} className="text-xs text-ink/50">
          Sign out
        </button>
      </header>

      <main className="px-5">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-black/5 flex justify-around py-3">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`text-sm font-semibold px-4 py-1 rounded-full ${
                active ? 'bg-amber/10 text-amber' : 'text-ink/50'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

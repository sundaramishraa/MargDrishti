'use client';

import { LogOut, Home, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useSession, User } from '@/lib/session';
import { AshokaEmblem, MargDrishtiLogo } from '@/components/layout/Emblem';
import AccessibilityBar from '@/components/layout/AccessibilityBar';

export default function Shell({
  role,
  nav,
  active,
  onNav,
  children
}: {
  role: User['role'];
  nav: [string, string][];
  active: string;
  onNav: (k: string) => void;
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useSession(role);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center text-xs text-slate-500">
        <div className="text-center space-y-2">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#0b2545] border-t-transparent" />
          <p>Verifying officer credentials…</p>
        </div>
      </div>
    );
  }

  const roleTitle: Record<string, string> = {
    Admin: 'System Administrator',
    Inspector: 'Road Inspection Officer',
    WardOfficer: 'Ward Repair Supervisor'
  };

  return (
    <div className="min-h-screen md:flex bg-[#f3f5f7]">
      <aside className="bg-[#0b2545] text-white md:w-64 md:shrink-0 flex flex-col justify-between border-r border-[#12355b] shadow-md">
        <div>
          {/* Top Tiranga */}
          <div className="tiranga-bar" />

          {/* Branding block */}
          <div className="p-4 border-b border-[#12355b] space-y-2">
            <Link href="/" className="block">
              <span className="text-base font-extrabold tracking-tight text-white block">
                Marg<span className="text-[#ea580c]">Drishti</span>
              </span>
              <span className="text-[10px] text-slate-300 block font-medium">
                मार्गदृष्टि · Delhi NCR Monitoring
              </span>
            </Link>
            <div className="rounded bg-[#12355b] p-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-amber-300 block">
                Official Staff Session
              </span>
              <span className="font-semibold text-white block truncate">{roleTitle[role] || role}</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex gap-1 overflow-x-auto p-2.5 md:flex-col" aria-label="Dashboard Navigation">
            {nav.map(([k, l]) => (
              <button
                key={k}
                onClick={() => onNav(k)}
                aria-current={active === k}
                className={`whitespace-nowrap rounded px-3 py-2 text-left text-xs font-semibold transition ${
                  active === k
                    ? 'bg-[#12355b] text-white border-l-4 border-l-[#ea580c] shadow-sm'
                    : 'text-slate-200 hover:bg-[#12355b]/60 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </nav>
        </div>

        {/* User profile & exit */}
        <div className="p-3.5 border-t border-[#12355b] text-xs text-slate-300 space-y-2.5">
          <div>
            <p className="font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <Link
              href="/"
              className="flex items-center gap-1 text-slate-300 hover:text-white transition text-[11px]"
            >
              <ArrowLeft size={13} />
              <span>Public Portal</span>
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-[#ea580c] hover:underline font-semibold text-[11px]"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <AccessibilityBar hideThemeToggle />
        <main id="main" className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
          <div className="mb-4 flex items-center justify-between md:hidden bg-white p-3 rounded shadow-sm border">
            <span className="text-xs font-semibold text-slate-800 truncate">{user.name}</span>
            <button onClick={logout} className="text-xs text-[#0b2545] font-semibold underline">
              Sign out
            </button>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

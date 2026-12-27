'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Calculator,
  CalendarDays,
  Camera,
  FolderKanban,
  Home,
  LogOut,
  MoreHorizontal,
  PiggyBank,
  ReceiptText,
  RefreshCw,
  Repeat,
  Settings,
  Shield,
  Target,
  UserCircle2,
  Wallet,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { LanguageSwitcher, useLanguage } from './LanguageProvider';
import { useFinance } from '@/lib/financeData';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const { userId, loading, isOnline, pendingSyncCount, syncNow, email, notifications } = useFinance();

  useEffect(() => {
    if (!loading && !userId) {
      const next = pathname?.startsWith('/app') ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/auth/login${next}`);
    }
  }, [loading, userId, pathname, router]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const primaryTabs = [
    { href: '/app', label: t('nav_home'), icon: Home, exact: true },
    { href: '/app/transactions', label: t('nav_transactions'), icon: ReceiptText },
    { href: '/app/calculator', label: t('nav_calculator'), icon: Calculator },
    { href: '/app/calendar', label: t('nav_calendar'), icon: CalendarDays },
    { href: '/app/more', label: t('nav_more'), icon: MoreHorizontal },
  ];

  const secondaryNav = [
    { href: '/app/wallets', label: t('menu_wallets'), icon: Wallet },
    { href: '/app/savings', label: t('menu_savings'), icon: PiggyBank },
    { href: '/app/budgets', label: t('menu_budgets'), icon: Target },
    { href: '/app/reports', label: t('menu_reports'), icon: BarChart3 },
    { href: '/app/scanner', label: t('menu_scanner'), icon: Camera },
    { href: '/app/categories', label: t('menu_categories'), icon: FolderKanban },
    { href: '/app/recurring', label: t('menu_recurring'), icon: Repeat },
    { href: '/app/notifications', label: t('menu_notifications'), icon: Bell, badge: unreadCount },
    { href: '/app/settings', label: t('menu_settings'), icon: Settings },
    { href: '/app/account', label: t('menu_account'), icon: UserCircle2 },
  ];

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  async function handleLogout() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace('/auth/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#111215] text-[#FAF8F4] flex">
      {/* Desktop Sidebar (iMac / Laptop / Desktop >= lg) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#2D313B] bg-[#14161B]">
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#2D313B]">
          <img src="/branding/logo-symbol.svg" alt="Tigomara" className="h-9 w-9 rounded-xl" />
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-[0.14em] text-[#FAF8F4]">TIGOMARA</div>
            <div className="text-[10px] text-[#D4AF63] truncate">{t('brand_tagline')}</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {primaryTabs.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#D4AF63]/15 text-[#E6C983] border border-[#D4AF63]/30'
                    : 'text-[#B9BEC9] hover:bg-[#1F222A] hover:text-[#FAF8F4]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#6B707C]">
            {t('nav_more')}
          </div>
          {secondaryNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-[#D4AF63]/15 text-[#E6C983]'
                    : 'text-[#A4A9B6] hover:bg-[#1F222A] hover:text-[#FAF8F4]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="rounded-full bg-[#D4AF63] px-1.5 py-0.5 text-[10px] font-bold text-[#111215]">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#2D313B] p-4 space-y-3">
          <div className="flex items-center gap-2 text-[11px] text-[#8F96A6] truncate">
            <Shield className="h-3.5 w-3.5 text-[#D4AF63] shrink-0" />
            <span className="truncate">{email ?? 'Authenticated'}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D313B] py-2 text-xs font-semibold text-[#FCA5A5] hover:bg-[#B91C1C]/15 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('action_sign_out')}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#2D313B] bg-[#111215]/90 backdrop-blur-md px-4 py-3 sm:px-6 safe-pt">
          <div className="flex items-center gap-2.5 lg:hidden min-w-0">
            <img src="/branding/logo-symbol.svg" alt="Tigomara" className="h-8 w-8 rounded-lg shrink-0" />
            <span className="font-bold tracking-[0.12em] text-sm truncate">TIGOMARA</span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[#A4A9B6]">
            {isOnline ? (
              <span className="inline-flex items-center gap-1.5 text-[#4ADE80]">
                <Wifi className="h-3.5 w-3.5" /> {t('status_online')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#FBBF24]">
                <WifiOff className="h-3.5 w-3.5" /> {t('status_offline')}
              </span>
            )}
            {pendingSyncCount > 0 && (
              <span className="rounded-full bg-[#B45309]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#FBBF24]">
                {t('status_pending_sync', { count: pendingSyncCount })}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => syncNow()}
              title={t('action_sync_now')}
              className="rounded-full border border-[#2D313B] bg-[#181A1F] p-2 text-[#A4A9B6] hover:text-[#D4AF63] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <LanguageSwitcher compact />
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile / iPhone / Small Tablet 5-Tab Bottom Navigation (< lg) */}
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#2D313B] bg-[#14161B]/95 backdrop-blur-md safe-pb"
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-5">
            {primaryTabs.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 text-[10px] font-medium transition ${
                    active ? 'text-[#E6C983]' : 'text-[#8F96A6]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="truncate max-w-full">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

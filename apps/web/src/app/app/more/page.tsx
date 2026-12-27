'use client';

import React from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Bell,
  Camera,
  ChevronRight,
  FolderKanban,
  PiggyBank,
  Repeat,
  Settings,
  Target,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';

export default function MorePage() {
  const { t } = useLanguage();
  const items = [
    { href: '/app/wallets', label: t('menu_wallets'), icon: Wallet },
    { href: '/app/savings', label: t('menu_savings'), icon: PiggyBank },
    { href: '/app/budgets', label: t('menu_budgets'), icon: Target },
    { href: '/app/reports', label: t('menu_reports'), icon: BarChart3 },
    { href: '/app/scanner', label: t('menu_scanner'), icon: Camera },
    { href: '/app/categories', label: t('menu_categories'), icon: FolderKanban },
    { href: '/app/recurring', label: t('menu_recurring'), icon: Repeat },
    { href: '/app/notifications', label: t('menu_notifications'), icon: Bell },
    { href: '/app/settings', label: t('menu_settings'), icon: Settings },
    { href: '/app/account', label: t('menu_account'), icon: UserCircle2 },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('nav_more')}</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4 hover:border-[#D4AF63] transition"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF63]/15 text-[#E6C983]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold">{item.label}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[#6B707C]" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

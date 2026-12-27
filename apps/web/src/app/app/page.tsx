'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Calculator,
  CalendarClock,
  Camera,
  PiggyBank,
  Plus,
  Wallet,
} from 'lucide-react';
import {
  computeBudgetStatus,
  computeGoalSavedAmount,
  computePaymentReminderStatus,
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  getLocalYearMonth,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';

export default function DashboardPage() {
  const { lang, t } = useLanguage();
  const {
    wallets,
    transactions,
    budgets,
    savingsGoals,
    savingsContributions,
    paymentReminders,
    expectedIncomes,
    portfolio,
    loading,
  } = useFinance();

  const currentYm = getLocalYearMonth();
  const todayIso = getLocalDateIso();
  const activeBudgets = budgets.filter((b) => b.is_active && b.year_month === currentYm);
  const overallBudget = activeBudgets.find((b) => !b.category_id);
  const overallBudgetStatus = overallBudget ? computeBudgetStatus(overallBudget, transactions) : null;

  const remainingBudget = overallBudgetStatus
    ? overallBudgetStatus.remaining
    : activeBudgets.reduce((acc, b) => acc + computeBudgetStatus(b, transactions).remaining, 0);

  const upcomingPayments = paymentReminders
    .filter((r) => r.status === 'upcoming')
    .slice(0, 4);
  const upcomingExpected = expectedIncomes
    .filter((e) => e.status === 'scheduled')
    .slice(0, 3);
  const recentTxs = transactions.filter((tx) => tx.status === 'confirmed').slice(0, 6);

  const walletBalanceMap = new Map(Object.entries(portfolio.walletBalances));

  const maxBar = Math.max(1, portfolio.incomeThisMonth, portfolio.expensesThisMonth);

  return (
    <div className="space-y-6">
      {/* Header + Prominent Receipt Scanner Shortcut */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#FAF8F4]">{t('nav_home')}</h1>
          <p className="text-xs text-[#A4A9B6]">
            {formatDateLocalized(todayIso, lang, 'monthYear')} · {t('brand_tagline')}
          </p>
        </div>
        <Link
          href="/app/scanner"
          className="tg-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] px-5 py-2.5 text-xs font-bold text-[#111215] shadow-md"
        >
          <Camera className="h-4 w-4" />
          {t('qa_scan_receipt')}
        </Link>
      </div>

      {/* Empty State for New Accounts */}
      {!loading && wallets.length === 0 && (
        <div className="rounded-3xl border border-[#8C6A3E]/50 bg-gradient-to-br from-[#1C1F27] to-[#14161B] p-6">
          <h2 className="text-lg font-bold text-[#E6C983]">{t('dash_empty_title')}</h2>
          <p className="mt-1 text-sm text-[#B9BEC9]">{t('dash_empty_body')}</p>
          <Link
            href="/app/wallets"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#D4AF63] px-5 py-2.5 text-xs font-bold text-[#111215]"
          >
            <Plus className="h-4 w-4" />
            {t('wallet_add')}
          </Link>
        </div>
      )}

      {/* Primary Balance Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#8C6A3E]/50 bg-gradient-to-br from-[#1F222A] to-[#15171D] p-5 sm:col-span-2 lg:col-span-1">
          <div className="text-xs text-[#D4AF63] font-medium">{t('dash_total_balance')}</div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-[#FAF8F4]">
            {formatCurrencyPHP(portfolio.totalBalance, lang)}
          </div>
          <div className="mt-2 text-[11px] text-[#8F96A6]">
            {wallets.filter((w) => !w.is_archived).length} {t('menu_wallets').toLowerCase()}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5">
          <div className="text-xs text-[#A4A9B6] font-medium">{t('dash_available_balance')}</div>
          <div className="mt-2 text-2xl font-bold text-[#FAF8F4]">
            {formatCurrencyPHP(portfolio.availableBalance, lang)}
          </div>
          <div className="mt-2 text-[11px] text-[#8F96A6]">
            Total − {t('dash_reserved_savings')}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5">
          <div className="text-xs text-[#A4A9B6] font-medium">{t('dash_reserved_savings')}</div>
          <div className="mt-2 text-2xl font-bold text-[#E6C983]">
            {formatCurrencyPHP(portfolio.reservedSavings, lang)}
          </div>
          <div className="mt-2 text-[11px] text-[#8F96A6]">
            {savingsGoals.filter((g) => g.status === 'active').length} {t('savings_title').toLowerCase()}
          </div>
        </div>
      </div>

      {/* Monthly KPI Row */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#A4A9B6]">{t('dash_income_month')}</div>
            <div className="mt-1 text-xl font-bold text-[#4ADE80]">
              {formatCurrencyPHP(portfolio.incomeThisMonth, lang)}
            </div>
          </div>
          <ArrowDownLeft className="h-6 w-6 text-[#4ADE80]/80" />
        </div>

        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#A4A9B6]">{t('dash_expenses_month')}</div>
            <div className="mt-1 text-xl font-bold text-[#F87171]">
              {formatCurrencyPHP(portfolio.expensesThisMonth, lang)}
            </div>
          </div>
          <ArrowUpRight className="h-6 w-6 text-[#F87171]/80" />
        </div>

        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#A4A9B6]">{t('dash_remaining_budget')}</div>
            <div className={`mt-1 text-xl font-bold ${remainingBudget < 0 ? 'text-[#F87171]' : 'text-[#FAF8F4]'}`}>
              {activeBudgets.length > 0 ? formatCurrencyPHP(remainingBudget, lang) : '—'}
            </div>
          </div>
          <Wallet className="h-6 w-6 text-[#D4AF63]/80" />
        </div>
      </div>

      {/* 7 Quick Actions */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#C8CCD6]">{t('dash_quick_actions')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {[
            { href: '/app/transactions?new=expense', label: t('qa_add_expense'), icon: ArrowUpRight, color: 'text-[#F87171]' },
            { href: '/app/transactions?new=income', label: t('qa_add_income'), icon: ArrowDownLeft, color: 'text-[#4ADE80]' },
            { href: '/app/savings', label: t('qa_add_savings'), icon: PiggyBank, color: 'text-[#E6C983]' },
            { href: '/app/wallets?tab=transfer', label: t('qa_transfer'), icon: ArrowLeftRight, color: 'text-[#60A5FA]' },
            { href: '/app/scanner', label: t('qa_scan_receipt'), icon: Camera, color: 'text-[#E6C983]' },
            { href: '/app/calculator', label: t('qa_calculator'), icon: Calculator, color: 'text-[#C084FC]' },
            { href: '/app/calendar?new=reminder', label: t('qa_add_reminder'), icon: CalendarClock, color: 'text-[#FBBF24]' },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.label}
                href={qa.href}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#2D313B] bg-[#181A1F] p-3 text-center hover:border-[#D4AF63] transition"
              >
                <Icon className={`h-5 w-5 ${qa.color}`} />
                <span className="text-[11px] font-medium leading-tight text-[#FAF8F4]">{qa.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Spending Summary & Savings Progress */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t('dash_spending_summary')}</h2>
            <Link href="/app/reports" className="text-xs text-[#D4AF63] hover:underline">{t('action_view_all')}</Link>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#4ADE80]">{t('tx_income')}</span>
                <span className="font-semibold">{formatCurrencyPHP(portfolio.incomeThisMonth, lang)}</span>
              </div>
              <div className="h-3 rounded-full bg-[#111215] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#4ADE80] transition-all"
                  style={{ width: `${Math.min(100, (portfolio.incomeThisMonth / maxBar) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#F87171]">{t('tx_expenses')}</span>
                <span className="font-semibold">{formatCurrencyPHP(portfolio.expensesThisMonth, lang)}</span>
              </div>
              <div className="h-3 rounded-full bg-[#111215] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F87171] transition-all"
                  style={{ width: `${Math.min(100, (portfolio.expensesThisMonth / maxBar) * 100)}%` }}
                />
              </div>
            </div>
          </div>
          {!activeBudgets.length && (
            <p className="text-xs text-[#8F96A6]">{t('dash_no_budget')}</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t('dash_savings_progress')}</h2>
            <Link href="/app/savings" className="text-xs text-[#D4AF63] hover:underline">{t('action_view_all')}</Link>
          </div>
          {savingsGoals.filter((g) => g.status === 'active').length === 0 ? (
            <p className="text-xs text-[#8F96A6]">{t('savings_empty')}</p>
          ) : (
            <div className="space-y-3">
              {savingsGoals
                .filter((g) => g.status === 'active')
                .slice(0, 3)
                .map((g) => {
                  const saved = computeGoalSavedAmount(g, savingsContributions, walletBalanceMap);
                  const pct = g.target_amount > 0 ? Math.min(100, Math.round((saved / g.target_amount) * 100)) : 0;
                  return (
                    <div key={g.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium truncate">{g.name}</span>
                        <span className="text-[#E6C983]">
                          {formatCurrencyPHP(saved, lang)} / {formatCurrencyPHP(g.target_amount, lang)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#111215] overflow-hidden">
                        <div className="h-full rounded-full bg-[#D4AF63]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions & Upcoming Payments */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t('dash_recent_transactions')}</h2>
            <Link href="/app/transactions" className="text-xs text-[#D4AF63] hover:underline">{t('action_view_all')}</Link>
          </div>
          {recentTxs.length === 0 ? (
            <p className="text-xs text-[#8F96A6]">{t('dash_no_transactions')}</p>
          ) : (
            <div className="divide-y divide-[#2D313B]/60">
              {recentTxs.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-2.5 gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{tx.description}</div>
                    <div className="text-[11px] text-[#8F96A6]">{formatDateLocalized(tx.occurred_at, lang)}</div>
                  </div>
                  <div className={`text-sm font-semibold whitespace-nowrap ${tx.kind === 'income' ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
                    {tx.kind === 'income' ? '+' : '−'}
                    {formatCurrencyPHP(tx.amount, lang)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t('dash_upcoming_payments')}</h2>
            <Link href="/app/calendar" className="text-xs text-[#D4AF63] hover:underline">{t('action_view_all')}</Link>
          </div>
          {upcomingPayments.length === 0 && upcomingExpected.length === 0 ? (
            <p className="text-xs text-[#8F96A6]">{t('dash_no_upcoming')}</p>
          ) : (
            <div className="divide-y divide-[#2D313B]/60">
              {upcomingPayments.map((r) => {
                const st = computePaymentReminderStatus(r, todayIso);
                return (
                  <div key={r.id} className="flex items-center justify-between py-2.5 gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{r.name}</div>
                      <div className="text-[11px] text-[#8F96A6]">
                        {formatDateLocalized(r.due_date, lang)} ·{' '}
                        <span className={st === 'overdue' ? 'text-[#F87171]' : st === 'due_today' ? 'text-[#FBBF24]' : 'text-[#A4A9B6]'}>
                          {t(`status_${st}`)}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-[#FAF8F4] whitespace-nowrap">
                      {formatCurrencyPHP(r.amount, lang)}
                    </div>
                  </div>
                );
              })}
              {upcomingExpected.map((e) => (
                <div key={e.id} className="flex items-center justify-between py-2.5 gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{e.title}</div>
                    <div className="text-[11px] text-[#4ADE80]">
                      {formatDateLocalized(e.expected_date, lang)} · {t('cal_add_expected_income').replace('Add ', '')}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-[#4ADE80] whitespace-nowrap">
                    +{formatCurrencyPHP(e.amount, lang)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

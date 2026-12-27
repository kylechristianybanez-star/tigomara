'use client';

import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  addDaysIso,
  extractDateIso,
  formatCurrencyPHP,
  getLocalDateIso,
  translateCategoryName,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';

type PeriodTab = 'daily' | 'weekly' | 'monthly' | 'yearly';

export default function ReportsPage() {
  const { lang, t } = useLanguage();
  const { wallets, categories, transactions } = useFinance();
  const [period, setPeriod] = useState<PeriodTab>('monthly');
  const todayIso = getLocalDateIso();

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const walMap = new Map(wallets.map((w) => [w.id, w]));

  const filtered = useMemo(() => {
    const start =
      period === 'daily'
        ? todayIso
        : period === 'weekly'
        ? addDaysIso(todayIso, -6)
        : period === 'monthly'
        ? `${todayIso.slice(0, 7)}-01`
        : `${todayIso.slice(0, 4)}-01-01`;
    return transactions.filter(
      (tx) => tx.status === 'confirmed' && extractDateIso(tx.occurred_at) >= start && extractDateIso(tx.occurred_at) <= todayIso
    );
  }, [transactions, period, todayIso]);

  const incomeTotal = filtered.filter((x) => x.kind === 'income').reduce((a, b) => a + b.amount, 0);
  const expenseTotal = filtered.filter((x) => x.kind === 'expense').reduce((a, b) => a + b.amount, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of filtered) {
      if (tx.kind !== 'expense') continue;
      const cat = tx.category_id ? catMap.get(tx.category_id) : null;
      const label = cat ? translateCategoryName(cat, lang) : t('cat_others');
      map.set(label, (map.get(label) ?? 0) + tx.amount);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, lang]);

  function exportCsv() {
    const rows = [
      ['Date', 'Kind', 'Description', 'Wallet', 'Category', 'Amount (PHP)'],
      ...filtered.map((tx) => [
        extractDateIso(tx.occurred_at),
        tx.kind,
        `"${tx.description.replace(/"/g, '""')}"`,
        `"${(walMap.get(tx.wallet_id)?.name ?? '').replace(/"/g, '""')}"`,
        `"${(tx.category_id && catMap.get(tx.category_id) ? translateCategoryName(catMap.get(tx.category_id)!, lang) : '').replace(/"/g, '""')}"`,
        tx.amount.toFixed(2),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tigomara-report-${period}-${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf() {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Tigomara Financial Report', 14, 18);
    doc.setFontSize(11);
    doc.text(`Period: ${period.toUpperCase()} (ending ${todayIso})`, 14, 26);
    doc.text(`Income: PHP ${incomeTotal.toFixed(2)}   |   Expenses: PHP ${expenseTotal.toFixed(2)}`, 14, 34);
    let y = 46;
    doc.setFontSize(10);
    for (const [label, amt] of byCategory.slice(0, 20)) {
      doc.text(`${label}: PHP ${amt.toFixed(2)}`, 14, y);
      y += 7;
    }
    doc.save(`tigomara-report-${period}-${todayIso}.pdf`);
  }

  const maxCat = Math.max(1, byCategory[0]?.[1] ?? 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('rep_title')}</h1>
        <div className="flex gap-2">
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-full border border-[#2D313B] bg-[#181A1F] px-4 py-2 text-xs font-semibold cursor-pointer">
            <Download className="h-3.5 w-3.5 text-[#D4AF63]" /> {t('action_export_csv')}
          </button>
          <button type="button" onClick={exportPdf} className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
            <Download className="h-3.5 w-3.5" /> {t('action_export_pdf')}
          </button>
        </div>
      </div>

      <div className="inline-flex rounded-full border border-[#2D313B] bg-[#181A1F] p-1">
        {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              period === p ? 'bg-[#D4AF63] text-[#111215]' : 'text-[#A4A9B6]'
            }`}
          >
            {t(`rep_${p}`)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5">
          <div className="text-xs text-[#A4A9B6]">{t('tx_income')}</div>
          <div className="mt-1 text-2xl font-bold text-[#4ADE80]">{formatCurrencyPHP(incomeTotal, lang)}</div>
        </div>
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5">
          <div className="text-xs text-[#A4A9B6]">{t('tx_expenses')}</div>
          <div className="mt-1 text-2xl font-bold text-[#F87171]">{formatCurrencyPHP(expenseTotal, lang)}</div>
        </div>
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5">
          <div className="text-xs text-[#A4A9B6]">Net</div>
          <div className={`mt-1 text-2xl font-bold ${incomeTotal - expenseTotal >= 0 ? 'text-[#E6C983]' : 'text-[#F87171]'}`}>
            {formatCurrencyPHP(incomeTotal - expenseTotal, lang, { showSign: true })}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-4">
        <h2 className="text-sm font-semibold">{t('rep_category_totals')}</h2>
        {byCategory.length === 0 ? (
          <p className="text-xs text-[#8F96A6]">{t('rep_no_data')}</p>
        ) : (
          <div className="space-y-3">
            {byCategory.map(([label, amt]) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{label}</span>
                  <span className="font-semibold">{formatCurrencyPHP(amt, lang)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#111215] overflow-hidden">
                  <div className="h-full rounded-full bg-[#D4AF63]" style={{ width: `${(amt / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

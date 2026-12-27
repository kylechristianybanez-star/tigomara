'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  computeBudgetStatus,
  formatCurrencyPHP,
  getLocalYearMonth,
  translateCategoryName,
  validateAmount,
  type BudgetPeriod,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function BudgetsPage() {
  const { lang, t } = useLanguage();
  const { userId, categories, transactions, budgets, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [catId, setCatId] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>('monthly');
  const [amount, setAmount] = useState('');
  const [yearMonth, setYearMonth] = useState(getLocalYearMonth());
  const [err, setErr] = useState<string | null>(null);

  const expenseCategories = categories.filter((c) => c.kind === 'expense' && !c.is_archived);
  const catMap = new Map(categories.map((c) => [c.id, c]));

  async function saveBudget(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!userId) return;
    const check = validateAmount(amount);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('budgets').insert({
      user_id: userId,
      name: name.trim() || (catId ? translateCategoryName(catMap.get(catId)!, lang) : t('budget_overall')),
      category_id: catId || null,
      period,
      amount: check.value,
      year_month: yearMonth,
      is_active: true,
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setShowAdd(false);
    setName('');
    setAmount('');
    await refresh();
  }

  async function deleteBudget(id: string) {
    if (!userId || !window.confirm('Delete this budget?')) return;
    await supabase.from('budgets').delete().eq('id', id).eq('user_id', userId);
    await refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('budget_title')}</h1>
          <p className="text-xs text-[#A4A9B6]">{t('budget_rule_note')}</p>
        </div>
        <button type="button" onClick={() => setShowAdd(true)} className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
          <Plus className="h-4 w-4" /> {t('budget_add')}
        </button>
      </div>

      {budgets.length === 0 ? (
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-8 text-center text-sm text-[#8F96A6]">
          {t('budget_empty')}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((b) => {
            const st = computeBudgetStatus(b, transactions);
            const barColor =
              st.warningLevel === 'exceeded'
                ? 'bg-[#EF4444]'
                : st.warningLevel === 'reached_100'
                ? 'bg-[#F97316]'
                : st.warningLevel === 'warning_80'
                ? 'bg-[#FBBF24]'
                : 'bg-[#4ADE80]';
            return (
              <div key={b.id} className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-base font-bold">{b.name}</h2>
                    <div className="text-xs text-[#8F96A6]">{t(`budget_${b.period}`)} · {b.year_month}</div>
                  </div>
                  <button type="button" onClick={() => deleteBudget(b.id)} className="text-[#8F96A6] hover:text-[#F87171] cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="h-3 rounded-full bg-[#111215] overflow-hidden">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(100, st.percentUsed)}%` }} />
                </div>

                <div className="flex justify-between text-xs">
                  <span>{t('budget_used')}: <strong>{formatCurrencyPHP(st.spent, lang)}</strong> ({st.percentUsed}%)</span>
                  <span>{t('budget_remaining')}: <strong className={st.remaining < 0 ? 'text-[#F87171]' : 'text-[#4ADE80]'}>{formatCurrencyPHP(st.remaining, lang)}</strong></span>
                </div>

                {st.warningLevel !== 'ok' && (
                  <div className="rounded-lg bg-[#B45309]/20 px-3 py-1.5 text-[11px] font-semibold text-[#FBBF24]">
                    {t(
                      st.warningLevel === 'exceeded'
                        ? 'budget_warn_exceeded'
                        : st.warningLevel === 'reached_100'
                        ? 'budget_warn_100'
                        : 'budget_warn_80'
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between"><h2 className="text-lg font-bold">{t('budget_add')}</h2><button type="button" onClick={() => setShowAdd(false)} className="cursor-pointer"><X className="h-5 w-5" /></button></div>
            {err && <div className="rounded-xl bg-[#B91C1C]/20 p-2 text-xs text-[#FCA5A5]">{err}</div>}
            <form onSubmit={saveBudget} className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('budget_name')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select value={catId} onChange={(e) => setCatId(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                <option value="">{t('budget_overall')}</option>
                {expenseCategories.map((c) => <option key={c.id} value={c.id}>{translateCategoryName(c, lang)}</option>)}
              </select>
              <select value={period} onChange={(e) => setPeriod(e.target.value as BudgetPeriod)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                <option value="monthly">{t('budget_monthly')}</option>
                <option value="weekly">{t('budget_weekly')}</option>
                <option value="yearly">{t('budget_yearly')}</option>
              </select>
              <input required type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t('budget_limit')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input required type="month" value={yearMonth} onChange={(e) => setYearMonth(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

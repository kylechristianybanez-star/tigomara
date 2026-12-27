'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  validateAmount,
  type RecurrenceFrequency,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function RecurringPage() {
  const { lang, t } = useLanguage();
  const { userId, wallets, recurringSchedules, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<'expense' | 'income' | 'payment' | 'savings'>('expense');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<RecurrenceFrequency>('monthly');
  const [startDate, setStartDate] = useState(getLocalDateIso());
  const [walletId, setWalletId] = useState('');
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!userId) return;
    const check = validateAmount(amount);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const anchorDay = Number(startDate.slice(8, 10)) || 1;
    const { error } = await supabase.from('recurring_schedules').insert({
      user_id: userId,
      title: title.trim(),
      schedule_kind: kind,
      amount: check.value,
      wallet_id: walletId || null,
      frequency: freq,
      start_date: startDate,
      next_due_date: startDate,
      anchor_day: anchorDay,
      is_active: true,
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setTitle('');
    setAmount('');
    await refresh();
  }

  async function remove(id: string) {
    if (!userId || !window.confirm('Delete this recurring schedule?')) return;
    await supabase.from('recurring_schedules').delete().eq('id', id).eq('user_id', userId);
    await refresh();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{t('rec_title')}</h1>
        <p className="text-xs text-[#A4A9B6]">{t('rec_rule_note')}</p>
      </div>

      <form onSubmit={save} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Schedule title" className="lg:col-span-2 rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
        <select value={kind} onChange={(e) => setKind(e.target.value as 'expense' | 'income' | 'payment' | 'savings')} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm">
          <option value="expense">{t('tx_expenses')}</option>
          <option value="income">{t('tx_income')}</option>
          <option value="payment">Payment</option>
          <option value="savings">{t('menu_savings')}</option>
        </select>
        <input required type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t('tx_amount')} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
        <select value={freq} onChange={(e) => setFreq(e.target.value as RecurrenceFrequency)} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm">
          {(['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'] as const).map((f) => (
            <option key={f} value={f}>{t(`rec_${f}`)}</option>
          ))}
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
          <Plus className="h-4 w-4" /> {t('action_add')}
        </button>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
        <select value={walletId} onChange={(e) => setWalletId(e.target.value)} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm">
          <option value="">{t('tx_wallet')}</option>
          {wallets.filter((w) => !w.is_archived).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        {err && <div className="sm:col-span-2 lg:col-span-6 text-xs text-[#FCA5A5]">{err}</div>}
      </form>

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] divide-y divide-[#2D313B]/60">
        {recurringSchedules.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8F96A6]">{t('rec_empty')}</div>
        ) : (
          recurringSchedules.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div>
                <div className="text-sm font-semibold">{r.title}</div>
                <div className="text-xs text-[#8F96A6]">
                  {r.schedule_kind} · {t(`rec_${r.frequency}`)} · Next: {formatDateLocalized(r.next_due_date, lang)}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#E6C983]">{formatCurrencyPHP(r.amount, lang)}</span>
                <button type="button" onClick={() => remove(r.id)} className="text-[#8F96A6] hover:text-[#F87171] cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

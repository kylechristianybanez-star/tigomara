'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Trash2, X } from 'lucide-react';
import {
  computeGoalSavedAmount,
  formatCurrencyPHP,
  validateAmount,
  type AllocationMode,
  type SavingsGoal,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

function SavingsInner() {
  const { lang, t } = useLanguage();
  const params = useSearchParams();
  const { userId, wallets, savingsGoals, savingsContributions, portfolio, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [showGoal, setShowGoal] = useState(false);
  const [gName, setGName] = useState('');
  const [gTarget, setGTarget] = useState('');
  const [gDate, setGDate] = useState('');
  const [gMode, setGMode] = useState<AllocationMode>('wallet_allocation');
  const [gWalletId, setGWalletId] = useState('');

  const [contribGoal, setContribGoal] = useState<SavingsGoal | null>(null);
  const [entryType, setEntryType] = useState<'contribution' | 'withdrawal'>('contribution');
  const [cAmount, setCAmount] = useState(() => params.get('amount') ?? '');
  const [cNotes, setCNotes] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const balanceMap = new Map(Object.entries(portfolio.walletBalances));

  async function saveGoal(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!userId) return;
    const check = validateAmount(gTarget);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('savings_goals').insert({
      user_id: userId,
      name: gName.trim(),
      target_amount: check.value,
      target_date: gDate || null,
      allocation_mode: gMode,
      dedicated_wallet_id: gMode === 'dedicated_wallet' ? gWalletId || null : null,
      status: 'active',
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setShowGoal(false);
    setGName('');
    setGTarget('');
    await refresh();
  }

  async function saveContribution(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !contribGoal) return;
    setErr(null);
    const check = validateAmount(cAmount);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('savings_contributions').insert({
      user_id: userId,
      goal_id: contribGoal.id,
      entry_type: entryType,
      amount: check.value,
      notes: cNotes.trim() || null,
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setContribGoal(null);
    setCAmount('');
    setCNotes('');
    await refresh();
  }

  async function deleteGoal(id: string) {
    if (!userId || !window.confirm('Delete this savings goal and its contribution history?')) return;
    await supabase.from('savings_goals').delete().eq('id', id).eq('user_id', userId);
    await refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('savings_title')}</h1>
          <p className="text-xs text-[#A4A9B6]">{t('savings_rule_note')}</p>
        </div>
        <button type="button" onClick={() => setShowGoal(true)} className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
          <Plus className="h-4 w-4" /> {t('savings_add_goal')}
        </button>
      </div>

      {savingsGoals.length === 0 ? (
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-8 text-center text-sm text-[#8F96A6]">
          {t('savings_empty')}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {savingsGoals.map((g) => {
            const saved = computeGoalSavedAmount(g, savingsContributions, balanceMap);
            const pct = g.target_amount > 0 ? Math.min(100, Math.round((saved / g.target_amount) * 100)) : 0;
            return (
              <div key={g.id} className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h2 className="text-base font-bold">{g.name}</h2>
                    <div className="text-[11px] text-[#8F96A6]">
                      {g.allocation_mode === 'dedicated_wallet' ? t('savings_mode_dedicated') : t('savings_mode_wallet_alloc')}
                    </div>
                  </div>
                  <button type="button" onClick={() => deleteGoal(g.id)} className="text-[#8F96A6] hover:text-[#F87171] cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#E6C983] font-bold">{formatCurrencyPHP(saved, lang)}</span>
                    <span className="text-[#A4A9B6]">{formatCurrencyPHP(g.target_amount, lang)} ({pct}%)</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#111215] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#8C6A3E] to-[#E6C983]" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {g.allocation_mode === 'wallet_allocation' && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setContribGoal(g); setEntryType('contribution'); setErr(null); }}
                      className="flex-1 rounded-full bg-[#D4AF63] py-2 text-xs font-bold text-[#111215] cursor-pointer"
                    >
                      {t('savings_contribute')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setContribGoal(g); setEntryType('withdrawal'); setErr(null); }}
                      className="flex-1 rounded-full border border-[#2D313B] py-2 text-xs font-semibold text-[#FAF8F4] cursor-pointer"
                    >
                      {t('savings_withdraw')}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between"><h2 className="text-lg font-bold">{t('savings_add_goal')}</h2><button type="button" onClick={() => setShowGoal(false)} className="cursor-pointer"><X className="h-5 w-5" /></button></div>
            {err && <div className="rounded-xl bg-[#B91C1C]/20 p-2 text-xs text-[#FCA5A5]">{err}</div>}
            <form onSubmit={saveGoal} className="space-y-3">
              <input required value={gName} onChange={(e) => setGName(e.target.value)} placeholder={t('savings_goal_name')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input required type="number" step="0.01" value={gTarget} onChange={(e) => setGTarget(e.target.value)} placeholder={t('savings_target_amount')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input type="date" value={gDate} onChange={(e) => setGDate(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select value={gMode} onChange={(e) => setGMode(e.target.value as AllocationMode)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                <option value="wallet_allocation">{t('savings_mode_wallet_alloc')}</option>
                <option value="dedicated_wallet">{t('savings_mode_dedicated')}</option>
              </select>
              {gMode === 'dedicated_wallet' && (
                <select required value={gWalletId} onChange={(e) => setGWalletId(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                  <option value="">{t('tx_wallet')}</option>
                  {wallets.filter((w) => !w.is_archived).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              )}
              <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
            </form>
          </div>
        </div>
      )}

      {contribGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between"><h2 className="text-lg font-bold">{entryType === 'contribution' ? t('savings_contribute') : t('savings_withdraw')} — {contribGoal.name}</h2><button type="button" onClick={() => setContribGoal(null)} className="cursor-pointer"><X className="h-5 w-5" /></button></div>
            {err && <div className="rounded-xl bg-[#B91C1C]/20 p-2 text-xs text-[#FCA5A5]">{err}</div>}
            <form onSubmit={saveContribution} className="space-y-3">
              <input required type="number" step="0.01" value={cAmount} onChange={(e) => setCAmount(e.target.value)} placeholder={t('tx_amount')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input value={cNotes} onChange={(e) => setCNotes(e.target.value)} placeholder={t('tx_notes')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_confirm')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SavingsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#A4A9B6]">Loading...</div>}>
      <SavingsInner />
    </Suspense>
  );
}

'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Archive, ArrowLeftRight, Plus, Scale, X } from 'lucide-react';
import {
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  validateAmount,
  validateBalanceAdjustment,
  validateTransferInput,
  WALLET_TEMPLATES,
  type WalletTemplateKey,
  type WalletType,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

function WalletsInner() {
  const { lang, t } = useLanguage();
  const params = useSearchParams();
  const { userId, wallets, adjustments, portfolio, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [tab, setTab] = useState<'wallets' | 'transfer' | 'adjust'>(() => {
    const p = params.get('tab');
    return p === 'transfer' ? 'transfer' : p === 'adjust' ? 'adjust' : 'wallets';
  });
  const [showAdd, setShowAdd] = useState(() => params.get('new') === '1');
  const [templateKey, setTemplateKey] = useState<WalletTemplateKey>('gcash');
  const [wName, setWName] = useState('GCash');
  const [wType, setWType] = useState<WalletType>('ewallet');
  const [wOpening, setWOpening] = useState(() => params.get('opening') ?? '0');
  const [wDefault, setWDefault] = useState(false);

  // Transfer form
  const [srcId, setSrcId] = useState('');
  const [dstId, setDstId] = useState('');
  const [trAmount, setTrAmount] = useState(() => params.get('amount') ?? '');
  const [trDesc, setTrDesc] = useState('');

  // Adjustment form
  const [adjWalletId, setAdjWalletId] = useState('');
  const [adjDelta, setAdjDelta] = useState(() => params.get('amount') ?? '');
  const [adjReason, setAdjReason] = useState('');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const activeWallets = wallets.filter((w) => !w.is_archived);

  async function createWallet(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!userId) return;
    const amt = validateAmount(wOpening || '0', { allowZero: true, allowNegative: false });
    if (!amt.ok || amt.value === undefined) {
      setMsg({ kind: 'err', text: t(amt.errorCode ?? 'err_amount_invalid') });
      return;
    }
    const tpl = WALLET_TEMPLATES.find((x) => x.key === templateKey);
    const { error } = await supabase.from('wallets').insert({
      user_id: userId,
      name: wName.trim(),
      template_key: templateKey,
      wallet_type: wType,
      opening_balance: amt.value,
      color: tpl?.color ?? '#D4AF63',
      icon: tpl?.icon ?? 'wallet',
      is_default: wDefault || wallets.length === 0,
    });
    if (error) {
      setMsg({ kind: 'err', text: error.message });
      return;
    }
    setShowAdd(false);
    setMsg({ kind: 'ok', text: 'Wallet created.' });
    await refresh();
  }

  async function submitTransfer(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const src = wallets.find((w) => w.id === srcId);
    const dst = wallets.find((w) => w.id === dstId);
    const check = validateTransferInput({
      sourceWalletId: srcId,
      destinationWalletId: dstId,
      amount: trAmount,
      sourceArchived: src?.is_archived,
      destinationArchived: dst?.is_archived,
    });
    if (!check.ok || !check.value) {
      setMsg({ kind: 'err', text: t(check.errorCode ?? 'err_generic') });
      return;
    }
    const { error } = await supabase.rpc('create_wallet_transfer', {
      p_source_wallet_id: srcId,
      p_destination_wallet_id: dstId,
      p_amount: check.value.amount,
      p_description: trDesc.trim() || 'Wallet transfer',
      p_occurred_at: `${getLocalDateIso()}T12:00:00+08:00`,
      p_idempotency_key: `web-tr-${crypto.randomUUID()}`,
    });
    if (error) {
      setMsg({ kind: 'err', text: error.message });
      return;
    }
    setTrAmount('');
    setTrDesc('');
    setMsg({ kind: 'ok', text: 'Transfer recorded. Total balance unchanged.' });
    await refresh();
  }

  async function submitAdjustment(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const check = validateBalanceAdjustment({ amountDelta: adjDelta, reason: adjReason });
    if (!check.ok || !check.value) {
      setMsg({ kind: 'err', text: t(check.errorCode ?? 'err_generic') });
      return;
    }
    if (!adjWalletId) {
      setMsg({ kind: 'err', text: t('err_wallet_required') });
      return;
    }
    const { error } = await supabase.rpc('record_balance_adjustment', {
      p_wallet_id: adjWalletId,
      p_amount_delta: check.value.amountDelta,
      p_reason: check.value.reason,
      p_idempotency_key: `web-adj-${crypto.randomUUID()}`,
    });
    if (error) {
      setMsg({ kind: 'err', text: error.message });
      return;
    }
    setAdjDelta('');
    setAdjReason('');
    setMsg({ kind: 'ok', text: 'Balance adjustment audited and saved.' });
    await refresh();
  }

  async function archiveWallet(id: string) {
    if (!userId || !window.confirm('Archive this wallet? Historical records remain intact.')) return;
    await supabase.from('wallets').update({ is_archived: true }).eq('id', id).eq('user_id', userId);
    await refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('wallet_title')}</h1>
          <p className="text-xs text-[#A4A9B6] max-w-2xl">{t('wallet_manual_disclaimer')}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> {t('wallet_add')}
        </button>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-2.5 text-xs ${msg.kind === 'ok' ? 'bg-[#15803D]/20 text-[#86EFAC]' : 'bg-[#B91C1C]/20 text-[#FCA5A5]'}`}>
          {msg.text}
        </div>
      )}

      {/* Dedicated Balance Breakdown */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#8C6A3E]/50 bg-[#181A1F] p-4">
          <div className="text-xs text-[#D4AF63]">{t('dash_total_balance')}</div>
          <div className="text-2xl font-bold mt-1">{formatCurrencyPHP(portfolio.totalBalance, lang)}</div>
        </div>
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4">
          <div className="text-xs text-[#A4A9B6]">{t('dash_available_balance')}</div>
          <div className="text-2xl font-bold mt-1">{formatCurrencyPHP(portfolio.availableBalance, lang)}</div>
        </div>
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4">
          <div className="text-xs text-[#A4A9B6]">{t('dash_reserved_savings')}</div>
          <div className="text-2xl font-bold mt-1 text-[#E6C983]">{formatCurrencyPHP(portfolio.reservedSavings, lang)}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-full border border-[#2D313B] bg-[#181A1F] p-1">
        {[
          { k: 'wallets', label: t('menu_wallets') },
          { k: 'transfer', label: t('qa_transfer') },
          { k: 'adjust', label: t('adj_title') },
        ].map((x) => (
          <button
            key={x.k}
            type="button"
            onClick={() => setTab(x.k as 'wallets' | 'transfer' | 'adjust')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === x.k ? 'bg-[#D4AF63] text-[#111215]' : 'text-[#A4A9B6]'
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      {tab === 'wallets' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wallets.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 rounded-2xl border border-[#2D313B] bg-[#181A1F] p-8 text-center text-sm text-[#8F96A6]">
              {t('wallet_empty')}
            </div>
          ) : (
            wallets.map((w) => {
              const bal = portfolio.walletBalances[w.id] ?? w.opening_balance;
              return (
                <div key={w.id} className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="h-3.5 w-3.5 rounded-full shrink-0" style={{ backgroundColor: w.color }} />
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{w.name}</div>
                        <div className="text-[10px] uppercase tracking-wider text-[#8F96A6]">
                          {t(`wallet_type_${w.wallet_type}`)} {w.is_archived ? `· ${t('status_archived')}` : ''}
                        </div>
                      </div>
                    </div>
                    {!w.is_archived && (
                      <button type="button" onClick={() => archiveWallet(w.id)} className="text-[#8F96A6] hover:text-[#FBBF24] cursor-pointer" title={t('action_archive')}>
                        <Archive className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="text-2xl font-bold text-[#FAF8F4]">{formatCurrencyPHP(bal, lang)}</div>
                  <div className="text-[11px] text-[#8F96A6]">
                    Opening: {formatCurrencyPHP(w.opening_balance, lang)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'transfer' && (
        <form onSubmit={submitTransfer} className="max-w-lg rounded-2xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <ArrowLeftRight className="h-4 w-4 text-[#D4AF63]" /> {t('transfer_title')}
          </div>
          <p className="text-xs text-[#A4A9B6]">{t('transfer_note')}</p>
          <select required value={srcId} onChange={(e) => setSrcId(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
            <option value="">{t('transfer_source')}</option>
            {activeWallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <select required value={dstId} onChange={(e) => setDstId(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
            <option value="">{t('transfer_dest')}</option>
            {activeWallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <input required type="number" step="0.01" value={trAmount} onChange={(e) => setTrAmount(e.target.value)} placeholder={t('tx_amount')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
          <input type="text" value={trDesc} onChange={(e) => setTrDesc(e.target.value)} placeholder={t('tx_description')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
          <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_confirm')}</button>
        </form>
      )}

      {tab === 'adjust' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <form onSubmit={submitAdjustment} className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Scale className="h-4 w-4 text-[#D4AF63]" /> {t('adj_title')}
            </div>
            <select required value={adjWalletId} onChange={(e) => setAdjWalletId(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
              <option value="">{t('tx_wallet')}</option>
              {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <input required type="number" step="0.01" value={adjDelta} onChange={(e) => setAdjDelta(e.target.value)} placeholder={t('adj_delta')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
            <input required value={adjReason} onChange={(e) => setAdjReason(e.target.value)} placeholder={t('adj_reason')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
            <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
          </form>

          <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
            <h2 className="text-sm font-semibold">{t('adj_history')}</h2>
            {adjustments.length === 0 ? (
              <p className="text-xs text-[#8F96A6]">—</p>
            ) : (
              <div className="divide-y divide-[#2D313B]/60">
                {adjustments.map((a) => (
                  <div key={a.id} className="py-2.5 flex justify-between gap-2 text-xs">
                    <div>
                      <div className="font-medium text-[#FAF8F4]">{a.reason}</div>
                      <div className="text-[#8F96A6]">{formatDateLocalized(a.occurred_at, lang)}</div>
                    </div>
                    <div className={`font-bold ${a.amount_delta >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
                      {formatCurrencyPHP(a.amount_delta, lang, { showSign: true })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Wallet Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{t('wallet_add')}</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={createWallet} className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WALLET_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => {
                      setTemplateKey(tpl.key);
                      setWName(tpl.label);
                      setWType(tpl.defaultType);
                    }}
                    className={`rounded-xl border px-2 py-2 text-xs font-medium cursor-pointer ${
                      templateKey === tpl.key ? 'border-[#D4AF63] bg-[#D4AF63]/15 text-[#E6C983]' : 'border-[#2D313B] bg-[#111215] text-[#C8CCD6]'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
              <input required value={wName} onChange={(e) => setWName(e.target.value)} placeholder={t('wallet_name')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select value={wType} onChange={(e) => setWType(e.target.value as WalletType)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                {(['general', 'ewallet', 'bank', 'cash', 'savings'] as const).map((wt) => (
                  <option key={wt} value={wt}>{t(`wallet_type_${wt}`)}</option>
                ))}
              </select>
              <input type="number" step="0.01" value={wOpening} onChange={(e) => setWOpening(e.target.value)} placeholder={t('wallet_opening_balance')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <label className="flex items-center gap-2 text-xs text-[#C8CCD6]">
                <input type="checkbox" checked={wDefault} onChange={(e) => setWDefault(e.target.checked)} />
                {t('wallet_default')}
              </label>
              <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WalletsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#A4A9B6]">Loading...</div>}>
      <WalletsInner />
    </Suspense>
  );
}

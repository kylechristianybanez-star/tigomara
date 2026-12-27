'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Archive, Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import {
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  translateCategoryName,
  validateAmount,
  type Transaction,
  type TransactionKind,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { enqueueOfflineMutation } from '@/lib/offlineQueue';

function TransactionsInner() {
  const { lang, t } = useLanguage();
  const params = useSearchParams();
  const { userId, wallets, categories, transactions, refresh, isOnline } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [tab, setTab] = useState<'all' | 'expense' | 'income'>('all');
  const [search, setSearch] = useState('');
  const [filterWallet, setFilterWallet] = useState('');
  const [showModal, setShowModal] = useState(() => params.get('new') === 'expense' || params.get('new') === 'income');
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [kind, setKind] = useState<TransactionKind>(() => (params.get('new') === 'income' ? 'income' : 'expense'));
  const [amount, setAmount] = useState(() => params.get('amount') ?? '');
  const [walletId, setWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getLocalDateIso());
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const activeWallets = wallets.filter((w) => !w.is_archived);
  const kindCategories = categories.filter((c) => c.kind === kind && !c.is_archived);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (tx.status === 'reversed') return false;
      if (tab !== 'all' && tx.kind !== tab) return false;
      if (filterWallet && tx.wallet_id !== filterWallet) return false;
      if (q) {
        const hay = `${tx.description} ${tx.notes ?? ''} ${(tx.tags ?? []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, tab, filterWallet, search]);

  function openNew(nextKind: TransactionKind) {
    setEditing(null);
    setKind(nextKind);
    setAmount('');
    setWalletId(activeWallets.find((w) => w.is_default)?.id ?? activeWallets[0]?.id ?? '');
    setCategoryId('');
    setDate(getLocalDateIso());
    setDescription('');
    setNotes('');
    setTags('');
    setError(null);
    setShowModal(true);
  }

  function openEdit(tx: Transaction) {
    setEditing(tx);
    setKind(tx.kind);
    setAmount(String(tx.amount));
    setWalletId(tx.wallet_id);
    setCategoryId(tx.category_id ?? '');
    setDate(tx.occurred_at.slice(0, 10));
    setDescription(tx.description);
    setNotes(tx.notes ?? '');
    setTags((tx.tags ?? []).join(', '));
    setError(null);
    setShowModal(true);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!userId) return;
    const amtCheck = validateAmount(amount, { allowZero: false, allowNegative: false });
    if (!amtCheck.ok || amtCheck.value === undefined) {
      setError(t(amtCheck.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const chosenWallet = walletId || activeWallets[0]?.id || '';
    if (!chosenWallet) {
      setError(t('err_wallet_required'));
      return;
    }
    const payload = {
      user_id: userId,
      wallet_id: chosenWallet,
      category_id: categoryId || null,
      kind,
      amount: amtCheck.value,
      description: description.trim() || (kind === 'income' ? t('tx_income') : t('tx_expenses')),
      notes: notes.trim() || null,
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean),
      occurred_at: `${date}T12:00:00+08:00`,
      status: 'confirmed' as const,
      idempotency_key: editing ? editing.idempotency_key : `web-tx-${crypto.randomUUID()}`,
    };

    setBusy(true);
    try {
      if (!isOnline && !editing) {
        await enqueueOfflineMutation({
          id: crypto.randomUUID(),
          operation: 'insert',
          table_name: 'transactions',
          payload_json: JSON.stringify(payload),
          idempotency_key: payload.idempotency_key ?? crypto.randomUUID(),
        });
        setShowModal(false);
        await refresh();
        return;
      }
      const res = editing
        ? await supabase.from('transactions').update(payload).eq('id', editing.id).eq('user_id', userId)
        : await supabase.from('transactions').insert(payload);
      if (res.error) {
        setError(res.error.message);
      } else {
        setShowModal(false);
        await refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function onArchive(tx: Transaction) {
    if (!userId) return;
    await supabase.from('transactions').update({ status: 'archived' }).eq('id', tx.id).eq('user_id', userId);
    await refresh();
  }

  async function onDelete(tx: Transaction) {
    if (!userId || !window.confirm(t('tx_delete_confirm'))) return;
    await supabase.from('transactions').update({ status: 'reversed' }).eq('id', tx.id).eq('user_id', userId);
    await refresh();
  }

  const walletMap = new Map(wallets.map((w) => [w.id, w]));
  const catMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('nav_transactions')}</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openNew('expense')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> {t('tx_add_expense')}
          </button>
          <button
            type="button"
            onClick={() => openNew('income')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> {t('tx_add_income')}
          </button>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-full border border-[#2D313B] bg-[#181A1F] p-1">
          {(['all', 'expense', 'income'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                tab === k ? 'bg-[#D4AF63] text-[#111215]' : 'text-[#A4A9B6]'
              }`}
            >
              {k === 'all' ? t('tx_all') : k === 'expense' ? t('tx_expenses') : t('tx_income')}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B707C]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('tx_search_placeholder')}
            className="w-full rounded-full border border-[#2D313B] bg-[#181A1F] pl-9 pr-4 py-2 text-xs text-[#FAF8F4] focus:border-[#D4AF63] focus:outline-none"
          />
        </div>

        <select
          value={filterWallet}
          onChange={(e) => setFilterWallet(e.target.value)}
          className="rounded-full border border-[#2D313B] bg-[#181A1F] px-3 py-2 text-xs text-[#FAF8F4]"
        >
          <option value="">{t('tx_all')} {t('menu_wallets')}</option>
          {wallets.map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
      </div>

      {/* Transaction List */}
      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#8F96A6]">{t('dash_no_transactions')}</div>
        ) : (
          <div className="divide-y divide-[#2D313B]/60">
            {filtered.map((tx) => {
              const cat = tx.category_id ? catMap.get(tx.category_id) : null;
              const wal = walletMap.get(tx.wallet_id);
              return (
                <div key={tx.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#1F222A]/60 transition">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">{tx.description}</span>
                      {tx.status === 'archived' && (
                        <span className="rounded-full bg-[#2D313B] px-2 py-0.5 text-[10px] text-[#A4A9B6]">
                          {t('status_archived')}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#8F96A6] flex flex-wrap gap-2 mt-0.5">
                      <span>{wal?.name ?? 'Wallet'}</span>
                      {cat && <span>· {translateCategoryName(cat, lang)}</span>}
                      <span>· {formatDateLocalized(tx.occurred_at, lang)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold whitespace-nowrap ${tx.kind === 'income' ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
                      {tx.kind === 'income' ? '+' : '−'}
                      {formatCurrencyPHP(tx.amount, lang)}
                    </span>
                    <button type="button" onClick={() => openEdit(tx)} aria-label={t('action_edit')} className="p-1.5 text-[#A4A9B6] hover:text-[#D4AF63] cursor-pointer">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onArchive(tx)} aria-label={t('action_archive')} className="p-1.5 text-[#A4A9B6] hover:text-[#FBBF24] cursor-pointer">
                      <Archive className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onDelete(tx)} aria-label={t('action_delete')} className="p-1.5 text-[#A4A9B6] hover:text-[#F87171] cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing ? t('tx_edit_transaction') : kind === 'income' ? t('tx_add_income') : t('tx_add_expense')}
              </h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-[#A4A9B6] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && <div className="rounded-xl bg-[#B91C1C]/20 px-3 py-2 text-xs text-[#FCA5A5]">{error}</div>}

            <form onSubmit={onSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(['expense', 'income'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`rounded-xl py-2 text-xs font-semibold cursor-pointer ${
                      kind === k ? 'bg-[#D4AF63] text-[#111215]' : 'bg-[#111215] text-[#A4A9B6] border border-[#2D313B]'
                    }`}
                  >
                    {k === 'expense' ? t('tx_expenses') : t('tx_income')}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{t('tx_amount')}</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm text-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{t('tx_wallet')}</label>
                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm text-[#FAF8F4]"
                >
                  <option value="">—</option>
                  {activeWallets.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{kind === 'income' ? t('tx_source') : t('tx_category')}</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm text-[#FAF8F4]"
                >
                  <option value="">—</option>
                  {kindCategories.map((c) => (
                    <option key={c.id} value={c.id}>{translateCategoryName(c, lang)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{t('tx_date')}</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm text-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{t('tx_description')}</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm text-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{t('tx_notes')}</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm text-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#A4A9B6] mb-1">{t('tx_tags')}</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm text-[#FAF8F4]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 rounded-full border border-[#2D313B] py-2.5 text-xs font-semibold cursor-pointer">
                  {t('action_cancel')}
                </button>
                <button type="submit" disabled={busy} className="flex-1 rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">
                  {busy ? t('status_saving') : t('action_save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#A4A9B6]">Loading...</div>}>
      <TransactionsInner />
    </Suspense>
  );
}

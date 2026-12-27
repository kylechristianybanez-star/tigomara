'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import {
  computeFinancialForecast,
  computePaymentReminderStatus,
  daysInMonth,
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  getWeekdayShortNames,
  PAYMENT_TYPES,
  REMINDER_LEAD_OPTIONS,
  translatePaymentType,
  validateAmount,
  type PaymentReminder,
  type PaymentType,
  type ReminderRecurrence,
} from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

type ViewMode = 'monthly' | 'weekly' | 'daily' | 'agenda' | 'upcoming';

export default function CalendarPage() {
  const { lang, t } = useLanguage();
  const {
    userId,
    wallets,
    transactions,
    paymentReminders,
    expectedIncomes,
    calendarEvents,
    portfolio,
    refresh,
  } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const todayIso = getLocalDateIso();
  const [view, setView] = useState<ViewMode>('monthly');
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [showRemModal, setShowRemModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [payModalRem, setPayModalRem] = useState<PaymentReminder | null>(null);
  const [payWalletId, setPayWalletId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(todayIso);

  // Reminder form
  const [rName, setRName] = useState('');
  const [rType, setRType] = useState<PaymentType>('electricity');
  const [rAmount, setRAmount] = useState('');
  const [rDueDate, setRDueDate] = useState(todayIso);
  const [rRecurrence, setRRecurrence] = useState<ReminderRecurrence>('monthly');
  const [rLeads, setRLeads] = useState<number[]>([7, 3, 1, 0]);
  const [rNotes, setRNotes] = useState('');

  // Expected Income form
  const [eTitle, setETitle] = useState('');
  const [eAmount, setEAmount] = useState('');
  const [eDate, setEDate] = useState(todayIso);
  const [eWallet, setEWallet] = useState('');
  const [formErr, setFormErr] = useState<string | null>(null);

  const activeWallets = wallets.filter((w) => !w.is_archived);
  const [year, month] = selectedDate.slice(0, 7).split('-').map(Number);
  const firstDow = new Date(year, month - 1, 1).getDay();
  const numDays = daysInMonth(year, month);
  const weekdays = getWeekdayShortNames(lang);

  const forecast = useMemo(
    () =>
      computeFinancialForecast({
        availableBalance: portfolio.availableBalance,
        expectedIncomes,
        paymentReminders,
        horizonDays: 30,
        todayIso,
      }),
    [portfolio.availableBalance, expectedIncomes, paymentReminders, todayIso]
  );

  async function saveReminder(e: React.FormEvent) {
    e.preventDefault();
    setFormErr(null);
    if (!userId) return;
    const check = validateAmount(rAmount);
    if (!check.ok || check.value === undefined) {
      setFormErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('payment_reminders').insert({
      user_id: userId,
      name: rName.trim(),
      payment_type: rType,
      amount: check.value,
      due_date: rDueDate,
      recurrence: rRecurrence,
      reminder_offsets_days: rLeads,
      notes: rNotes.trim() || null,
      status: 'upcoming',
    });
    if (error) {
      setFormErr(error.message);
      return;
    }
    setShowRemModal(false);
    setRName('');
    setRAmount('');
    setRNotes('');
    await refresh();
  }

  async function saveExpectedIncome(e: React.FormEvent) {
    e.preventDefault();
    setFormErr(null);
    if (!userId) return;
    const check = validateAmount(eAmount);
    if (!check.ok || check.value === undefined) {
      setFormErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('expected_incomes').insert({
      user_id: userId,
      title: eTitle.trim(),
      amount: check.value,
      expected_date: eDate,
      destination_wallet_id: eWallet || null,
      status: 'scheduled',
    });
    if (error) {
      setFormErr(error.message);
      return;
    }
    setShowExpModal(false);
    setETitle('');
    setEAmount('');
    await refresh();
  }

  async function confirmMarkPaid(e: React.FormEvent) {
    e.preventDefault();
    if (!payModalRem) return;
    setFormErr(null);
    const check = validateAmount(payAmount);
    if (!check.ok || check.value === undefined) {
      setFormErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const wallet = payWalletId || activeWallets[0]?.id;
    if (!wallet) {
      setFormErr(t('err_wallet_required'));
      return;
    }
    const { error } = await supabase.rpc('mark_payment_reminder_paid', {
      p_reminder_id: payModalRem.id,
      p_wallet_id: wallet,
      p_actual_amount: check.value,
      p_paid_at: `${payDate}T12:00:00+08:00`,
      p_idempotency_key: `rem-paid-${payModalRem.id}`,
    });
    if (error) {
      setFormErr(error.message);
      return;
    }
    setPayModalRem(null);
    await refresh();
  }

  async function confirmExpectedIncomeRow(id: string, amount: number, preferredWallet: string | null) {
    const wId = preferredWallet || activeWallets[0]?.id;
    if (!wId) {
      window.alert(t('err_wallet_required'));
      return;
    }
    await supabase.rpc('confirm_expected_income', {
      p_expected_income_id: id,
      p_wallet_id: wId,
      p_actual_amount: amount,
      p_occurred_at: `${todayIso}T12:00:00+08:00`,
      p_idempotency_key: `exp-conf-${id}`,
    });
    await refresh();
  }

  async function deleteReminder(id: string) {
    if (!userId || !window.confirm('Delete this reminder?')) return;
    await supabase.from('payment_reminders').delete().eq('id', id).eq('user_id', userId);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('cal_title')}</h1>
          <p className="text-xs text-[#A4A9B6]">{t('cal_unpaid_note')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setFormErr(null); setShowRemModal(true); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> {t('cal_add_reminder')}
          </button>
          <button
            type="button"
            onClick={() => { setFormErr(null); setShowExpModal(true); }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2D313B] bg-[#181A1F] px-4 py-2 text-xs font-semibold text-[#4ADE80] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> {t('cal_add_expected_income')}
          </button>
        </div>
      </div>

      {/* 30-Day Estimate Forecast */}
      <div className="rounded-2xl border border-[#8C6A3E]/40 bg-[#181A1F] p-5 grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-4 flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-[#E6C983]">{t('cal_forecast_title')}</div>
          <span className="rounded-full bg-[#B45309]/25 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FBBF24]">
            {t('status_estimate')}
          </span>
        </div>
        <div>
          <div className="text-[11px] text-[#A4A9B6]">{t('dash_available_balance')}</div>
          <div className="text-lg font-bold">{formatCurrencyPHP(forecast.startAvailableBalance, lang)}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#4ADE80]">+ Expected Income</div>
          <div className="text-lg font-bold text-[#4ADE80]">{formatCurrencyPHP(forecast.totalExpectedIncome, lang)}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#F87171]">− Upcoming Payments</div>
          <div className="text-lg font-bold text-[#F87171]">{formatCurrencyPHP(forecast.totalUpcomingPayments, lang)}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#E6C983]">Projected Balance</div>
          <div className="text-lg font-bold text-[#E6C983]">{formatCurrencyPHP(forecast.projectedEndBalance, lang)}</div>
        </div>
        <p className="sm:col-span-4 text-[11px] text-[#8F96A6]">{t('cal_forecast_disclaimer')}</p>
      </div>

      {/* View Switcher */}
      <div className="flex flex-wrap gap-1.5">
        {(['monthly', 'weekly', 'daily', 'agenda', 'upcoming'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setView(m)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              view === m ? 'bg-[#D4AF63] text-[#111215]' : 'border border-[#2D313B] bg-[#181A1F] text-[#A4A9B6]'
            }`}
          >
            {t(`cal_view_${m}`)}
          </button>
        ))}
      </div>

      {/* Monthly Grid */}
      {view === 'monthly' && (
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4">
          <div className="text-center font-bold text-sm mb-3">
            {formatDateLocalized(`${year}-${String(month).padStart(2, '0')}-01`, lang, 'monthYear')}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-[#8F96A6] mb-2">
            {weekdays.map((wd) => <div key={wd}>{wd}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }).map((_, i) => <div key={`b-${i}`} />)}
            {Array.from({ length: numDays }).map((_, i) => {
              const d = i + 1;
              const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              const hasRem = paymentReminders.some((r) => r.due_date === iso);
              const hasExp = expectedIncomes.some((e) => e.expected_date === iso);
              const hasTx = transactions.some((tx) => tx.occurred_at.slice(0, 10) === iso && tx.status === 'confirmed');
              const isSel = iso === selectedDate;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`rounded-xl py-2 text-xs flex flex-col items-center gap-1 cursor-pointer border ${
                    isSel
                      ? 'border-[#D4AF63] bg-[#D4AF63]/15 text-[#E6C983] font-bold'
                      : iso === todayIso
                      ? 'border-[#8C6A3E] text-[#FAF8F4]'
                      : 'border-transparent hover:bg-[#1F222A]'
                  }`}
                >
                  <span>{d}</span>
                  <span className="flex gap-0.5 h-1.5">
                    {hasRem && <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />}
                    {hasExp && <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />}
                    {hasTx && <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Payment Reminders List */}
      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-semibold">{t('dash_upcoming_payments')}</h2>
        {paymentReminders.length === 0 ? (
          <p className="text-xs text-[#8F96A6]">{t('dash_no_upcoming')}</p>
        ) : (
          <div className="divide-y divide-[#2D313B]/60">
            {paymentReminders.map((rem) => {
              const status = computePaymentReminderStatus(rem, todayIso);
              return (
                <div key={rem.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{rem.name}</div>
                    <div className="text-xs text-[#8F96A6]">
                      {translatePaymentType(rem.payment_type, lang)} · {formatDateLocalized(rem.due_date, lang)} ·{' '}
                      <span className={status === 'paid' ? 'text-[#4ADE80]' : status === 'overdue' ? 'text-[#F87171]' : 'text-[#FBBF24]'}>
                        {t(`status_${status}`)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{formatCurrencyPHP(rem.amount, lang)}</span>
                    {rem.status === 'upcoming' && (
                      <button
                        type="button"
                        onClick={() => {
                          setPayModalRem(rem);
                          setPayAmount(String(rem.amount));
                          setPayWalletId(rem.preferred_wallet_id ?? activeWallets[0]?.id ?? '');
                          setPayDate(todayIso);
                          setFormErr(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> {t('action_mark_paid')}
                      </button>
                    )}
                    <button type="button" onClick={() => deleteReminder(rem.id)} className="p-1.5 text-[#8F96A6] hover:text-[#F87171] cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Expected Incomes List */}
      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Expected Income</h2>
          <span className="text-[10px] text-[#8F96A6]">{t('cal_expected_income_note')}</span>
        </div>
        {expectedIncomes.length === 0 ? (
          <p className="text-xs text-[#8F96A6]">—</p>
        ) : (
          <div className="divide-y divide-[#2D313B]/60">
            {expectedIncomes.map((exp) => (
              <div key={exp.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-semibold">{exp.title}</div>
                  <div className="text-xs text-[#8F96A6]">
                    {formatDateLocalized(exp.expected_date, lang)} · {t(`status_${exp.status}`)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#4ADE80]">+{formatCurrencyPHP(exp.amount, lang)}</span>
                  {exp.status === 'scheduled' && (
                    <button
                      type="button"
                      onClick={() => confirmExpectedIncomeRow(exp.id, exp.amount, exp.destination_wallet_id)}
                      className="rounded-full border border-[#4ADE80] px-3 py-1 text-[11px] font-semibold text-[#4ADE80] cursor-pointer"
                    >
                      {t('action_confirm_received')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Calendar Events count note */}
      {calendarEvents.length > 0 && (
        <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4 text-xs text-[#A4A9B6]">
          {calendarEvents.length} custom calendar events saved.
        </div>
      )}

      {/* Add Payment Reminder Modal */}
      {showRemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{t('cal_add_reminder')}</h2>
              <button type="button" onClick={() => setShowRemModal(false)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            {formErr && <div className="rounded-xl bg-[#B91C1C]/20 p-2.5 text-xs text-[#FCA5A5]">{formErr}</div>}
            <form onSubmit={saveReminder} className="space-y-3">
              <input required value={rName} onChange={(e) => setRName(e.target.value)} placeholder={t('cal_payment_name')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select value={rType} onChange={(e) => setRType(e.target.value as PaymentType)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                {PAYMENT_TYPES.map((p) => <option key={p.key} value={p.key}>{translatePaymentType(p.key, lang)}</option>)}
              </select>
              <input required type="number" step="0.01" value={rAmount} onChange={(e) => setRAmount(e.target.value)} placeholder={t('tx_amount')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input required type="date" value={rDueDate} onChange={(e) => setRDueDate(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select value={rRecurrence} onChange={(e) => setRRecurrence(e.target.value as ReminderRecurrence)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                {(['none', 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'] as const).map((rec) => <option key={rec} value={rec}>{rec}</option>)}
              </select>
              <div className="flex flex-wrap gap-2">
                {REMINDER_LEAD_OPTIONS.map((d) => {
                  const active = rLeads.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setRLeads((prev) => active ? prev.filter((x) => x !== d) : [...prev, d])}
                      className={`rounded-full px-3 py-1 text-[11px] cursor-pointer ${active ? 'bg-[#D4AF63] text-[#111215] font-semibold' : 'border border-[#2D313B] text-[#A4A9B6]'}`}
                    >
                      {t(`cal_lead_${d}`)}
                    </button>
                  );
                })}
              </div>
              <textarea rows={2} value={rNotes} onChange={(e) => setRNotes(e.target.value)} placeholder={t('tx_notes')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
              <button type="submit" className="w-full rounded-full bg-[#D4AF63] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Expected Income Modal */}
      {showExpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{t('cal_add_expected_income')}</h2>
              <button type="button" onClick={() => setShowExpModal(false)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            {formErr && <div className="rounded-xl bg-[#B91C1C]/20 p-2.5 text-xs text-[#FCA5A5]">{formErr}</div>}
            <form onSubmit={saveExpectedIncome} className="space-y-3">
              <input required value={eTitle} onChange={(e) => setETitle(e.target.value)} placeholder="Salary, Allowance, Freelance..." className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input required type="number" step="0.01" value={eAmount} onChange={(e) => setEAmount(e.target.value)} placeholder={t('tx_amount')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <input required type="date" value={eDate} onChange={(e) => setEDate(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select value={eWallet} onChange={(e) => setEWallet(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                <option value="">{t('tx_wallet')}</option>
                {activeWallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <button type="submit" className="w-full rounded-full bg-[#4ADE80] py-2.5 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
            </form>
          </div>
        </div>
      )}

      {/* Mark Paid Atomic Confirmation Modal */}
      {payModalRem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{t('cal_mark_paid_title')}</h2>
              <button type="button" onClick={() => setPayModalRem(null)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-[#A4A9B6]">{t('cal_mark_paid_body')}</p>
            {formErr && <div className="rounded-xl bg-[#B91C1C]/20 p-2.5 text-xs text-[#FCA5A5]">{formErr}</div>}
            <form onSubmit={confirmMarkPaid} className="space-y-3">
              <input required type="number" step="0.01" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <select required value={payWalletId} onChange={(e) => setPayWalletId(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm">
                <option value="">{t('tx_wallet')}</option>
                {activeWallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <input required type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
              <button type="submit" className="w-full rounded-full bg-[#15803D] py-2.5 text-xs font-bold text-white cursor-pointer">{t('action_confirm')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

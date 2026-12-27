'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  computePortfolioSummary,
  getLocalYearMonth,
  isValidLanguageCode,
  type BalanceAdjustment,
  type Budget,
  type CalendarEvent,
  type CalculationHistoryItem,
  type Category,
  type ExpectedIncome,
  type PaymentReminder,
  type PortfolioSummary,
  type Receipt,
  type RecurringSchedule,
  type SavingsContribution,
  type SavingsGoal,
  type Transaction,
  type Transfer,
  type UserProfile,
  type UserSettings,
  type Wallet,
  type AppNotification,
} from '@tigomara/shared';
import { getSupabaseBrowserClient } from './supabase/client';
import {
  listOfflineQueue,
  loadOfflineSnapshot,
  removeOfflineMutation,
  saveOfflineSnapshot,
} from './offlineQueue';
import { useLanguage } from '@/components/LanguageProvider';

export interface FinanceState {
  userId: string | null;
  email: string | null;
  profile: UserProfile | null;
  settings: UserSettings | null;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
  adjustments: BalanceAdjustment[];
  budgets: Budget[];
  recurringSchedules: RecurringSchedule[];
  paymentReminders: PaymentReminder[];
  expectedIncomes: ExpectedIncome[];
  calendarEvents: CalendarEvent[];
  receipts: Receipt[];
  notifications: AppNotification[];
  calcHistory: CalculationHistoryItem[];
  portfolio: PortfolioSummary;
  loading: boolean;
  isOnline: boolean;
  pendingSyncCount: number;
  syncError: string | null;
  refresh: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const emptyPortfolio: PortfolioSummary = {
  totalBalance: 0,
  reservedSavings: 0,
  availableBalance: 0,
  incomeThisMonth: 0,
  expensesThisMonth: 0,
  netThisMonth: 0,
  savingsTotalTarget: 0,
  savingsTotalSaved: 0,
  savingsProgressPercent: 0,
  walletBalances: {},
};

const FinanceContext = createContext<FinanceState>({
  userId: null,
  email: null,
  profile: null,
  settings: null,
  wallets: [],
  categories: [],
  transactions: [],
  transfers: [],
  savingsGoals: [],
  savingsContributions: [],
  adjustments: [],
  budgets: [],
  recurringSchedules: [],
  paymentReminders: [],
  expectedIncomes: [],
  calendarEvents: [],
  receipts: [],
  notifications: [],
  calcHistory: [],
  portfolio: emptyPortfolio,
  loading: true,
  isOnline: true,
  pendingSyncCount: 0,
  syncError: null,
  refresh: async () => {},
  syncNow: async () => {},
});

function n(v: unknown): number {
  const parsed = Number(v);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { setLanguage } = useLanguage();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [savingsContributions, setSavingsContributions] = useState<SavingsContribution[]>([]);
  const [adjustments, setAdjustments] = useState<BalanceAdjustment[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [recurringSchedules, setRecurringSchedules] = useState<RecurringSchedule[]>([]);
  const [paymentReminders, setPaymentReminders] = useState<PaymentReminder[]>([]);
  const [expectedIncomes, setExpectedIncomes] = useState<ExpectedIncome[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [calcHistory, setCalcHistory] = useState<CalculationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const queue = await listOfflineQueue();
      setPendingSyncCount(queue.length);

      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (!user) {
        setUserId(null);
        setEmail(null);
        setLoading(false);
        return;
      }

      setUserId(user.id);
      setEmail(user.email ?? null);

      const [
        profRes, setRes, walRes, catRes, txRes, trRes, goalRes, scRes,
        adjRes, budRes, recRes, remRes, expRes, calRes, rcpRes, notRes, calcRes,
      ] = await Promise.all([
        supabase.from('user_profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('wallets').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        supabase.from('categories').select('*').eq('user_id', user.id).order('name', { ascending: true }),
        supabase.from('transactions').select('*').eq('user_id', user.id).order('occurred_at', { ascending: false }).limit(500),
        supabase.from('transfers').select('*').eq('user_id', user.id).order('occurred_at', { ascending: false }).limit(300),
        supabase.from('savings_goals').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        supabase.from('savings_contributions').select('*').eq('user_id', user.id).order('occurred_at', { ascending: false }),
        supabase.from('balance_adjustments').select('*').eq('user_id', user.id).order('occurred_at', { ascending: false }),
        supabase.from('budgets').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        supabase.from('recurring_schedules').select('*').eq('user_id', user.id).order('next_due_date', { ascending: true }),
        supabase.from('payment_reminders').select('*').eq('user_id', user.id).order('due_date', { ascending: true }),
        supabase.from('expected_incomes').select('*').eq('user_id', user.id).order('expected_date', { ascending: true }),
        supabase.from('calendar_events').select('*').eq('user_id', user.id).order('event_date', { ascending: true }),
        supabase.from('receipts').select('*').eq('user_id', user.id).eq('is_deleted', false).order('created_at', { ascending: false }),
        supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(100),
        supabase.from('calculation_history').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50),
      ]);

      const nextWallets = ((walRes.data ?? []) as Wallet[]).map((w) => ({ ...w, opening_balance: n(w.opening_balance) }));
      const nextTxs = ((txRes.data ?? []) as Transaction[]).map((tx) => ({ ...tx, amount: n(tx.amount) }));
      const nextTrs = ((trRes.data ?? []) as Transfer[]).map((tr) => ({ ...tr, amount: n(tr.amount) }));
      const nextGoals = ((goalRes.data ?? []) as SavingsGoal[]).map((g) => ({ ...g, target_amount: n(g.target_amount) }));
      const nextSc = ((scRes.data ?? []) as SavingsContribution[]).map((c) => ({ ...c, amount: n(c.amount) }));
      const nextAdj = ((adjRes.data ?? []) as BalanceAdjustment[]).map((a) => ({ ...a, amount_delta: n(a.amount_delta) }));
      const nextBud = ((budRes.data ?? []) as Budget[]).map((b) => ({ ...b, amount: n(b.amount) }));
      const nextRec = ((recRes.data ?? []) as RecurringSchedule[]).map((r) => ({ ...r, amount: n(r.amount) }));
      const nextRem = ((remRes.data ?? []) as PaymentReminder[]).map((r) => ({ ...r, amount: n(r.amount), paid_amount: r.paid_amount !== null ? n(r.paid_amount) : null }));
      const nextExp = ((expRes.data ?? []) as ExpectedIncome[]).map((e) => ({ ...e, amount: n(e.amount) }));
      const nextCal = ((calRes.data ?? []) as CalendarEvent[]).map((c) => ({ ...c, amount: c.amount !== null ? n(c.amount) : null }));
      const nextRcp = ((rcpRes.data ?? []) as Receipt[]).map((r) => ({
        ...r,
        subtotal: r.subtotal !== null ? n(r.subtotal) : null,
        discount: n(r.discount),
        tax: n(r.tax),
        total_amount: r.total_amount !== null ? n(r.total_amount) : null,
      }));
      const nextCalc = ((calcRes.data ?? []) as CalculationHistoryItem[]).map((c) => ({ ...c, result: n(c.result) }));

      setProfile((profRes.data as UserProfile) ?? null);
      const userSettings = (setRes.data as UserSettings) ?? null;
      setSettings(userSettings);
      if (userSettings && isValidLanguageCode(userSettings.language)) {
        setLanguage(userSettings.language, false);
      }

      setWallets(nextWallets);
      setCategories((catRes.data ?? []) as Category[]);
      setTransactions(nextTxs);
      setTransfers(nextTrs);
      setSavingsGoals(nextGoals);
      setSavingsContributions(nextSc);
      setAdjustments(nextAdj);
      setBudgets(nextBud);
      setRecurringSchedules(nextRec);
      setPaymentReminders(nextRem);
      setExpectedIncomes(nextExp);
      setCalendarEvents(nextCal);
      setReceipts(nextRcp);
      setNotifications((notRes.data ?? []) as AppNotification[]);
      setCalcHistory(nextCalc);
      setSyncError(null);

      await saveOfflineSnapshot(`snapshot_${user.id}`, {
        wallets: nextWallets,
        categories: catRes.data ?? [],
        transactions: nextTxs,
        transfers: nextTrs,
        savingsGoals: nextGoals,
        savingsContributions: nextSc,
        adjustments: nextAdj,
        budgets: nextBud,
        paymentReminders: nextRem,
        expectedIncomes: nextExp,
      });
    } catch {
      setSyncError('offline_cache');
      if (userId) {
        const snap = await loadOfflineSnapshot<Record<string, unknown>>(`snapshot_${userId}`);
        if (snap?.wallets) setWallets(snap.wallets as Wallet[]);
        if (snap?.transactions) setTransactions(snap.transactions as Transaction[]);
      }
    } finally {
      setLoading(false);
    }
  }, [supabase, setLanguage, userId]);

  const syncNow = useCallback(async () => {
    const queue = await listOfflineQueue();
    if (!queue.length) {
      setPendingSyncCount(0);
      await refresh();
      return;
    }
    for (const item of queue) {
      try {
        const payload = JSON.parse(item.payload_json);
        if (item.operation === 'insert') {
          const { error } = await supabase.from(item.table_name).insert(payload);
          if (!error || error.code === '23505') {
            await removeOfflineMutation(item.id);
          }
        } else if (item.operation === 'rpc') {
          const { error } = await supabase.rpc(item.table_name, payload);
          if (!error) {
            await removeOfflineMutation(item.id);
          }
        }
      } catch {
        setSyncError('sync_error');
      }
    }
    const remaining = await listOfflineQueue();
    setPendingSyncCount(remaining.length);
    await refresh();
  }, [supabase, refresh]);

  useEffect(() => {
    setIsOnline(typeof navigator === 'undefined' ? true : navigator.onLine);
    const onOnline = () => {
      setIsOnline(true);
      syncNow().catch(() => undefined);
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    refresh();
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const portfolio = useMemo(
    () =>
      computePortfolioSummary({
        wallets,
        transactions,
        transfers,
        adjustments,
        savingsGoals,
        savingsContributions,
        yearMonth: getLocalYearMonth(),
      }),
    [wallets, transactions, transfers, adjustments, savingsGoals, savingsContributions]
  );

  return (
    <FinanceContext.Provider
      value={{
        userId,
        email,
        profile,
        settings,
        wallets,
        categories,
        transactions,
        transfers,
        savingsGoals,
        savingsContributions,
        adjustments,
        budgets,
        recurringSchedules,
        paymentReminders,
        expectedIncomes,
        calendarEvents,
        receipts,
        notifications,
        calcHistory,
        portfolio,
        loading,
        isOnline,
        pendingSyncCount,
        syncError,
        refresh,
        syncNow,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  return useContext(FinanceContext);
}

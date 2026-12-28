import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Network from 'expo-network';
import {
  computePortfolioSummary,
  getLocalYearMonth,
  isValidLanguageCode,
  t as translate,
  type AppNotification,
  type BalanceAdjustment,
  type Budget,
  type CalculationHistoryItem,
  type Category,
  type ExpectedIncome,
  type LanguageCode,
  type PaymentReminder,
  type PortfolioSummary,
  type Receipt,
  type RecurringSchedule,
  type SavingsContribution,
  type SavingsGoal,
  type Transaction,
  type Transfer,
  type TranslationKey,
  type UserProfile,
  type Wallet,
} from '@tigomara/shared';
import { supabase } from './supabase';
import {
  deleteSyncItem,
  enqueueSync,
  getOnboardingDone,
  getSavedLanguage,
  listSyncQueue,
  loadCache,
  markSyncAttemptError,
  saveCache,
  saveLanguagePref,
  setOnboardingDone as persistOnboardingDone,
} from './localDb';

export interface MobileContextValue {
  ready: boolean;
  onboardingDone: boolean;
  completeOnboarding: (chosenLang: LanguageCode) => Promise<void>;
  lang: LanguageCode;
  setLanguage: (next: LanguageCode) => Promise<void>;
  t: (key: TranslationKey | string, params?: Record<string, string | number>) => string;
  userId: string | null;
  email: string | null;
  profile: UserProfile | null;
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
  receipts: Receipt[];
  notifications: AppNotification[];
  calcHistory: CalculationHistoryItem[];
  portfolio: PortfolioSummary;
  isOnline: boolean;
  pendingSyncCount: number;
  sessionExpired: boolean;
  refresh: () => Promise<void>;
  syncNow: () => Promise<void>;
  offlineWrite: (op: {
    operation: 'insert' | 'rpc';
    table_name: string;
    payload: Record<string, unknown>;
    idempotency_key: string;
  }) => Promise<{ queued: boolean; error?: string }>;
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

const MobileContext = createContext<MobileContextValue>({
  ready: false,
  onboardingDone: false,
  completeOnboarding: async () => {},
  lang: 'en',
  setLanguage: async () => {},
  t: (k, p) => translate('en', k, p),
  userId: null,
  email: null,
  profile: null,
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
  receipts: [],
  notifications: [],
  calcHistory: [],
  portfolio: emptyPortfolio,
  isOnline: true,
  pendingSyncCount: 0,
  sessionExpired: false,
  refresh: async () => {},
  syncNow: async () => {},
  offlineWrite: async () => ({ queued: false }),
});

const num = (v: unknown) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
};

export function MobileProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboardingDone, setOnboardingDoneState] = useState(false);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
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
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [calcHistory, setCalcHistory] = useState<CalculationHistoryItem[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [sessionExpired, setSessionExpired] = useState(false);

  const hydrateFromCache = useCallback(async (uid: string) => {
    const snap = await loadCache<Record<string, unknown>>(`snap_${uid}`);
    if (!snap) return;
    if (Array.isArray(snap.wallets)) setWallets(snap.wallets as Wallet[]);
    if (Array.isArray(snap.categories)) setCategories(snap.categories as Category[]);
    if (Array.isArray(snap.transactions)) setTransactions(snap.transactions as Transaction[]);
    if (Array.isArray(snap.transfers)) setTransfers(snap.transfers as Transfer[]);
    if (Array.isArray(snap.savingsGoals)) setSavingsGoals(snap.savingsGoals as SavingsGoal[]);
    if (Array.isArray(snap.savingsContributions)) setSavingsContributions(snap.savingsContributions as SavingsContribution[]);
    if (Array.isArray(snap.adjustments)) setAdjustments(snap.adjustments as BalanceAdjustment[]);
    if (Array.isArray(snap.budgets)) setBudgets(snap.budgets as Budget[]);
    if (Array.isArray(snap.paymentReminders)) setPaymentReminders(snap.paymentReminders as PaymentReminder[]);
    if (Array.isArray(snap.expectedIncomes)) setExpectedIncomes(snap.expectedIncomes as ExpectedIncome[]);
    if (Array.isArray(snap.receipts)) setReceipts(snap.receipts as Receipt[]);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const queue = await listSyncQueue();
      setPendingSyncCount(queue.length);
    } catch {
      setPendingSyncCount(0);
    }

    try {
      const net = await Network.getNetworkStateAsync();
      setIsOnline(Boolean(net.isConnected && net.isInternetReachable !== false));
    } catch {
      setIsOnline(true);
    }

    const { data: sessData } = await supabase.auth.getSession();
    const user = sessData?.session?.user;
    if (!user) {
      setUserId(null);
      setEmail(null);
      return;
    }

    setUserId(user.id);
    setEmail(user.email ?? null);
    setSessionExpired(false);

    try {
      const [
        profRes, setRes, walRes, catRes, txRes, trRes, goalRes, scRes,
        adjRes, budRes, recRes, remRes, expRes, rcpRes, notRes, calcRes,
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
        supabase.from('receipts').select('*').eq('user_id', user.id).eq('is_deleted', false).order('created_at', { ascending: false }),
        supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(100),
        supabase.from('calculation_history').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50),
      ]);

      const nextW = ((walRes.data ?? []) as Wallet[]).map((w) => ({ ...w, opening_balance: num(w.opening_balance) }));
      const nextTx = ((txRes.data ?? []) as Transaction[]).map((x) => ({ ...x, amount: num(x.amount) }));
      const nextTr = ((trRes.data ?? []) as Transfer[]).map((x) => ({ ...x, amount: num(x.amount) }));
      const nextG = ((goalRes.data ?? []) as SavingsGoal[]).map((x) => ({ ...x, target_amount: num(x.target_amount) }));
      const nextSc = ((scRes.data ?? []) as SavingsContribution[]).map((x) => ({ ...x, amount: num(x.amount) }));
      const nextAdj = ((adjRes.data ?? []) as BalanceAdjustment[]).map((x) => ({ ...x, amount_delta: num(x.amount_delta) }));
      const nextB = ((budRes.data ?? []) as Budget[]).map((x) => ({ ...x, amount: num(x.amount) }));
      const nextRec = ((recRes.data ?? []) as RecurringSchedule[]).map((x) => ({ ...x, amount: num(x.amount) }));
      const nextRem = ((remRes.data ?? []) as PaymentReminder[]).map((x) => ({ ...x, amount: num(x.amount), paid_amount: x.paid_amount !== null ? num(x.paid_amount) : null }));
      const nextExp = ((expRes.data ?? []) as ExpectedIncome[]).map((x) => ({ ...x, amount: num(x.amount) }));
      const nextRcp = ((rcpRes.data ?? []) as Receipt[]).map((x) => ({
        ...x,
        subtotal: x.subtotal !== null ? num(x.subtotal) : null,
        discount: num(x.discount),
        tax: num(x.tax),
        total_amount: x.total_amount !== null ? num(x.total_amount) : null,
      }));
      const nextCalc = ((calcRes.data ?? []) as CalculationHistoryItem[]).map((x) => ({ ...x, result: num(x.result) }));

      setProfile((profRes.data as UserProfile) ?? null);
      if (setRes.data && isValidLanguageCode((setRes.data as { language?: string }).language)) {
        const remoteLang = (setRes.data as { language: LanguageCode }).language;
        setLang(remoteLang);
        await saveLanguagePref(remoteLang);
      }

      setWallets(nextW);
      setCategories((catRes.data ?? []) as Category[]);
      setTransactions(nextTx);
      setTransfers(nextTr);
      setSavingsGoals(nextG);
      setSavingsContributions(nextSc);
      setAdjustments(nextAdj);
      setBudgets(nextB);
      setRecurringSchedules(nextRec);
      setPaymentReminders(nextRem);
      setExpectedIncomes(nextExp);
      setReceipts(nextRcp);
      setNotifications((notRes.data ?? []) as AppNotification[]);
      setCalcHistory(nextCalc);

      await saveCache(`snap_${user.id}`, {
        wallets: nextW,
        categories: catRes.data ?? [],
        transactions: nextTx,
        transfers: nextTr,
        savingsGoals: nextG,
        savingsContributions: nextSc,
        adjustments: nextAdj,
        budgets: nextB,
        paymentReminders: nextRem,
        expectedIncomes: nextExp,
        receipts: nextRcp,
      });
    } catch {
      await hydrateFromCache(user.id);
    }
  }, [hydrateFromCache]);

  const syncNow = useCallback(async () => {
    const queue = await listSyncQueue();
    if (!queue.length) {
      setPendingSyncCount(0);
      await refresh();
      return;
    }
    const { data: sessData } = await supabase.auth.getSession();
    if (!sessData?.session) {
      setSessionExpired(true);
      return; // Never discard queued offline records!
    }
    for (const item of queue) {
      try {
        const payload = JSON.parse(item.payload_json) as Record<string, unknown>;
        const res =
          item.operation === 'insert'
            ? await supabase.from(item.table_name).insert(payload)
            : await supabase.rpc(item.table_name, payload);
        if (!res.error || res.error.code === '23505') {
          await deleteSyncItem(item.id);
        } else if (res.error.code === 'PGRST301' || /jwt/i.test(res.error.message)) {
          setSessionExpired(true);
          break;
        } else {
          await markSyncAttemptError(item.id, item.attempts + 1, res.error.message, res.error.code === '23503');
        }
      } catch (e) {
        await markSyncAttemptError(item.id, item.attempts + 1, e instanceof Error ? e.message : 'Sync failed');
      }
    }
    const remaining = await listSyncQueue();
    setPendingSyncCount(remaining.length);
    await refresh();
  }, [refresh]);

  const offlineWrite = useCallback(
    async (op: {
      operation: 'insert' | 'rpc';
      table_name: string;
      payload: Record<string, unknown>;
      idempotency_key: string;
    }) => {
      try {
        const net = await Network.getNetworkStateAsync();
        const online = Boolean(net.isConnected && net.isInternetReachable !== false);
        setIsOnline(online);

        if (!online) {
          await enqueueSync(op);
          setPendingSyncCount((c) => c + 1);
          return { queued: true };
        }

        const res =
          op.operation === 'insert'
            ? await supabase.from(op.table_name).insert(op.payload)
            : await supabase.rpc(op.table_name, op.payload);

        if (res.error) {
          if (/network|fetch/i.test(res.error.message)) {
            await enqueueSync(op);
            setPendingSyncCount((c) => c + 1);
            return { queued: true };
          }
          return { queued: false, error: res.error.message };
        }
        await refresh();
        return { queued: false };
      } catch {
        await enqueueSync(op);
        setPendingSyncCount((c) => c + 1);
        return { queued: true };
      }
    },
    [refresh]
  );

  const setLanguage = useCallback(async (next: LanguageCode) => {
    setLang(next);
    try {
      await saveLanguagePref(next);
    } catch {
      // Keep selected language active in memory even if local storage write fails
    }
    if (userId) {
      Promise.resolve(
        supabase.from('user_settings').update({ language: next }).eq('user_id', userId)
      ).catch(() => undefined);
    }
  }, [userId]);

  const completeOnboarding = useCallback(async (chosenLang: LanguageCode) => {
    await setLanguage(chosenLang);
    await persistOnboardingDone();
    setOnboardingDoneState(true);
  }, [setLanguage]);

  useEffect(() => {
    (async () => {
      try {
        const savedLang = await getSavedLanguage();
        setLang(savedLang);
        const ob = await getOnboardingDone();
        setOnboardingDoneState(ob);
        await refresh();
      } catch {
        // Ensure app always exits splash/loading gate even if local storage/network errors
      } finally {
        setReady(true);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        setEmail(session.user.email ?? null);
        setSessionExpired(false);
        refresh().catch(() => undefined);
      } else {
        setUserId(null);
        setEmail(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refresh]);

  const t = useCallback(
    (key: TranslationKey | string, params?: Record<string, string | number>) => translate(lang, key, params),
    [lang]
  );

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
    <MobileContext.Provider
      value={{
        ready,
        onboardingDone,
        completeOnboarding,
        lang,
        setLanguage,
        t,
        userId,
        email,
        profile,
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
        receipts,
        notifications,
        calcHistory,
        portfolio,
        isOnline,
        pendingSyncCount,
        sessionExpired,
        refresh,
        syncNow,
        offlineWrite,
      }}
    >
      {children}
    </MobileContext.Provider>
  );
}

export function useMobile() {
  return useContext(MobileContext);
}

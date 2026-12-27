import type {
  BalanceAdjustment,
  Budget,
  BudgetWarningLevel,
  ComputedReminderStatus,
  ExpectedIncome,
  PaymentReminder,
  ReceiptExpenseMode,
  RecurrenceFrequency,
  RecurringSchedule,
  SavingsContribution,
  SavingsGoal,
  Transaction,
  Transfer,
  Wallet,
} from '../types/domain';
import { DEFAULT_TIMEZONE } from '../constants/defaults';

// Integer centavo math prevents IEEE-754 floating-point drift on Philippine Peso amounts.
export function toCentavos(amount: number): number {
  return Math.round((Number(amount) || 0) * 100);
}

export function fromCentavos(centavos: number): number {
  return Math.round(centavos) / 100;
}

export function roundPeso(amount: number): number {
  return fromCentavos(toCentavos(amount));
}

/**
 * Returns today's YYYY-MM-DD in Asia/Manila (or given timezone) without UTC drift.
 */
export function getLocalDateIso(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function getLocalYearMonth(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  return getLocalDateIso(date, timeZone).slice(0, 7);
}

export function extractDateIso(isoTimestamp: string, timeZone: string = DEFAULT_TIMEZONE): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoTimestamp)) return isoTimestamp;
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp.slice(0, 10);
  return getLocalDateIso(parsed, timeZone);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month1Based: number): number {
  const table = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return table[month1Based - 1] ?? 30;
}

export function parseDateParts(dateIso: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateIso.slice(0, 10).split('-').map(Number);
  return { year: y || 2026, month: m || 1, day: d || 1 };
}

export function formatDateParts(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function addDaysIso(dateIso: string, days: number): string {
  const { year, month, day } = parseDateParts(dateIso);
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return formatDateParts(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function addMonthsClampedIso(dateIso: string, months: number, anchorDay?: number | null): string {
  const { year, month, day } = parseDateParts(dateIso);
  const targetDay = anchorDay ?? day;
  const totalMonths = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12 + 12) % 12 + 1;
  const maxDay = daysInMonth(nextYear, nextMonth);
  return formatDateParts(nextYear, nextMonth, Math.min(targetDay, maxDay));
}

export function computeNextRecurringDate(
  schedule: Pick<RecurringSchedule, 'frequency' | 'interval_days' | 'anchor_day'>,
  fromDateIso: string
): string {
  switch (schedule.frequency as RecurrenceFrequency) {
    case 'daily':
      return addDaysIso(fromDateIso, 1);
    case 'weekly':
      return addDaysIso(fromDateIso, 7);
    case 'monthly':
      return addMonthsClampedIso(fromDateIso, 1, schedule.anchor_day);
    case 'quarterly':
      return addMonthsClampedIso(fromDateIso, 3, schedule.anchor_day);
    case 'yearly': {
      const { year, month, day } = parseDateParts(fromDateIso);
      const targetYear = year + 1;
      const targetDay = Math.min(schedule.anchor_day ?? day, daysInMonth(targetYear, month));
      return formatDateParts(targetYear, month, targetDay);
    }
    case 'custom':
      return addDaysIso(fromDateIso, Math.max(1, schedule.interval_days ?? 30));
    default:
      return addMonthsClampedIso(fromDateIso, 1, schedule.anchor_day);
  }
}

/**
 * Canonical Wallet Balance Formula (Rule 1, 2, 3, 8, 9, 10, 11, 12, 14, 15):
 * Opening + Confirmed Income - Confirmed Expenses + Transfers In - Transfers Out + Adjustments
 */
export function computeWalletBalance(
  wallet: Pick<Wallet, 'id' | 'opening_balance'>,
  transactions: Pick<Transaction, 'wallet_id' | 'kind' | 'amount' | 'status'>[],
  transfers: Pick<Transfer, 'source_wallet_id' | 'destination_wallet_id' | 'amount' | 'status'>[],
  adjustments: Pick<BalanceAdjustment, 'wallet_id' | 'amount_delta'>[]
): number {
  let cents = toCentavos(wallet.opening_balance);

  for (const tx of transactions) {
    if (tx.status !== 'confirmed' || tx.wallet_id !== wallet.id) continue;
    if (tx.kind === 'income') cents += toCentavos(tx.amount);
    else if (tx.kind === 'expense') cents -= toCentavos(tx.amount);
  }

  for (const tr of transfers) {
    if (tr.status !== 'confirmed') continue;
    if (tr.destination_wallet_id === wallet.id) cents += toCentavos(tr.amount);
    if (tr.source_wallet_id === wallet.id) cents -= toCentavos(tr.amount);
  }

  for (const adj of adjustments) {
    if (adj.wallet_id !== wallet.id) continue;
    cents += toCentavos(adj.amount_delta);
  }

  return fromCentavos(cents);
}

export function computeGoalSavedAmount(
  goal: Pick<SavingsGoal, 'id' | 'allocation_mode' | 'dedicated_wallet_id'>,
  contributions: Pick<SavingsContribution, 'goal_id' | 'entry_type' | 'amount'>[],
  walletBalances?: Map<string, number>
): number {
  if (goal.allocation_mode === 'dedicated_wallet' && goal.dedicated_wallet_id && walletBalances) {
    return roundPeso(walletBalances.get(goal.dedicated_wallet_id) ?? 0);
  }
  let cents = 0;
  for (const c of contributions) {
    if (c.goal_id !== goal.id) continue;
    if (c.entry_type === 'contribution') cents += toCentavos(c.amount);
    else if (c.entry_type === 'withdrawal') cents -= toCentavos(c.amount);
  }
  return fromCentavos(Math.max(0, cents));
}

export interface PortfolioSummary {
  totalBalance: number;
  reservedSavings: number;
  availableBalance: number;
  incomeThisMonth: number;
  expensesThisMonth: number;
  netThisMonth: number;
  savingsTotalTarget: number;
  savingsTotalSaved: number;
  savingsProgressPercent: number;
  walletBalances: Record<string, number>;
}

/**
 * Computes portfolio totals strictly enforcing Rule 19:
 * Dedicated savings wallet balances are counted ONCE in reservedSavings and NEVER subtracted twice.
 */
export function computePortfolioSummary(params: {
  wallets: Wallet[];
  transactions: Transaction[];
  transfers: Transfer[];
  adjustments: BalanceAdjustment[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
  yearMonth?: string;
}): PortfolioSummary {
  const activeMonth = params.yearMonth ?? getLocalYearMonth();
  const walletMap = new Map<string, number>();
  let totalCents = 0;
  let savingsWalletCents = 0;

  for (const w of params.wallets) {
    const bal = computeWalletBalance(w, params.transactions, params.transfers, params.adjustments);
    walletMap.set(w.id, bal);
    const balCents = toCentavos(bal);
    totalCents += balCents;
    if (w.wallet_type === 'savings') {
      savingsWalletCents += Math.max(0, balCents);
    }
  }

  // Track which savings wallets are already reserved via wallet_type === 'savings'
  const countedDedicatedWalletIds = new Set<string>(
    params.wallets.filter((w) => w.wallet_type === 'savings').map((w) => w.id)
  );

  let allocatedCents = 0;
  let totalTargetCents = 0;
  let totalGoalSavedCents = 0;

  for (const g of params.savingsGoals) {
    if (g.status === 'archived') continue;
    totalTargetCents += toCentavos(g.target_amount);
    const saved = computeGoalSavedAmount(g, params.savingsContributions, walletMap);
    const savedCents = toCentavos(saved);
    totalGoalSavedCents += Math.max(0, savedCents);

    if (g.allocation_mode === 'wallet_allocation') {
      allocatedCents += Math.max(0, savedCents);
    } else if (
      g.allocation_mode === 'dedicated_wallet' &&
      g.dedicated_wallet_id &&
      !countedDedicatedWalletIds.has(g.dedicated_wallet_id) &&
      walletMap.has(g.dedicated_wallet_id)
    ) {
      // Only add if that dedicated wallet wasn't already flagged wallet_type='savings'
      savingsWalletCents += Math.max(0, toCentavos(walletMap.get(g.dedicated_wallet_id) ?? 0));
      countedDedicatedWalletIds.add(g.dedicated_wallet_id);
    }
  }

  const reservedCents = savingsWalletCents + allocatedCents;
  const availableCents = totalCents - reservedCents;

  let incomeCents = 0;
  let expenseCents = 0;
  for (const tx of params.transactions) {
    if (tx.status !== 'confirmed') continue;
    const txYm = extractDateIso(tx.occurred_at).slice(0, 7);
    if (txYm !== activeMonth) continue;
    if (tx.kind === 'income') incomeCents += toCentavos(tx.amount);
    else if (tx.kind === 'expense') expenseCents += toCentavos(tx.amount);
  }

  const walletBalances: Record<string, number> = {};
  for (const [k, v] of walletMap.entries()) walletBalances[k] = v;

  return {
    totalBalance: fromCentavos(totalCents),
    reservedSavings: fromCentavos(reservedCents),
    availableBalance: fromCentavos(availableCents),
    incomeThisMonth: fromCentavos(incomeCents),
    expensesThisMonth: fromCentavos(expenseCents),
    netThisMonth: fromCentavos(incomeCents - expenseCents),
    savingsTotalTarget: fromCentavos(totalTargetCents),
    savingsTotalSaved: fromCentavos(totalGoalSavedCents),
    savingsProgressPercent:
      totalTargetCents > 0 ? Math.min(100, Math.round((totalGoalSavedCents / totalTargetCents) * 1000) / 10) : 0,
    walletBalances,
  };
}

export interface BudgetStatus {
  budgetId: string;
  limit: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  warningLevel: BudgetWarningLevel;
}

/**
 * Computes budget utilization using ONLY confirmed expenses (never transfers or savings allocations).
 */
export function computeBudgetStatus(
  budget: Pick<Budget, 'id' | 'category_id' | 'period' | 'amount' | 'year_month'>,
  transactions: Pick<Transaction, 'kind' | 'status' | 'category_id' | 'amount' | 'occurred_at'>[],
  timeZone: string = DEFAULT_TIMEZONE
): BudgetStatus {
  const limitCents = toCentavos(budget.amount);
  let spentCents = 0;

  for (const tx of transactions) {
    if (tx.status !== 'confirmed' || tx.kind !== 'expense') continue;
    if (budget.category_id && tx.category_id !== budget.category_id) continue;
    const txDate = extractDateIso(tx.occurred_at, timeZone);

    if (budget.period === 'yearly') {
      if (txDate.slice(0, 4) !== budget.year_month.slice(0, 4)) continue;
    } else if (budget.period === 'monthly') {
      if (txDate.slice(0, 7) !== budget.year_month) continue;
    } else if (budget.period === 'weekly') {
      const today = getLocalDateIso(new Date(), timeZone);
      const start = addDaysIso(today, -6);
      if (txDate < start || txDate > today) continue;
    }

    spentCents += toCentavos(tx.amount);
  }

  const percent = limitCents > 0 ? Math.round((spentCents / limitCents) * 1000) / 10 : 0;
  let warningLevel: BudgetWarningLevel = 'ok';
  if (spentCents > limitCents) warningLevel = 'exceeded';
  else if (spentCents === limitCents && limitCents > 0) warningLevel = 'reached_100';
  else if (percent >= 80) warningLevel = 'warning_80';

  return {
    budgetId: budget.id,
    limit: fromCentavos(limitCents),
    spent: fromCentavos(spentCents),
    remaining: fromCentavos(limitCents - spentCents),
    percentUsed: percent,
    warningLevel,
  };
}

export function computePaymentReminderStatus(
  reminder: Pick<PaymentReminder, 'status' | 'due_date'>,
  todayIso: string = getLocalDateIso()
): ComputedReminderStatus {
  if (reminder.status === 'paid') return 'paid';
  if (reminder.status === 'cancelled') return 'cancelled';
  if (reminder.due_date < todayIso) return 'overdue';
  if (reminder.due_date === todayIso) return 'due_today';
  return 'upcoming';
}

export interface ForecastResult {
  isEstimate: true;
  horizonDays: number;
  startAvailableBalance: number;
  totalExpectedIncome: number;
  totalUpcomingPayments: number;
  totalPlannedSavings: number;
  projectedEndBalance: number;
  startDate: string;
  endDate: string;
}

export function computeFinancialForecast(params: {
  availableBalance: number;
  expectedIncomes: Pick<ExpectedIncome, 'amount' | 'expected_date' | 'status'>[];
  paymentReminders: Pick<PaymentReminder, 'amount' | 'due_date' | 'status'>[];
  plannedSavingsAmount?: number;
  horizonDays?: number;
  todayIso?: string;
}): ForecastResult {
  const startDate = params.todayIso ?? getLocalDateIso();
  const horizonDays = params.horizonDays ?? 30;
  const endDate = addDaysIso(startDate, horizonDays);

  let expInCents = 0;
  for (const e of params.expectedIncomes) {
    if (e.status !== 'scheduled') continue;
    if (e.expected_date >= startDate && e.expected_date <= endDate) {
      expInCents += toCentavos(e.amount);
    }
  }

  let payCents = 0;
  for (const p of params.paymentReminders) {
    if (p.status !== 'upcoming') continue;
    if (p.due_date >= startDate && p.due_date <= endDate) {
      payCents += toCentavos(p.amount);
    }
  }

  const startCents = toCentavos(params.availableBalance);
  const saveCents = toCentavos(params.plannedSavingsAmount ?? 0);

  return {
    isEstimate: true,
    horizonDays,
    startAvailableBalance: fromCentavos(startCents),
    totalExpectedIncome: fromCentavos(expInCents),
    totalUpcomingPayments: fromCentavos(payCents),
    totalPlannedSavings: fromCentavos(saveCents),
    projectedEndBalance: fromCentavos(startCents + expInCents - payCents - saveCents),
    startDate,
    endDate,
  };
}

/**
 * Rule 18: Ensures itemized receipt expenses reconcile cleanly without double-counting the total.
 */
export function validateReceiptReconciliation(params: {
  mode: ReceiptExpenseMode;
  totalAmount: number;
  items: { line_total: number }[];
  discount?: number;
  tax?: number;
}): { ok: boolean; itemsSum: number; expectedNet: number; difference: number; errorCode?: string } {
  const totalCents = toCentavos(params.totalAmount);
  const discountCents = toCentavos(params.discount ?? 0);
  const taxCents = toCentavos(params.tax ?? 0);

  if (totalCents <= 0) {
    return { ok: false, itemsSum: 0, expectedNet: 0, difference: 0, errorCode: 'err_amount_positive' };
  }

  if (params.mode === 'total') {
    return { ok: true, itemsSum: 0, expectedNet: fromCentavos(totalCents), difference: 0 };
  }

  if (!params.items.length) {
    return { ok: false, itemsSum: 0, expectedNet: 0, difference: fromCentavos(totalCents), errorCode: 'err_receipt_items_required' };
  }

  const itemsCents = params.items.reduce((acc, it) => acc + toCentavos(it.line_total), 0);
  const diffDirect = Math.abs(itemsCents - totalCents);
  const diffAdjusted = Math.abs(itemsCents - discountCents + taxCents - totalCents);
  const bestDiff = Math.min(diffDirect, diffAdjusted);

  return {
    ok: bestDiff <= 5, // Allow up to 5 centavos rounding tolerance on PH receipts
    itemsSum: fromCentavos(itemsCents),
    expectedNet: fromCentavos(itemsCents - discountCents + taxCents),
    difference: fromCentavos(bestDiff),
    errorCode: bestDiff <= 5 ? undefined : 'err_receipt_reconcile_mismatch',
  };
}

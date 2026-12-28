import { describe, expect, it } from 'vitest';
import {
  ceb,
  computeBudgetStatus,
  computeFinancialForecast,
  computeNextRecurringDate,
  computePaymentReminderStatus,
  computePortfolioSummary,
  computeWalletBalance,
  en,
  evaluateExpression,
  fil,
  formatCurrencyPHP,
  formatDateLocalized,
  parsePhilippineReceipt,
  t,
  validateAmount,
  validateBalanceAdjustment,
  validateEmail,
  validatePassword,
  validateReceiptFileBytes,
  validateReceiptReconciliation,
  validateTransferInput,
  type BalanceAdjustment,
  type SavingsContribution,
  type SavingsGoal,
  type Transaction,
  type Transfer,
  type Wallet,
} from '../src/index';

const baseTime = '2026-12-10T08:00:00Z';

function makeWallet(overrides: Partial<Wallet>): Wallet {
  return {
    id: 'w1',
    user_id: 'u1',
    name: 'GCash',
    template_key: 'gcash',
    wallet_type: 'ewallet',
    opening_balance: 0,
    color: '#007DFE',
    icon: 'smartphone',
    is_default: false,
    is_archived: false,
    notes: null,
    idempotency_key: null,
    created_at: baseTime,
    updated_at: baseTime,
    ...overrides,
  };
}

function makeTx(overrides: Partial<Transaction>): Transaction {
  return {
    id: 'tx1',
    user_id: 'u1',
    wallet_id: 'w1',
    category_id: 'c-food',
    kind: 'expense',
    amount: 100,
    description: 'Lunch',
    notes: null,
    tags: [],
    occurred_at: '2026-12-15T12:00:00+08:00',
    receipt_id: null,
    receipt_item_id: null,
    payment_reminder_id: null,
    expected_income_id: null,
    recurring_schedule_id: null,
    status: 'confirmed',
    idempotency_key: null,
    created_at: baseTime,
    updated_at: baseTime,
    ...overrides,
  };
}

describe('Financial Engine — Mandatory Integrity Rules', () => {
  it('computes wallet balances accurately without floating-point drift', () => {
    const w = makeWallet({ id: 'w1', opening_balance: 1000.1 });
    const txs: Transaction[] = [
      makeTx({ id: 't1', kind: 'income', amount: 0.2, status: 'confirmed' }),
      makeTx({ id: 't2', kind: 'expense', amount: 250.15, status: 'confirmed' }),
      makeTx({ id: 't3', kind: 'expense', amount: 999, status: 'reversed' }),
      makeTx({ id: 't4', kind: 'income', amount: 500, status: 'archived' }),
    ];
    const transfers: Transfer[] = [
      {
        id: 'tr1', user_id: 'u1', source_wallet_id: 'w1', destination_wallet_id: 'w2',
        amount: 200, description: 'Move', notes: null, occurred_at: baseTime,
        status: 'confirmed', idempotency_key: null, created_at: baseTime, updated_at: baseTime,
      },
    ];
    const adjs: BalanceAdjustment[] = [
      { id: 'a1', user_id: 'u1', wallet_id: 'w1', amount_delta: 49.85, reason: 'Cash recount', occurred_at: baseTime, idempotency_key: null, created_at: baseTime },
    ];
    // 1000.10 + 0.20 - 250.15 - 200 + 49.85 = 600.00
    expect(computeWalletBalance(w, txs, transfers, adjs)).toBe(600);
  });

  it('keeps total balance unchanged on wallet-to-wallet transfers and never double-subtracts dedicated savings wallets (Rule 3 & Rule 19)', () => {
    const wallets: Wallet[] = [
      makeWallet({ id: 'w-gcash', name: 'GCash', opening_balance: 10000, wallet_type: 'ewallet' }),
      makeWallet({ id: 'w-maya-save', name: 'Maya Savings', opening_balance: 5000, wallet_type: 'savings' }),
    ];
    const transfers: Transfer[] = [
      {
        id: 'tr1', user_id: 'u1', source_wallet_id: 'w-gcash', destination_wallet_id: 'w-maya-save',
        amount: 2000, description: 'To savings', notes: null, occurred_at: '2026-12-12T10:00:00+08:00',
        status: 'confirmed', idempotency_key: null, created_at: baseTime, updated_at: baseTime,
      },
    ];
    const goals: SavingsGoal[] = [
      {
        id: 'g-emergency', user_id: 'u1', name: 'Emergency Fund', description: null,
        target_amount: 20000, target_date: null, icon: 'shield', color: '#D4AF63',
        allocation_mode: 'dedicated_wallet', dedicated_wallet_id: 'w-maya-save',
        status: 'active', idempotency_key: null, created_at: baseTime, updated_at: baseTime,
      },
      {
        id: 'g-laptop', user_id: 'u1', name: 'New Laptop', description: null,
        target_amount: 30000, target_date: null, icon: 'laptop', color: '#0EA5E9',
        allocation_mode: 'wallet_allocation', dedicated_wallet_id: null,
        status: 'active', idempotency_key: null, created_at: baseTime, updated_at: baseTime,
      },
    ];
    const contribs: SavingsContribution[] = [
      { id: 'sc1', user_id: 'u1', goal_id: 'g-laptop', wallet_id: 'w-gcash', entry_type: 'contribution', amount: 1500, notes: null, occurred_at: baseTime, idempotency_key: null, created_at: baseTime, updated_at: baseTime },
      { id: 'sc2', user_id: 'u1', goal_id: 'g-laptop', wallet_id: 'w-gcash', entry_type: 'withdrawal', amount: 500, notes: null, occurred_at: baseTime, idempotency_key: null, created_at: baseTime, updated_at: baseTime },
    ];

    const summary = computePortfolioSummary({
      wallets,
      transactions: [],
      transfers,
      adjustments: [],
      savingsGoals: goals,
      savingsContributions: contribs,
      yearMonth: '2026-12',
    });

    // Total must still be 15,000 (transfer didn't create/destroy money)
    expect(summary.totalBalance).toBe(15000);
    // GCash = 8,000; Maya Savings = 7,000 (dedicated wallet counted ONCE!) + Laptop allocation net 1,000 = 8,000 reserved
    expect(summary.reservedSavings).toBe(8000);
    // Available = 15,000 - 8,000 = 7,000
    expect(summary.availableBalance).toBe(7000);
    expect(summary.incomeThisMonth).toBe(0);
    expect(summary.expensesThisMonth).toBe(0);
  });

  it('computes budget warning levels using ONLY confirmed expenses', () => {
    const txs = [
      makeTx({ id: '1', kind: 'expense', amount: 800, status: 'confirmed' }),
      makeTx({ id: '2', kind: 'income', amount: 5000, status: 'confirmed' }),
      makeTx({ id: '3', kind: 'expense', amount: 500, status: 'reversed' }),
    ];
    const b80 = computeBudgetStatus({ id: 'b1', category_id: 'c-food', period: 'monthly', amount: 1000, year_month: '2026-12' }, txs);
    expect(b80.warningLevel).toBe('warning_80');
    expect(b80.remaining).toBe(200);

    const b100 = computeBudgetStatus({ id: 'b2', category_id: 'c-food', period: 'monthly', amount: 800, year_month: '2026-12' }, txs);
    expect(b100.warningLevel).toBe('reached_100');

    const bOver = computeBudgetStatus({ id: 'b3', category_id: 'c-food', period: 'monthly', amount: 700, year_month: '2026-12' }, txs);
    expect(bOver.warningLevel).toBe('exceeded');
  });

  it('clamps recurring month-end and leap-year dates accurately', () => {
    expect(computeNextRecurringDate({ frequency: 'monthly', interval_days: null, anchor_day: 31 }, '2024-01-31')).toBe('2024-02-29');
    expect(computeNextRecurringDate({ frequency: 'monthly', interval_days: null, anchor_day: 31 }, '2025-01-31')).toBe('2025-02-28');
    expect(computeNextRecurringDate({ frequency: 'monthly', interval_days: null, anchor_day: 31 }, '2025-02-28')).toBe('2025-03-31');
    expect(computeNextRecurringDate({ frequency: 'yearly', interval_days: null, anchor_day: 29 }, '2024-02-29')).toBe('2025-02-28');
    expect(computeNextRecurringDate({ frequency: 'quarterly', interval_days: null, anchor_day: 30 }, '2026-11-30')).toBe('2027-02-28');
    expect(computeNextRecurringDate({ frequency: 'custom', interval_days: 15, anchor_day: null }, '2026-12-20')).toBe('2027-01-04');
  });

  it('computes payment reminder statuses and forecast estimates accurately', () => {
    expect(computePaymentReminderStatus({ status: 'upcoming', due_date: '2026-12-20' }, '2026-12-27')).toBe('overdue');
    expect(computePaymentReminderStatus({ status: 'upcoming', due_date: '2026-12-27' }, '2026-12-27')).toBe('due_today');
    expect(computePaymentReminderStatus({ status: 'upcoming', due_date: '2026-12-30' }, '2026-12-27')).toBe('upcoming');
    expect(computePaymentReminderStatus({ status: 'paid', due_date: '2026-12-20' }, '2026-12-27')).toBe('paid');

    const forecast = computeFinancialForecast({
      availableBalance: 5000,
      expectedIncomes: [
        { amount: 15000, expected_date: '2026-12-30', status: 'scheduled' },
        { amount: 9000, expected_date: '2026-12-28', status: 'confirmed' }, // excluded!
      ],
      paymentReminders: [
        { amount: 3200, due_date: '2027-01-05', status: 'upcoming' },
        { amount: 1000, due_date: '2027-01-02', status: 'paid' }, // excluded!
      ],
      plannedSavingsAmount: 2000,
      horizonDays: 30,
      todayIso: '2026-12-27',
    });
    expect(forecast.isEstimate).toBe(true);
    expect(forecast.projectedEndBalance).toBe(14800);
  });

  it('validates receipt reconciliation (Rule 18: no double counting)', () => {
    expect(validateReceiptReconciliation({
      mode: 'itemized',
      totalAmount: 250,
      items: [{ line_total: 150 }, { line_total: 100 }],
    }).ok).toBe(true);

    expect(validateReceiptReconciliation({
      mode: 'itemized',
      totalAmount: 500,
      items: [{ line_total: 150 }, { line_total: 100 }],
    }).ok).toBe(false);
  });
});

describe('Safe Mathematical Financial Calculator', () => {
  it('handles precedence, parentheses, decimals, unary minus, and percentages', () => {
    expect(evaluateExpression('2 + 3 * 4').value).toBe(14);
    expect(evaluateExpression('(2 + 3) * 4').value).toBe(20);
    expect(evaluateExpression('500 + 12%').value).toBe(560);
    expect(evaluateExpression('200 - 10%').value).toBe(180);
    expect(evaluateExpression('100 * 15%').value).toBe(15);
    expect(evaluateExpression('50%').value).toBe(0.5);
    expect(evaluateExpression('₱1,250.50 + 49.50').value).toBe(1300);
    expect(evaluateExpression('-50 + 120').value).toBe(70);
    expect(evaluateExpression('2(3 + 4)').value).toBe(14);
  });

  it('rejects division by zero, unbalanced parentheses, and unsafe strings', () => {
    expect(evaluateExpression('10 / 0').errorCode).toBe('calc_div_zero');
    expect(evaluateExpression('(10 + 2').errorCode).toBe('calc_unbalanced_parens');
    expect(evaluateExpression('alert(1)').errorCode).toBe('calc_invalid');
    expect(evaluateExpression('99999999999999').errorCode).toBe('calc_overflow');
  });
});

describe('Philippine Receipt OCR Parser', () => {
  it('extracts merchant, OR number, date, items, VAT, payment method, and total from PH receipt', () => {
    const sample = [
      { text: 'OFFICIAL RECEIPT', confidence: 0.98 },
      { text: 'JOLLIBEE FOODS CORP', confidence: 0.96 },
      { text: 'Osmena Blvd, Cebu City', confidence: 0.91 },
      { text: 'OR NO: 001928374', confidence: 0.93 },
      { text: 'Date: 12/27/2026 12:35 PM', confidence: 0.95 },
      { text: '2 x Chickenjoy Solo 198.00', confidence: 0.94 },
      { text: 'Peach Mango Pie 48.00', confidence: 0.92 },
      { text: 'SUBTOTAL 246.00', confidence: 0.95 },
      { text: 'VAT AMOUNT 26.36', confidence: 0.90 },
      { text: 'GRAND TOTAL ₱246.00', confidence: 0.99 },
      { text: 'GCASH 246.00', confidence: 0.97 },
    ];
    const parsed = parsePhilippineReceipt(sample);
    expect(parsed.merchant_name).toBe('JOLLIBEE FOODS CORP');
    expect(parsed.receipt_number).toBe('001928374');
    expect(parsed.receipt_date).toBe('2026-12-27');
    expect(parsed.receipt_time).toBe('12:35 PM');
    expect(parsed.total_amount).toBe(246);
    expect(parsed.tax).toBe(26.36);
    expect(parsed.payment_method).toBe('GCash');
    expect(parsed.items.length).toBe(2);
    expect(parsed.warnings).not.toContain('missing_total');
  });

  it('extracts split-line total amounts from Philippine thermal receipts', () => {
    const splitReceipt = [
      { text: 'SARI-SARI EXPRESS', confidence: 0.94 },
      { text: 'OR#: 009182', confidence: 0.91 },
      { text: 'Date: 12/28/2026', confidence: 0.92 },
      { text: '2 x Rice 1kg 124.00', confidence: 0.93 },
      { text: 'Eggs 1 doz 122.00', confidence: 0.92 },
      { text: 'TOTAL DUE', confidence: 0.97 },
      { text: 'PHP 246.00', confidence: 0.98 },
    ];
    const parsed = parsePhilippineReceipt(splitReceipt);
    expect(parsed.total_amount).toBe(246);
    expect(parsed.warnings).not.toContain('missing_total');
    expect(parsed.items.some((it) => /^php$/i.test(it.name))).toBe(false);
    expect(parsed.items.length).toBe(2);
  });

  it('never silently invents missing total and warns on sparse blurry receipts', () => {
    const blurry = parsePhilippineReceipt([{ text: 'blurred', confidence: 0.31 }]);
    expect(blurry.total_amount).toBeNull();
    expect(blurry.receipt_date).toBeNull();
    expect(blurry.warnings).toContain('missing_total');
    expect(blurry.warnings).toContain('low_confidence');
    expect(blurry.warnings).toContain('sparse_text');
  });
});

describe('Validation & Magic-Byte Upload Security', () => {
  it('validates amounts, emails, passwords, transfers, and adjustments', () => {
    expect(validateAmount('1,234.56').value).toBe(1234.56);
    expect(validateAmount('10.123').ok).toBe(false);
    expect(validateAmount('NaN').ok).toBe(false);
    expect(validateEmail('juan@tigomara.ph').ok).toBe(true);
    expect(validateEmail('bad-email').ok).toBe(false);
    expect(validatePassword('Strong123').ok).toBe(true);
    expect(validatePassword('short').ok).toBe(false);
    expect(validateTransferInput({ sourceWalletId: 'a', destinationWalletId: 'a', amount: 100 }).errorCode).toBe('err_transfer_same_wallet');
    expect(validateBalanceAdjustment({ amountDelta: 50, reason: 'ok' }).errorCode).toBe('err_adjustment_reason_required');
  });

  it('accepts valid JPEG/PNG/WebP magic bytes and rejects spoofed HTML/SVG/EXE payloads', () => {
    expect(validateReceiptFileBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])).detectedMime).toBe('image/jpeg');
    expect(validateReceiptFileBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])).detectedMime).toBe('image/png');
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    expect(validateReceiptFileBytes(webp).detectedMime).toBe('image/webp');
    // Fake JPEG containing <script>
    const htmlBytes = Uint8Array.from(Array.from('<script>alert(1)</script>'), (c) => c.charCodeAt(0));
    expect(validateReceiptFileBytes(htmlBytes, 'image/jpeg').ok).toBe(false);
  });
});

describe('Trilingual i18n (English / Filipino / Bisaya)', () => {
  it('has 100% key parity across en, fil, and ceb with zero empty translations', () => {
    const enKeys = Object.keys(en);
    expect(Object.keys(fil).sort()).toEqual(enKeys.sort());
    expect(Object.keys(ceb).sort()).toEqual(enKeys.sort());
    for (const k of enKeys) {
      expect(en[k as keyof typeof en].trim().length).toBeGreaterThan(0);
      expect(fil[k as keyof typeof fil].trim().length).toBeGreaterThan(0);
      expect(ceb[k as keyof typeof ceb].trim().length).toBeGreaterThan(0);
    }
  });

  it('formats PHP currency, localized Cebuano/Filipino dates, and safely falls back without raw keys', () => {
    expect(t('en', 'brand_tagline')).toBe('Every Peso Has a Purpose.');
    expect(t('fil', 'brand_tagline')).toBe('Bawat Piso ay May Layunin.');
    expect(t('ceb', 'brand_tagline')).toBe('Kada Piso May Katuyoan.');
    expect(t('ceb', 'non_existent_key_xyz')).toBe('');
    expect(formatCurrencyPHP(12345.5, 'en')).toBe('₱12,345.50');
    expect(formatCurrencyPHP(-40, 'en')).toBe('-₱40.00');
    expect(formatDateLocalized('2026-12-27', 'ceb', 'medium')).toBe('Dis 27, 2026');
    expect(formatDateLocalized('2026-02-14', 'fil', 'monthYear')).toBe('Pebrero 2026');
  });
});

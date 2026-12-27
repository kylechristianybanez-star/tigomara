declare const brandColors: {
    readonly obsidian: "#111215";
    readonly obsidianSoft: "#181A1F";
    readonly obsidianCard: "#1F222A";
    readonly obsidianBorder: "#2D313B";
    readonly gold: "#D4AF63";
    readonly goldHighlight: "#E6C983";
    readonly goldSoft: "#F5E9C8";
    readonly bronze: "#8C6A3E";
    readonly bronzeDark: "#6B4F2C";
    readonly ivory: "#FAF8F4";
    readonly warmGray: "#F2EFE9";
    readonly slate: "#6B707C";
    readonly slateLight: "#9CA3AF";
    readonly charcoalText: "#1A1C22";
    readonly white: "#FFFFFF";
    readonly success: "#15803D";
    readonly successSoft: "#DCFCE7";
    readonly warning: "#B45309";
    readonly warningSoft: "#FEF3C7";
    readonly danger: "#B91C1C";
    readonly dangerSoft: "#FEE2E2";
    readonly info: "#1D4ED8";
    readonly infoSoft: "#DBEAFE";
};
declare const lightTheme: {
    readonly background: "#FAF8F4";
    readonly surface: "#FFFFFF";
    readonly surfaceAlt: "#F2EFE9";
    readonly border: "#E5E1D8";
    readonly text: "#1A1C22";
    readonly textSecondary: "#6B707C";
    readonly primary: "#111215";
    readonly primaryText: "#FAF8F4";
    readonly accent: "#D4AF63";
    readonly accentStrong: "#8C6A3E";
    readonly accentSoft: "#F5E9C8";
    readonly income: "#15803D";
    readonly expense: "#B91C1C";
    readonly transfer: "#1D4ED8";
    readonly savings: "#8C6A3E";
    readonly warning: "#B45309";
    readonly danger: "#B91C1C";
    readonly success: "#15803D";
};
declare const darkTheme: {
    readonly background: "#111215";
    readonly surface: "#181A1F";
    readonly surfaceAlt: "#1F222A";
    readonly border: "#2D313B";
    readonly text: "#FAF8F4";
    readonly textSecondary: "#A4A9B6";
    readonly primary: "#D4AF63";
    readonly primaryText: "#111215";
    readonly accent: "#E6C983";
    readonly accentStrong: "#D4AF63";
    readonly accentSoft: "#2E2617";
    readonly income: "#4ADE80";
    readonly expense: "#F87171";
    readonly transfer: "#60A5FA";
    readonly savings: "#E6C983";
    readonly warning: "#FBBF24";
    readonly danger: "#F87171";
    readonly success: "#4ADE80";
};
declare const spacing: {
    readonly xs: 4;
    readonly sm: 8;
    readonly md: 12;
    readonly lg: 16;
    readonly xl: 20;
    readonly '2xl': 24;
    readonly '3xl': 32;
    readonly '4xl': 40;
    readonly '5xl': 48;
};
declare const radii: {
    readonly sm: 8;
    readonly md: 12;
    readonly lg: 16;
    readonly xl: 20;
    readonly '2xl': 24;
    readonly pill: 999;
};
declare const typography: {
    readonly display: {
        readonly size: 32;
        readonly lineHeight: 38;
        readonly weight: "700";
    };
    readonly h1: {
        readonly size: 26;
        readonly lineHeight: 32;
        readonly weight: "700";
    };
    readonly h2: {
        readonly size: 20;
        readonly lineHeight: 26;
        readonly weight: "700";
    };
    readonly h3: {
        readonly size: 17;
        readonly lineHeight: 22;
        readonly weight: "600";
    };
    readonly body: {
        readonly size: 15;
        readonly lineHeight: 22;
        readonly weight: "400";
    };
    readonly bodyMedium: {
        readonly size: 15;
        readonly lineHeight: 22;
        readonly weight: "500";
    };
    readonly caption: {
        readonly size: 13;
        readonly lineHeight: 18;
        readonly weight: "500";
    };
    readonly micro: {
        readonly size: 11;
        readonly lineHeight: 14;
        readonly weight: "600";
    };
};

type LanguageCode = 'en' | 'fil' | 'ceb';
type ThemePreference = 'light' | 'dark' | 'system';
type WalletTemplateKey = 'gcash' | 'maya' | 'gotyme' | 'seabank' | 'bpi' | 'bdo' | 'unionbank' | 'coinsph' | 'cash' | 'custom';
type WalletType = 'general' | 'ewallet' | 'bank' | 'cash' | 'savings';
type CategoryKind = 'expense' | 'income';
type TransactionKind = 'expense' | 'income';
type TransactionStatus = 'confirmed' | 'archived' | 'reversed';
type TransferStatus = 'confirmed' | 'reversed';
type AllocationMode = 'wallet_allocation' | 'dedicated_wallet';
type GoalStatus = 'active' | 'completed' | 'archived';
type ContributionType = 'contribution' | 'withdrawal';
type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';
type BudgetWarningLevel = 'ok' | 'warning_80' | 'reached_100' | 'exceeded';
type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
type ReminderRecurrence = 'none' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
type PaymentType = 'electricity' | 'water' | 'internet' | 'rent' | 'tuition' | 'loans' | 'installments' | 'credit_cards' | 'subscriptions' | 'insurance' | 'custom';
type StoredReminderStatus = 'upcoming' | 'paid' | 'cancelled';
type ComputedReminderStatus = 'upcoming' | 'due_today' | 'overdue' | 'paid' | 'cancelled';
type ExpectedIncomeStatus = 'scheduled' | 'confirmed' | 'cancelled';
type ReceiptExpenseMode = 'total' | 'itemized';
type OcrEngine = 'mlkit_android' | 'tesseract_web' | 'manual';
type CalcHandoffTarget = 'expense' | 'income' | 'savings' | 'opening_balance' | 'adjustment' | 'transfer';
interface UserProfile {
    id: string;
    user_id: string;
    email: string | null;
    full_name: string;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
}
interface UserSettings {
    id: string;
    user_id: string;
    language: LanguageCode;
    theme: ThemePreference;
    currency: 'PHP';
    default_wallet_id: string | null;
    notifications_enabled: boolean;
    budget_alerts_enabled: boolean;
    reminder_lead_days: number[];
    onboarding_completed: boolean;
    created_at: string;
    updated_at: string;
}
interface Wallet {
    id: string;
    user_id: string;
    name: string;
    template_key: WalletTemplateKey;
    wallet_type: WalletType;
    opening_balance: number;
    color: string;
    icon: string;
    is_default: boolean;
    is_archived: boolean;
    notes: string | null;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface Category {
    id: string;
    user_id: string;
    slug: string | null;
    name: string;
    kind: CategoryKind;
    icon: string;
    color: string;
    is_system: boolean;
    is_archived: boolean;
    created_at: string;
    updated_at: string;
}
interface Transaction {
    id: string;
    user_id: string;
    wallet_id: string;
    category_id: string | null;
    kind: TransactionKind;
    amount: number;
    description: string;
    notes: string | null;
    tags: string[];
    occurred_at: string;
    receipt_id: string | null;
    receipt_item_id: string | null;
    payment_reminder_id: string | null;
    expected_income_id: string | null;
    recurring_schedule_id: string | null;
    status: TransactionStatus;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface Transfer {
    id: string;
    user_id: string;
    source_wallet_id: string;
    destination_wallet_id: string;
    amount: number;
    description: string;
    notes: string | null;
    occurred_at: string;
    status: TransferStatus;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface SavingsGoal {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    target_amount: number;
    target_date: string | null;
    icon: string;
    color: string;
    allocation_mode: AllocationMode;
    dedicated_wallet_id: string | null;
    status: GoalStatus;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface SavingsContribution {
    id: string;
    user_id: string;
    goal_id: string;
    wallet_id: string | null;
    entry_type: ContributionType;
    amount: number;
    notes: string | null;
    occurred_at: string;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface BalanceAdjustment {
    id: string;
    user_id: string;
    wallet_id: string;
    amount_delta: number;
    reason: string;
    occurred_at: string;
    idempotency_key: string | null;
    created_at: string;
}
interface Budget {
    id: string;
    user_id: string;
    name: string;
    category_id: string | null;
    period: BudgetPeriod;
    amount: number;
    year_month: string;
    alert_threshold_80: boolean;
    alert_threshold_100: boolean;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}
interface RecurringSchedule {
    id: string;
    user_id: string;
    title: string;
    schedule_kind: 'expense' | 'income' | 'payment' | 'savings';
    amount: number;
    wallet_id: string | null;
    category_id: string | null;
    frequency: RecurrenceFrequency;
    interval_days: number | null;
    start_date: string;
    end_date: string | null;
    next_due_date: string;
    anchor_day: number | null;
    last_generated_date: string | null;
    notes: string | null;
    is_active: boolean;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface PaymentReminder {
    id: string;
    user_id: string;
    name: string;
    payment_type: PaymentType;
    amount: number;
    category_id: string | null;
    preferred_wallet_id: string | null;
    due_date: string;
    recurrence: ReminderRecurrence;
    reminder_offsets_days: number[];
    custom_reminder_at: string | null;
    status: StoredReminderStatus;
    paid_at: string | null;
    paid_amount: number | null;
    paid_wallet_id: string | null;
    recurring_schedule_id: string | null;
    notes: string | null;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface ExpectedIncome {
    id: string;
    user_id: string;
    title: string;
    amount: number;
    category_id: string | null;
    destination_wallet_id: string | null;
    expected_date: string;
    recurrence: ReminderRecurrence;
    status: ExpectedIncomeStatus;
    confirmed_at: string | null;
    recurring_schedule_id: string | null;
    notes: string | null;
    idempotency_key: string | null;
    created_at: string;
    updated_at: string;
}
interface CalendarEvent {
    id: string;
    user_id: string;
    title: string;
    event_date: string;
    event_time: string | null;
    event_type: 'custom' | 'reminder' | 'goal_milestone' | 'financial_review';
    amount: number | null;
    notes: string | null;
    related_entity_type: string | null;
    related_entity_id: string | null;
    created_at: string;
    updated_at: string;
}
interface Receipt {
    id: string;
    user_id: string;
    storage_path: string | null;
    file_mime: 'image/jpeg' | 'image/png' | 'image/webp' | null;
    file_size_bytes: number | null;
    merchant_name: string | null;
    merchant_address: string | null;
    receipt_number: string | null;
    receipt_date: string | null;
    receipt_time: string | null;
    subtotal: number | null;
    discount: number;
    tax: number;
    total_amount: number | null;
    payment_method: string | null;
    expense_mode: ReceiptExpenseMode;
    confidence_score: number | null;
    fingerprint: string | null;
    raw_ocr_text: string | null;
    idempotency_key: string | null;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
}
interface ReceiptItem {
    id: string;
    user_id: string;
    receipt_id: string;
    name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
    category_id: string | null;
    sort_order: number;
    created_at: string;
    updated_at: string;
}
interface OcrScanRecord {
    id: string;
    user_id: string;
    receipt_id: string | null;
    engine: OcrEngine;
    processing_ms: number | null;
    overall_confidence: number | null;
    warnings: string[];
    status: 'pending' | 'completed' | 'failed' | 'confirmed' | 'discarded';
    error_message: string | null;
    created_at: string;
    updated_at: string;
}
interface AppNotification {
    id: string;
    user_id: string;
    title: string;
    body: string;
    notification_type: 'payment_reminder' | 'budget_alert' | 'sync_alert' | 'system' | 'goal';
    is_read: boolean;
    related_entity_type: string | null;
    related_entity_id: string | null;
    scheduled_for: string | null;
    created_at: string;
}
interface CalculationHistoryItem {
    id: string;
    user_id: string;
    expression: string;
    result: number;
    label: string | null;
    used_as: CalcHandoffTarget | null;
    created_at: string;
}
interface AuditLog {
    id: string;
    user_id: string;
    action: string;
    entity_type: string;
    entity_id: string | null;
    metadata: Record<string, unknown>;
    created_at: string;
}
interface SyncQueueItem {
    id: string;
    operation: 'insert' | 'update' | 'delete' | 'rpc';
    table_name: string;
    payload_json: string;
    idempotency_key: string;
    attempts: number;
    last_error: string | null;
    status: 'pending' | 'syncing' | 'conflict' | 'failed';
    created_at: string;
}

interface WalletTemplate {
    key: WalletTemplateKey;
    label: string;
    defaultType: WalletType;
    color: string;
    icon: string;
    manualOnly: true;
}
declare const WALLET_TEMPLATES: WalletTemplate[];
interface DefaultCategorySpec {
    slug: string;
    name: string;
    kind: 'expense' | 'income';
    icon: string;
    color: string;
}
declare const DEFAULT_EXPENSE_CATEGORIES: DefaultCategorySpec[];
declare const DEFAULT_INCOME_CATEGORIES: DefaultCategorySpec[];
declare const PAYMENT_TYPES: {
    key: PaymentType;
    icon: string;
}[];
declare const REMINDER_LEAD_OPTIONS: readonly [7, 3, 1, 0];
declare const MAX_MONETARY_AMOUNT = 999999999.99;
declare const MAX_RECEIPT_BYTES: number;
declare const ALLOWED_RECEIPT_MIMES: readonly ["image/jpeg", "image/png", "image/webp"];
declare const DEFAULT_TIMEZONE = "Asia/Manila";

interface ValidationResult<T = number> {
    ok: boolean;
    value?: T;
    errorCode?: string;
}
declare function validateAmount(raw: string | number, options?: {
    allowZero?: boolean;
    allowNegative?: boolean;
    max?: number;
}): ValidationResult<number>;
declare function validateEmail(email: string): ValidationResult<string>;
declare function validatePassword(password: string): ValidationResult<string>;
declare function validateTransferInput(params: {
    sourceWalletId: string;
    destinationWalletId: string;
    amount: string | number;
    sourceArchived?: boolean;
    destinationArchived?: boolean;
}): ValidationResult<{
    amount: number;
}>;
declare function validateBalanceAdjustment(params: {
    amountDelta: string | number;
    reason: string;
}): ValidationResult<{
    amountDelta: number;
    reason: string;
}>;
interface FileByteCheckResult {
    ok: boolean;
    detectedMime?: 'image/jpeg' | 'image/png' | 'image/webp';
    errorCode?: string;
}
/**
 * Validates actual file magic bytes (prevents spoofed executables, HTML, or SVG uploads).
 */
declare function validateReceiptFileBytes(bytes: Uint8Array, declaredMime?: string | null, maxBytes?: number): FileByteCheckResult;

declare function toCentavos(amount: number): number;
declare function fromCentavos(centavos: number): number;
declare function roundPeso(amount: number): number;
/**
 * Returns today's YYYY-MM-DD in Asia/Manila (or given timezone) without UTC drift.
 */
declare function getLocalDateIso(date?: Date, timeZone?: string): string;
declare function getLocalYearMonth(date?: Date, timeZone?: string): string;
declare function extractDateIso(isoTimestamp: string, timeZone?: string): string;
declare function isLeapYear(year: number): boolean;
declare function daysInMonth(year: number, month1Based: number): number;
declare function parseDateParts(dateIso: string): {
    year: number;
    month: number;
    day: number;
};
declare function formatDateParts(year: number, month: number, day: number): string;
declare function addDaysIso(dateIso: string, days: number): string;
declare function addMonthsClampedIso(dateIso: string, months: number, anchorDay?: number | null): string;
declare function computeNextRecurringDate(schedule: Pick<RecurringSchedule, 'frequency' | 'interval_days' | 'anchor_day'>, fromDateIso: string): string;
/**
 * Canonical Wallet Balance Formula (Rule 1, 2, 3, 8, 9, 10, 11, 12, 14, 15):
 * Opening + Confirmed Income - Confirmed Expenses + Transfers In - Transfers Out + Adjustments
 */
declare function computeWalletBalance(wallet: Pick<Wallet, 'id' | 'opening_balance'>, transactions: Pick<Transaction, 'wallet_id' | 'kind' | 'amount' | 'status'>[], transfers: Pick<Transfer, 'source_wallet_id' | 'destination_wallet_id' | 'amount' | 'status'>[], adjustments: Pick<BalanceAdjustment, 'wallet_id' | 'amount_delta'>[]): number;
declare function computeGoalSavedAmount(goal: Pick<SavingsGoal, 'id' | 'allocation_mode' | 'dedicated_wallet_id'>, contributions: Pick<SavingsContribution, 'goal_id' | 'entry_type' | 'amount'>[], walletBalances?: Map<string, number>): number;
interface PortfolioSummary {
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
declare function computePortfolioSummary(params: {
    wallets: Wallet[];
    transactions: Transaction[];
    transfers: Transfer[];
    adjustments: BalanceAdjustment[];
    savingsGoals: SavingsGoal[];
    savingsContributions: SavingsContribution[];
    yearMonth?: string;
}): PortfolioSummary;
interface BudgetStatus {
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
declare function computeBudgetStatus(budget: Pick<Budget, 'id' | 'category_id' | 'period' | 'amount' | 'year_month'>, transactions: Pick<Transaction, 'kind' | 'status' | 'category_id' | 'amount' | 'occurred_at'>[], timeZone?: string): BudgetStatus;
declare function computePaymentReminderStatus(reminder: Pick<PaymentReminder, 'status' | 'due_date'>, todayIso?: string): ComputedReminderStatus;
interface ForecastResult {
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
declare function computeFinancialForecast(params: {
    availableBalance: number;
    expectedIncomes: Pick<ExpectedIncome, 'amount' | 'expected_date' | 'status'>[];
    paymentReminders: Pick<PaymentReminder, 'amount' | 'due_date' | 'status'>[];
    plannedSavingsAmount?: number;
    horizonDays?: number;
    todayIso?: string;
}): ForecastResult;
/**
 * Rule 18: Ensures itemized receipt expenses reconcile cleanly without double-counting the total.
 */
declare function validateReceiptReconciliation(params: {
    mode: ReceiptExpenseMode;
    totalAmount: number;
    items: {
        line_total: number;
    }[];
    discount?: number;
    tax?: number;
}): {
    ok: boolean;
    itemsSum: number;
    expectedNet: number;
    difference: number;
    errorCode?: string;
};

interface CalcResult {
    ok: boolean;
    value?: number;
    formatted?: string;
    errorCode?: 'calc_empty' | 'calc_invalid' | 'calc_div_zero' | 'calc_overflow' | 'calc_unbalanced_parens';
}
/**
 * Safe recursive-descent expression parser (NEVER uses eval() or Function()).
 * Handles precedence, parentheses, unary +/-, decimals, and finance percentages:
 *   - `500 + 12%` => 560
 *   - `200 - 10%` => 180
 *   - `100 * 15%` => 15
 *   - `50%` => 0.5
 */
declare function evaluateExpression(raw: string): CalcResult;

interface OcrInputLine {
    text: string;
    confidence?: number;
}
interface ParsedReceiptItem {
    name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
    confidence: number;
}
type ReceiptWarningCode = 'missing_total' | 'missing_merchant' | 'missing_date' | 'low_confidence' | 'sparse_text' | 'items_total_mismatch';
interface ParsedReceipt {
    merchant_name: string | null;
    merchant_address: string | null;
    receipt_number: string | null;
    receipt_date: string | null;
    receipt_time: string | null;
    subtotal: number | null;
    discount: number;
    tax: number;
    total_amount: number | null;
    payment_method: string | null;
    items: ParsedReceiptItem[];
    overall_confidence: number;
    field_confidence: {
        merchant: number;
        date: number;
        total: number;
        receipt_number: number;
    };
    warnings: ReceiptWarningCode[];
    fingerprint: string;
    raw_text: string;
}
declare function buildReceiptFingerprint(merchant: string | null, date: string | null, total: number | null, receiptNumber: string | null): string;
/**
 * Parses raw OCR lines from Google ML Kit (Android) or Tesseract.js (Web).
 * Optimized for Philippine Peso (₱ / PHP) and standard BIR/PH receipt formats.
 * Never silently invents missing monetary totals or dates.
 */
declare function parsePhilippineReceipt(lines: OcrInputLine[], fallbackRawText?: string): ParsedReceipt;

declare const en: {
    brand_name: string;
    brand_tagline: string;
    brand_support_msg: string;
    brand_origin_note: string;
    lang_label: string;
    lang_en: string;
    lang_fil: string;
    lang_ceb: string;
    action_save: string;
    action_cancel: string;
    action_delete: string;
    action_edit: string;
    action_archive: string;
    action_confirm: string;
    action_close: string;
    action_add: string;
    action_search: string;
    action_filter: string;
    action_export: string;
    action_export_csv: string;
    action_export_pdf: string;
    action_retry: string;
    action_continue: string;
    action_back: string;
    action_done: string;
    action_view_all: string;
    action_sign_in: string;
    action_create_account: string;
    action_sign_out: string;
    action_download_apk: string;
    action_open_web_app: string;
    action_sync_now: string;
    action_mark_paid: string;
    action_confirm_received: string;
    status_loading: string;
    status_saving: string;
    status_online: string;
    status_offline: string;
    status_synced: string;
    status_pending_sync: string;
    status_sync_error: string;
    status_session_expired: string;
    status_confirmed: string;
    status_archived: string;
    status_reversed: string;
    status_upcoming: string;
    status_due_today: string;
    status_overdue: string;
    status_paid: string;
    status_cancelled: string;
    status_scheduled: string;
    status_active: string;
    status_completed: string;
    status_estimate: string;
    nav_home: string;
    nav_transactions: string;
    nav_calculator: string;
    nav_calendar: string;
    nav_more: string;
    menu_wallets: string;
    menu_savings: string;
    menu_budgets: string;
    menu_reports: string;
    menu_scanner: string;
    menu_categories: string;
    menu_recurring: string;
    menu_notifications: string;
    menu_settings: string;
    menu_account: string;
    onboarding_title: string;
    onboarding_subtitle: string;
    auth_login_title: string;
    auth_login_subtitle: string;
    auth_register_title: string;
    auth_register_subtitle: string;
    auth_reset_title: string;
    auth_reset_subtitle: string;
    auth_email: string;
    auth_password: string;
    auth_full_name: string;
    auth_forgot_password: string;
    auth_no_account: string;
    auth_have_account: string;
    auth_send_reset: string;
    auth_reset_sent: string;
    auth_verify_notice: string;
    dash_total_balance: string;
    dash_available_balance: string;
    dash_reserved_savings: string;
    dash_income_month: string;
    dash_expenses_month: string;
    dash_remaining_budget: string;
    dash_spending_summary: string;
    dash_savings_progress: string;
    dash_recent_transactions: string;
    dash_upcoming_payments: string;
    dash_upcoming_events: string;
    dash_quick_actions: string;
    dash_empty_title: string;
    dash_empty_body: string;
    dash_no_transactions: string;
    dash_no_upcoming: string;
    dash_no_budget: string;
    qa_add_expense: string;
    qa_add_income: string;
    qa_add_savings: string;
    qa_transfer: string;
    qa_scan_receipt: string;
    qa_calculator: string;
    qa_add_reminder: string;
    tx_expenses: string;
    tx_income: string;
    tx_all: string;
    tx_amount: string;
    tx_category: string;
    tx_source: string;
    tx_wallet: string;
    tx_date: string;
    tx_description: string;
    tx_notes: string;
    tx_tags: string;
    tx_add_expense: string;
    tx_add_income: string;
    tx_edit_transaction: string;
    tx_delete_confirm: string;
    tx_search_placeholder: string;
    cat_food: string;
    cat_transportation: string;
    cat_school: string;
    cat_shopping: string;
    cat_bills: string;
    cat_entertainment: string;
    cat_health: string;
    cat_personal_care: string;
    cat_groceries: string;
    cat_others: string;
    cat_salary: string;
    cat_allowance: string;
    cat_freelance: string;
    cat_business: string;
    cat_gifts: string;
    cat_other: string;
    wallet_title: string;
    wallet_manual_disclaimer: string;
    wallet_add: string;
    wallet_name: string;
    wallet_template: string;
    wallet_type: string;
    wallet_opening_balance: string;
    wallet_default: string;
    wallet_type_general: string;
    wallet_type_ewallet: string;
    wallet_type_bank: string;
    wallet_type_cash: string;
    wallet_type_savings: string;
    transfer_title: string;
    transfer_source: string;
    transfer_dest: string;
    transfer_note: string;
    adj_title: string;
    adj_delta: string;
    adj_reason: string;
    adj_history: string;
    wallet_empty: string;
    savings_title: string;
    savings_add_goal: string;
    savings_goal_name: string;
    savings_target_amount: string;
    savings_target_date: string;
    savings_mode: string;
    savings_mode_wallet_alloc: string;
    savings_mode_dedicated: string;
    savings_contribute: string;
    savings_withdraw: string;
    savings_rule_note: string;
    savings_empty: string;
    budget_title: string;
    budget_add: string;
    budget_name: string;
    budget_overall: string;
    budget_period: string;
    budget_monthly: string;
    budget_weekly: string;
    budget_yearly: string;
    budget_limit: string;
    budget_used: string;
    budget_remaining: string;
    budget_warn_80: string;
    budget_warn_100: string;
    budget_warn_exceeded: string;
    budget_rule_note: string;
    budget_empty: string;
    calc_title: string;
    calc_history: string;
    calc_history_note: string;
    calc_clear: string;
    calc_use_as: string;
    calc_use_expense: string;
    calc_use_income: string;
    calc_use_savings: string;
    calc_use_opening: string;
    calc_use_adjustment: string;
    calc_use_transfer: string;
    calc_empty: string;
    calc_err_div_zero: string;
    calc_err_invalid: string;
    calc_err_parens: string;
    calc_err_overflow: string;
    ocr_title: string;
    ocr_subtitle: string;
    ocr_take_photo: string;
    ocr_upload_gallery: string;
    ocr_rotate: string;
    ocr_processing: string;
    ocr_review_title: string;
    ocr_merchant: string;
    ocr_address: string;
    ocr_receipt_no: string;
    ocr_date: string;
    ocr_time: string;
    ocr_subtotal: string;
    ocr_discount: string;
    ocr_tax: string;
    ocr_total: string;
    ocr_payment_method: string;
    ocr_confidence: string;
    ocr_mode_total: string;
    ocr_mode_itemized: string;
    ocr_items: string;
    ocr_add_item: string;
    ocr_confirm_save: string;
    ocr_history: string;
    ocr_duplicate_warning: string;
    ocr_warn_missing_total: string;
    ocr_warn_low_confidence: string;
    ocr_warn_sparse_text: string;
    ocr_warn_mismatch: string;
    ocr_manual_review_note: string;
    ocr_empty_history: string;
    cal_title: string;
    cal_view_monthly: string;
    cal_view_weekly: string;
    cal_view_daily: string;
    cal_view_agenda: string;
    cal_view_upcoming: string;
    cal_add_reminder: string;
    cal_add_expected_income: string;
    cal_add_event: string;
    cal_expected_income_note: string;
    cal_unpaid_note: string;
    cal_forecast_title: string;
    cal_forecast_disclaimer: string;
    cal_payment_name: string;
    cal_payment_type: string;
    cal_due_date: string;
    cal_recurrence: string;
    cal_lead_days: string;
    cal_lead_7: string;
    cal_lead_3: string;
    cal_lead_1: string;
    cal_lead_0: string;
    cal_mark_paid_title: string;
    cal_mark_paid_body: string;
    pay_electricity: string;
    pay_water: string;
    pay_internet: string;
    pay_rent: string;
    pay_tuition: string;
    pay_loans: string;
    pay_installments: string;
    pay_credit_cards: string;
    pay_subscriptions: string;
    pay_insurance: string;
    pay_custom: string;
    rep_title: string;
    rep_daily: string;
    rep_weekly: string;
    rep_monthly: string;
    rep_yearly: string;
    rep_income_vs_expense: string;
    rep_category_totals: string;
    rep_wallet_activity: string;
    rep_highest_categories: string;
    rep_prev_comparison: string;
    rep_no_data: string;
    rec_title: string;
    rec_add: string;
    rec_frequency: string;
    rec_daily: string;
    rec_weekly: string;
    rec_monthly: string;
    rec_quarterly: string;
    rec_yearly: string;
    rec_custom: string;
    rec_rule_note: string;
    rec_empty: string;
    notif_title: string;
    notif_enable: string;
    notif_denied: string;
    notif_mark_read: string;
    notif_empty: string;
    settings_title: string;
    settings_appearance: string;
    settings_theme_system: string;
    settings_theme_light: string;
    settings_theme_dark: string;
    settings_notifications: string;
    settings_sync_status: string;
    account_title: string;
    account_profile: string;
    account_export_json: string;
    account_delete_title: string;
    account_delete_warning: string;
    account_delete_btn: string;
    err_amount_invalid: string;
    err_amount_positive: string;
    err_amount_negative: string;
    err_amount_max: string;
    err_amount_decimals: string;
    err_email_invalid: string;
    err_password_short: string;
    err_password_weak: string;
    err_wallet_required: string;
    err_wallet_archived: string;
    err_transfer_same_wallet: string;
    err_adjustment_reason_required: string;
    err_receipt_empty: string;
    err_receipt_too_large: string;
    err_receipt_invalid_format: string;
    err_receipt_items_required: string;
    err_receipt_reconcile_mismatch: string;
    err_generic: string;
    web_nav_features: string;
    web_nav_video: string;
    web_nav_how: string;
    web_nav_faq: string;
    web_nav_download: string;
    web_nav_about: string;
    web_video_eyebrow: string;
    web_video_title: string;
    web_video_subtitle: string;
    web_video_cta: string;
    web_video_ch1: string;
    web_video_ch2: string;
    web_video_ch3: string;
    web_video_ch4: string;
    web_video_ch5: string;
    web_video_ch6: string;
    web_hero_eyebrow: string;
    web_hero_title: string;
    web_hero_subtitle: string;
    web_hero_primary_cta: string;
    web_hero_secondary_cta: string;
    web_hero_apple_cta: string;
    web_preview_title: string;
    web_preview_subtitle: string;
    web_stat_languages: string;
    web_stat_templates: string;
    web_stat_rls: string;
    web_stat_cost: string;
    web_features_title: string;
    web_features_subtitle: string;
    web_how_title: string;
    web_how_step1_title: string;
    web_how_step1_body: string;
    web_how_step2_title: string;
    web_how_step2_body: string;
    web_how_step3_title: string;
    web_how_step3_body: string;
    web_screenshots_title: string;
    web_benefits_title: string;
    web_benefits_1_title: string;
    web_benefits_1_body: string;
    web_benefits_2_title: string;
    web_benefits_2_body: string;
    web_benefits_3_title: string;
    web_benefits_3_body: string;
    web_faq_title: string;
    web_faq_q1: string;
    web_faq_a1: string;
    web_faq_q2: string;
    web_faq_a2: string;
    web_faq_q3: string;
    web_faq_a3: string;
    web_faq_q4: string;
    web_faq_a4: string;
    web_download_title: string;
    web_download_android_title: string;
    web_download_android_desc: string;
    web_download_apple_title: string;
    web_download_apple_desc: string;
    web_privacy_title: string;
    web_terms_title: string;
    web_contact_title: string;
    web_contact_body: string;
    web_footer_rights: string;
};
type TranslationKey = keyof typeof en;
type TranslationDictionary = Record<TranslationKey, string>;

declare const fil: TranslationDictionary;

declare const ceb: TranslationDictionary;

declare const LANGUAGE_OPTIONS: {
    code: LanguageCode;
    nativeName: string;
    englishName: string;
}[];
declare function isValidLanguageCode(val: unknown): val is LanguageCode;
/**
 * Safe translation lookup with English fallback. Never exposes raw missing keys to users.
 */
declare function t(lang: LanguageCode, key: TranslationKey | string, params?: Record<string, string | number>): string;
declare function getMonthNames(lang: LanguageCode): string[];
declare function getWeekdayShortNames(lang: LanguageCode): string[];
/**
 * Formats a Philippine Peso (₱) value consistently across Hermes (Android) and browsers.
 */
declare function formatCurrencyPHP(amount: number, _lang?: LanguageCode, options?: {
    showSign?: boolean;
}): string;
/**
 * Formats ISO date (`YYYY-MM-DD` or timestamp) using explicit EN/FIL/CEB month names.
 * Avoids broken `ceb-PH` Intl locale support on Android Hermes and older Safari builds.
 */
declare function formatDateLocalized(dateInput: string | Date, lang?: LanguageCode, style?: 'short' | 'medium' | 'monthYear'): string;
declare function translateCategoryName(category: {
    slug?: string | null;
    name: string;
}, lang: LanguageCode): string;
declare function translatePaymentType(typeKey: string, lang: LanguageCode): string;

export { ALLOWED_RECEIPT_MIMES, type AllocationMode, type AppNotification, type AuditLog, type BalanceAdjustment, type Budget, type BudgetPeriod, type BudgetStatus, type BudgetWarningLevel, type CalcHandoffTarget, type CalcResult, type CalculationHistoryItem, type CalendarEvent, type Category, type CategoryKind, type ComputedReminderStatus, type ContributionType, DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES, DEFAULT_TIMEZONE, type DefaultCategorySpec, type ExpectedIncome, type ExpectedIncomeStatus, type FileByteCheckResult, type ForecastResult, type GoalStatus, LANGUAGE_OPTIONS, type LanguageCode, MAX_MONETARY_AMOUNT, MAX_RECEIPT_BYTES, type OcrEngine, type OcrInputLine, type OcrScanRecord, PAYMENT_TYPES, type ParsedReceipt, type ParsedReceiptItem, type PaymentReminder, type PaymentType, type PortfolioSummary, REMINDER_LEAD_OPTIONS, type Receipt, type ReceiptExpenseMode, type ReceiptItem, type ReceiptWarningCode, type RecurrenceFrequency, type RecurringSchedule, type ReminderRecurrence, type SavingsContribution, type SavingsGoal, type StoredReminderStatus, type SyncQueueItem, type ThemePreference, type Transaction, type TransactionKind, type TransactionStatus, type Transfer, type TransferStatus, type TranslationDictionary, type TranslationKey, type UserProfile, type UserSettings, type ValidationResult, WALLET_TEMPLATES, type Wallet, type WalletTemplate, type WalletTemplateKey, type WalletType, addDaysIso, addMonthsClampedIso, brandColors, buildReceiptFingerprint, ceb, computeBudgetStatus, computeFinancialForecast, computeGoalSavedAmount, computeNextRecurringDate, computePaymentReminderStatus, computePortfolioSummary, computeWalletBalance, darkTheme, daysInMonth, en, evaluateExpression, extractDateIso, fil, formatCurrencyPHP, formatDateLocalized, formatDateParts, fromCentavos, getLocalDateIso, getLocalYearMonth, getMonthNames, getWeekdayShortNames, isLeapYear, isValidLanguageCode, lightTheme, parseDateParts, parsePhilippineReceipt, radii, roundPeso, spacing, t, toCentavos, translateCategoryName, translatePaymentType, typography, validateAmount, validateBalanceAdjustment, validateEmail, validatePassword, validateReceiptFileBytes, validateReceiptReconciliation, validateTransferInput };

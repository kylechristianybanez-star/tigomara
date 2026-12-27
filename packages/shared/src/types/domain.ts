export type LanguageCode = 'en' | 'fil' | 'ceb';
export type ThemePreference = 'light' | 'dark' | 'system';

export type WalletTemplateKey =
  | 'gcash'
  | 'maya'
  | 'gotyme'
  | 'seabank'
  | 'bpi'
  | 'bdo'
  | 'unionbank'
  | 'coinsph'
  | 'cash'
  | 'custom';

export type WalletType = 'general' | 'ewallet' | 'bank' | 'cash' | 'savings';
export type CategoryKind = 'expense' | 'income';
export type TransactionKind = 'expense' | 'income';
export type TransactionStatus = 'confirmed' | 'archived' | 'reversed';
export type TransferStatus = 'confirmed' | 'reversed';
export type AllocationMode = 'wallet_allocation' | 'dedicated_wallet';
export type GoalStatus = 'active' | 'completed' | 'archived';
export type ContributionType = 'contribution' | 'withdrawal';
export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';
export type BudgetWarningLevel = 'ok' | 'warning_80' | 'reached_100' | 'exceeded';
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
export type ReminderRecurrence = 'none' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type PaymentType =
  | 'electricity'
  | 'water'
  | 'internet'
  | 'rent'
  | 'tuition'
  | 'loans'
  | 'installments'
  | 'credit_cards'
  | 'subscriptions'
  | 'insurance'
  | 'custom';
export type StoredReminderStatus = 'upcoming' | 'paid' | 'cancelled';
export type ComputedReminderStatus = 'upcoming' | 'due_today' | 'overdue' | 'paid' | 'cancelled';
export type ExpectedIncomeStatus = 'scheduled' | 'confirmed' | 'cancelled';
export type ReceiptExpenseMode = 'total' | 'itemized';
export type OcrEngine = 'mlkit_android' | 'tesseract_web' | 'manual';
export type CalcHandoffTarget =
  | 'expense'
  | 'income'
  | 'savings'
  | 'opening_balance'
  | 'adjustment'
  | 'transfer';

export interface UserProfile {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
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

export interface Wallet {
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

export interface Category {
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

export interface Transaction {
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

export interface Transfer {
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

export interface SavingsGoal {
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

export interface SavingsContribution {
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

export interface BalanceAdjustment {
  id: string;
  user_id: string;
  wallet_id: string;
  amount_delta: number;
  reason: string;
  occurred_at: string;
  idempotency_key: string | null;
  created_at: string;
}

export interface Budget {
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

export interface RecurringSchedule {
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

export interface PaymentReminder {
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

export interface ExpectedIncome {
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

export interface CalendarEvent {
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

export interface Receipt {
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

export interface ReceiptItem {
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

export interface OcrScanRecord {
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

export interface AppNotification {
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

export interface CalculationHistoryItem {
  id: string;
  user_id: string;
  expression: string;
  result: number;
  label: string | null;
  used_as: CalcHandoffTarget | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SyncQueueItem {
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

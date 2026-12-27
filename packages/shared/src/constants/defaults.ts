import type { PaymentType, WalletTemplateKey, WalletType } from '../types/domain';

export interface WalletTemplate {
  key: WalletTemplateKey;
  label: string;
  defaultType: WalletType;
  color: string;
  icon: string;
  manualOnly: true;
}

export const WALLET_TEMPLATES: WalletTemplate[] = [
  { key: 'gcash', label: 'GCash', defaultType: 'ewallet', color: '#007DFE', icon: 'smartphone', manualOnly: true },
  { key: 'maya', label: 'Maya', defaultType: 'ewallet', color: '#00B14F', icon: 'smartphone', manualOnly: true },
  { key: 'gotyme', label: 'GoTyme', defaultType: 'bank', color: '#0EA5E9', icon: 'landmark', manualOnly: true },
  { key: 'seabank', label: 'SeaBank', defaultType: 'bank', color: '#F97316', icon: 'landmark', manualOnly: true },
  { key: 'bpi', label: 'BPI', defaultType: 'bank', color: '#B91C1C', icon: 'building-2', manualOnly: true },
  { key: 'bdo', label: 'BDO', defaultType: 'bank', color: '#1E3A8A', icon: 'building-2', manualOnly: true },
  { key: 'unionbank', label: 'UnionBank', defaultType: 'bank', color: '#EA580C', icon: 'building-2', manualOnly: true },
  { key: 'coinsph', label: 'Coins.ph', defaultType: 'ewallet', color: '#2563EB', icon: 'coins', manualOnly: true },
  { key: 'cash', label: 'Cash', defaultType: 'cash', color: '#15803D', icon: 'banknote', manualOnly: true },
  { key: 'custom', label: 'Custom Wallet', defaultType: 'general', color: '#D4AF63', icon: 'wallet', manualOnly: true },
];

export interface DefaultCategorySpec {
  slug: string;
  name: string;
  kind: 'expense' | 'income';
  icon: string;
  color: string;
}

export const DEFAULT_EXPENSE_CATEGORIES: DefaultCategorySpec[] = [
  { slug: 'food', name: 'Food', kind: 'expense', icon: 'utensils', color: '#D97706' },
  { slug: 'transportation', name: 'Transportation', kind: 'expense', icon: 'car', color: '#2563EB' },
  { slug: 'school', name: 'School', kind: 'expense', icon: 'graduation-cap', color: '#7C3AED' },
  { slug: 'shopping', name: 'Shopping', kind: 'expense', icon: 'shopping-bag', color: '#DB2777' },
  { slug: 'bills', name: 'Bills', kind: 'expense', icon: 'receipt', color: '#DC2626' },
  { slug: 'entertainment', name: 'Entertainment', kind: 'expense', icon: 'film', color: '#9333EA' },
  { slug: 'health', name: 'Health', kind: 'expense', icon: 'heart-pulse', color: '#059669' },
  { slug: 'personal_care', name: 'Personal Care', kind: 'expense', icon: 'sparkles', color: '#0891B2' },
  { slug: 'groceries', name: 'Groceries', kind: 'expense', icon: 'shopping-cart', color: '#16A34A' },
  { slug: 'others', name: 'Others', kind: 'expense', icon: 'more-horizontal', color: '#64748B' },
];

export const DEFAULT_INCOME_CATEGORIES: DefaultCategorySpec[] = [
  { slug: 'salary', name: 'Salary', kind: 'income', icon: 'briefcase', color: '#15803D' },
  { slug: 'allowance', name: 'Allowance', kind: 'income', icon: 'hand-coins', color: '#0284C7' },
  { slug: 'freelance', name: 'Freelance', kind: 'income', icon: 'laptop', color: '#7C3AED' },
  { slug: 'business', name: 'Business', kind: 'income', icon: 'store', color: '#B45309' },
  { slug: 'gifts', name: 'Gifts', kind: 'income', icon: 'gift', color: '#DB2777' },
  { slug: 'other', name: 'Other', kind: 'income', icon: 'plus-circle', color: '#64748B' },
];

export const PAYMENT_TYPES: { key: PaymentType; icon: string }[] = [
  { key: 'electricity', icon: 'zap' },
  { key: 'water', icon: 'droplets' },
  { key: 'internet', icon: 'wifi' },
  { key: 'rent', icon: 'home' },
  { key: 'tuition', icon: 'graduation-cap' },
  { key: 'loans', icon: 'landmark' },
  { key: 'installments', icon: 'calendar-clock' },
  { key: 'credit_cards', icon: 'credit-card' },
  { key: 'subscriptions', icon: 'repeat' },
  { key: 'insurance', icon: 'shield' },
  { key: 'custom', icon: 'file-text' },
];

export const REMINDER_LEAD_OPTIONS = [7, 3, 1, 0] as const;

export const MAX_MONETARY_AMOUNT = 999_999_999.99;
export const MAX_RECEIPT_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_RECEIPT_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const DEFAULT_TIMEZONE = 'Asia/Manila';

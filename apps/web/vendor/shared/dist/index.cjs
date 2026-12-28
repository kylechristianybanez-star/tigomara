"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ALLOWED_RECEIPT_MIMES: () => ALLOWED_RECEIPT_MIMES,
  DEFAULT_EXPENSE_CATEGORIES: () => DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES: () => DEFAULT_INCOME_CATEGORIES,
  DEFAULT_TIMEZONE: () => DEFAULT_TIMEZONE,
  LANGUAGE_OPTIONS: () => LANGUAGE_OPTIONS,
  MAX_MONETARY_AMOUNT: () => MAX_MONETARY_AMOUNT,
  MAX_RECEIPT_BYTES: () => MAX_RECEIPT_BYTES,
  PAYMENT_TYPES: () => PAYMENT_TYPES,
  REMINDER_LEAD_OPTIONS: () => REMINDER_LEAD_OPTIONS,
  WALLET_TEMPLATES: () => WALLET_TEMPLATES,
  addDaysIso: () => addDaysIso,
  addMonthsClampedIso: () => addMonthsClampedIso,
  brandColors: () => brandColors,
  buildReceiptFingerprint: () => buildReceiptFingerprint,
  ceb: () => ceb,
  computeBudgetStatus: () => computeBudgetStatus,
  computeFinancialForecast: () => computeFinancialForecast,
  computeGoalSavedAmount: () => computeGoalSavedAmount,
  computeNextRecurringDate: () => computeNextRecurringDate,
  computePaymentReminderStatus: () => computePaymentReminderStatus,
  computePortfolioSummary: () => computePortfolioSummary,
  computeWalletBalance: () => computeWalletBalance,
  darkTheme: () => darkTheme,
  daysInMonth: () => daysInMonth,
  en: () => en,
  evaluateExpression: () => evaluateExpression,
  extractDateIso: () => extractDateIso,
  fil: () => fil,
  formatCurrencyPHP: () => formatCurrencyPHP,
  formatDateLocalized: () => formatDateLocalized,
  formatDateParts: () => formatDateParts,
  fromCentavos: () => fromCentavos,
  getLocalDateIso: () => getLocalDateIso,
  getLocalYearMonth: () => getLocalYearMonth,
  getMonthNames: () => getMonthNames,
  getWeekdayShortNames: () => getWeekdayShortNames,
  isLeapYear: () => isLeapYear,
  isValidLanguageCode: () => isValidLanguageCode,
  lightTheme: () => lightTheme,
  parseDateParts: () => parseDateParts,
  parsePhilippineReceipt: () => parsePhilippineReceipt,
  radii: () => radii,
  roundPeso: () => roundPeso,
  spacing: () => spacing,
  t: () => t,
  toCentavos: () => toCentavos,
  translateCategoryName: () => translateCategoryName,
  translatePaymentType: () => translatePaymentType,
  typography: () => typography,
  validateAmount: () => validateAmount,
  validateBalanceAdjustment: () => validateBalanceAdjustment,
  validateEmail: () => validateEmail,
  validatePassword: () => validatePassword,
  validateReceiptFileBytes: () => validateReceiptFileBytes,
  validateReceiptReconciliation: () => validateReceiptReconciliation,
  validateTransferInput: () => validateTransferInput
});
module.exports = __toCommonJS(index_exports);

// src/theme/tokens.ts
var brandColors = {
  obsidian: "#111215",
  obsidianSoft: "#181A1F",
  obsidianCard: "#1F222A",
  obsidianBorder: "#2D313B",
  gold: "#D4AF63",
  goldHighlight: "#E6C983",
  goldSoft: "#F5E9C8",
  bronze: "#8C6A3E",
  bronzeDark: "#6B4F2C",
  ivory: "#FAF8F4",
  warmGray: "#F2EFE9",
  slate: "#6B707C",
  slateLight: "#9CA3AF",
  charcoalText: "#1A1C22",
  white: "#FFFFFF",
  // Semantic status
  success: "#15803D",
  successSoft: "#DCFCE7",
  warning: "#B45309",
  warningSoft: "#FEF3C7",
  danger: "#B91C1C",
  dangerSoft: "#FEE2E2",
  info: "#1D4ED8",
  infoSoft: "#DBEAFE"
};
var lightTheme = {
  background: brandColors.ivory,
  surface: brandColors.white,
  surfaceAlt: brandColors.warmGray,
  border: "#E5E1D8",
  text: brandColors.charcoalText,
  textSecondary: brandColors.slate,
  primary: brandColors.obsidian,
  primaryText: brandColors.ivory,
  accent: brandColors.gold,
  accentStrong: brandColors.bronze,
  accentSoft: brandColors.goldSoft,
  income: brandColors.success,
  expense: brandColors.danger,
  transfer: brandColors.info,
  savings: brandColors.bronze,
  warning: brandColors.warning,
  danger: brandColors.danger,
  success: brandColors.success
};
var darkTheme = {
  background: brandColors.obsidian,
  surface: brandColors.obsidianSoft,
  surfaceAlt: brandColors.obsidianCard,
  border: brandColors.obsidianBorder,
  text: brandColors.ivory,
  textSecondary: "#A4A9B6",
  primary: brandColors.gold,
  primaryText: brandColors.obsidian,
  accent: brandColors.goldHighlight,
  accentStrong: brandColors.gold,
  accentSoft: "#2E2617",
  income: "#4ADE80",
  expense: "#F87171",
  transfer: "#60A5FA",
  savings: brandColors.goldHighlight,
  warning: "#FBBF24",
  danger: "#F87171",
  success: "#4ADE80"
};
var spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48
};
var radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  pill: 999
};
var typography = {
  display: { size: 32, lineHeight: 38, weight: "700" },
  h1: { size: 26, lineHeight: 32, weight: "700" },
  h2: { size: 20, lineHeight: 26, weight: "700" },
  h3: { size: 17, lineHeight: 22, weight: "600" },
  body: { size: 15, lineHeight: 22, weight: "400" },
  bodyMedium: { size: 15, lineHeight: 22, weight: "500" },
  caption: { size: 13, lineHeight: 18, weight: "500" },
  micro: { size: 11, lineHeight: 14, weight: "600" }
};

// src/constants/defaults.ts
var WALLET_TEMPLATES = [
  { key: "gcash", label: "GCash", defaultType: "ewallet", color: "#007DFE", icon: "smartphone", manualOnly: true },
  { key: "maya", label: "Maya", defaultType: "ewallet", color: "#00B14F", icon: "smartphone", manualOnly: true },
  { key: "gotyme", label: "GoTyme", defaultType: "bank", color: "#0EA5E9", icon: "landmark", manualOnly: true },
  { key: "seabank", label: "SeaBank", defaultType: "bank", color: "#F97316", icon: "landmark", manualOnly: true },
  { key: "bpi", label: "BPI", defaultType: "bank", color: "#B91C1C", icon: "building-2", manualOnly: true },
  { key: "bdo", label: "BDO", defaultType: "bank", color: "#1E3A8A", icon: "building-2", manualOnly: true },
  { key: "unionbank", label: "UnionBank", defaultType: "bank", color: "#EA580C", icon: "building-2", manualOnly: true },
  { key: "coinsph", label: "Coins.ph", defaultType: "ewallet", color: "#2563EB", icon: "coins", manualOnly: true },
  { key: "cash", label: "Cash", defaultType: "cash", color: "#15803D", icon: "banknote", manualOnly: true },
  { key: "custom", label: "Custom Wallet", defaultType: "general", color: "#D4AF63", icon: "wallet", manualOnly: true }
];
var DEFAULT_EXPENSE_CATEGORIES = [
  { slug: "food", name: "Food", kind: "expense", icon: "utensils", color: "#D97706" },
  { slug: "transportation", name: "Transportation", kind: "expense", icon: "car", color: "#2563EB" },
  { slug: "school", name: "School", kind: "expense", icon: "graduation-cap", color: "#7C3AED" },
  { slug: "shopping", name: "Shopping", kind: "expense", icon: "shopping-bag", color: "#DB2777" },
  { slug: "bills", name: "Bills", kind: "expense", icon: "receipt", color: "#DC2626" },
  { slug: "entertainment", name: "Entertainment", kind: "expense", icon: "film", color: "#9333EA" },
  { slug: "health", name: "Health", kind: "expense", icon: "heart-pulse", color: "#059669" },
  { slug: "personal_care", name: "Personal Care", kind: "expense", icon: "sparkles", color: "#0891B2" },
  { slug: "groceries", name: "Groceries", kind: "expense", icon: "shopping-cart", color: "#16A34A" },
  { slug: "others", name: "Others", kind: "expense", icon: "more-horizontal", color: "#64748B" }
];
var DEFAULT_INCOME_CATEGORIES = [
  { slug: "salary", name: "Salary", kind: "income", icon: "briefcase", color: "#15803D" },
  { slug: "allowance", name: "Allowance", kind: "income", icon: "hand-coins", color: "#0284C7" },
  { slug: "freelance", name: "Freelance", kind: "income", icon: "laptop", color: "#7C3AED" },
  { slug: "business", name: "Business", kind: "income", icon: "store", color: "#B45309" },
  { slug: "gifts", name: "Gifts", kind: "income", icon: "gift", color: "#DB2777" },
  { slug: "other", name: "Other", kind: "income", icon: "plus-circle", color: "#64748B" }
];
var PAYMENT_TYPES = [
  { key: "electricity", icon: "zap" },
  { key: "water", icon: "droplets" },
  { key: "internet", icon: "wifi" },
  { key: "rent", icon: "home" },
  { key: "tuition", icon: "graduation-cap" },
  { key: "loans", icon: "landmark" },
  { key: "installments", icon: "calendar-clock" },
  { key: "credit_cards", icon: "credit-card" },
  { key: "subscriptions", icon: "repeat" },
  { key: "insurance", icon: "shield" },
  { key: "custom", icon: "file-text" }
];
var REMINDER_LEAD_OPTIONS = [7, 3, 1, 0];
var MAX_MONETARY_AMOUNT = 99999999999e-2;
var MAX_RECEIPT_BYTES = 10 * 1024 * 1024;
var ALLOWED_RECEIPT_MIMES = ["image/jpeg", "image/png", "image/webp"];
var DEFAULT_TIMEZONE = "Asia/Manila";

// src/validation/index.ts
function validateAmount(raw, options = {}) {
  const { allowZero = false, allowNegative = false, max = MAX_MONETARY_AMOUNT } = options;
  const num = typeof raw === "number" ? raw : Number(String(raw).replace(/[,₱\s]/g, ""));
  if (!Number.isFinite(num) || Number.isNaN(num)) {
    return { ok: false, errorCode: "err_amount_invalid" };
  }
  if (!allowNegative && num < 0) {
    return { ok: false, errorCode: "err_amount_negative" };
  }
  if (!allowZero && num === 0) {
    return { ok: false, errorCode: "err_amount_positive" };
  }
  if (Math.abs(num) > max) {
    return { ok: false, errorCode: "err_amount_max" };
  }
  const scaled = Math.round(num * 100);
  if (Math.abs(num * 100 - scaled) > 1e-6) {
    return { ok: false, errorCode: "err_amount_decimals" };
  }
  return { ok: true, value: scaled / 100 };
}
function validateEmail(email) {
  const trimmed = email.trim().toLowerCase();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmed || !re.test(trimmed)) {
    return { ok: false, errorCode: "err_email_invalid" };
  }
  return { ok: true, value: trimmed };
}
function validatePassword(password) {
  if (!password || password.length < 8) {
    return { ok: false, errorCode: "err_password_short" };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { ok: false, errorCode: "err_password_weak" };
  }
  return { ok: true, value: password };
}
function validateTransferInput(params) {
  if (!params.sourceWalletId || !params.destinationWalletId) {
    return { ok: false, errorCode: "err_wallet_required" };
  }
  if (params.sourceWalletId === params.destinationWalletId) {
    return { ok: false, errorCode: "err_transfer_same_wallet" };
  }
  if (params.sourceArchived || params.destinationArchived) {
    return { ok: false, errorCode: "err_wallet_archived" };
  }
  const amt = validateAmount(params.amount, { allowZero: false, allowNegative: false });
  if (!amt.ok || amt.value === void 0) {
    return { ok: false, errorCode: amt.errorCode };
  }
  return { ok: true, value: { amount: amt.value } };
}
function validateBalanceAdjustment(params) {
  const amt = validateAmount(params.amountDelta, { allowZero: false, allowNegative: true });
  if (!amt.ok || amt.value === void 0) {
    return { ok: false, errorCode: amt.errorCode };
  }
  const reason = params.reason.trim();
  if (reason.length < 3) {
    return { ok: false, errorCode: "err_adjustment_reason_required" };
  }
  return { ok: true, value: { amountDelta: amt.value, reason } };
}
function validateReceiptFileBytes(bytes, declaredMime, maxBytes = MAX_RECEIPT_BYTES) {
  if (!bytes || bytes.length === 0) {
    return { ok: false, errorCode: "err_receipt_empty" };
  }
  if (bytes.length > maxBytes) {
    return { ok: false, errorCode: "err_receipt_too_large" };
  }
  let detected;
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
    detected = "image/jpeg";
  } else if (bytes.length >= 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
    detected = "image/png";
  } else if (bytes.length >= 12 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) {
    detected = "image/webp";
  }
  if (!detected) {
    return { ok: false, errorCode: "err_receipt_invalid_format" };
  }
  if (declaredMime) {
    const norm = declaredMime.toLowerCase().replace("image/jpg", "image/jpeg");
    if (["image/jpeg", "image/png", "image/webp"].includes(norm) && norm !== detected) {
      return { ok: true, detectedMime: detected };
    }
  }
  return { ok: true, detectedMime: detected };
}

// src/finance/engine.ts
function toCentavos(amount) {
  return Math.round((Number(amount) || 0) * 100);
}
function fromCentavos(centavos) {
  return Math.round(centavos) / 100;
}
function roundPeso(amount) {
  return fromCentavos(toCentavos(amount));
}
function getLocalDateIso(date = /* @__PURE__ */ new Date(), timeZone = DEFAULT_TIMEZONE) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}
function getLocalYearMonth(date = /* @__PURE__ */ new Date(), timeZone = DEFAULT_TIMEZONE) {
  return getLocalDateIso(date, timeZone).slice(0, 7);
}
function extractDateIso(isoTimestamp, timeZone = DEFAULT_TIMEZONE) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoTimestamp)) return isoTimestamp;
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp.slice(0, 10);
  return getLocalDateIso(parsed, timeZone);
}
function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
}
function daysInMonth(year, month1Based) {
  const table = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return table[month1Based - 1] ?? 30;
}
function parseDateParts(dateIso) {
  const [y, m, d] = dateIso.slice(0, 10).split("-").map(Number);
  return { year: y || 2026, month: m || 1, day: d || 1 };
}
function formatDateParts(year, month, day) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function addDaysIso(dateIso, days) {
  const { year, month, day } = parseDateParts(dateIso);
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return formatDateParts(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}
function addMonthsClampedIso(dateIso, months, anchorDay) {
  const { year, month, day } = parseDateParts(dateIso);
  const targetDay = anchorDay ?? day;
  const totalMonths = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12 + 12) % 12 + 1;
  const maxDay = daysInMonth(nextYear, nextMonth);
  return formatDateParts(nextYear, nextMonth, Math.min(targetDay, maxDay));
}
function computeNextRecurringDate(schedule, fromDateIso) {
  switch (schedule.frequency) {
    case "daily":
      return addDaysIso(fromDateIso, 1);
    case "weekly":
      return addDaysIso(fromDateIso, 7);
    case "monthly":
      return addMonthsClampedIso(fromDateIso, 1, schedule.anchor_day);
    case "quarterly":
      return addMonthsClampedIso(fromDateIso, 3, schedule.anchor_day);
    case "yearly": {
      const { year, month, day } = parseDateParts(fromDateIso);
      const targetYear = year + 1;
      const targetDay = Math.min(schedule.anchor_day ?? day, daysInMonth(targetYear, month));
      return formatDateParts(targetYear, month, targetDay);
    }
    case "custom":
      return addDaysIso(fromDateIso, Math.max(1, schedule.interval_days ?? 30));
    default:
      return addMonthsClampedIso(fromDateIso, 1, schedule.anchor_day);
  }
}
function computeWalletBalance(wallet, transactions, transfers, adjustments) {
  let cents = toCentavos(wallet.opening_balance);
  for (const tx of transactions) {
    if (tx.status !== "confirmed" || tx.wallet_id !== wallet.id) continue;
    if (tx.kind === "income") cents += toCentavos(tx.amount);
    else if (tx.kind === "expense") cents -= toCentavos(tx.amount);
  }
  for (const tr of transfers) {
    if (tr.status !== "confirmed") continue;
    if (tr.destination_wallet_id === wallet.id) cents += toCentavos(tr.amount);
    if (tr.source_wallet_id === wallet.id) cents -= toCentavos(tr.amount);
  }
  for (const adj of adjustments) {
    if (adj.wallet_id !== wallet.id) continue;
    cents += toCentavos(adj.amount_delta);
  }
  return fromCentavos(cents);
}
function computeGoalSavedAmount(goal, contributions, walletBalances) {
  if (goal.allocation_mode === "dedicated_wallet" && goal.dedicated_wallet_id && walletBalances) {
    return roundPeso(walletBalances.get(goal.dedicated_wallet_id) ?? 0);
  }
  let cents = 0;
  for (const c of contributions) {
    if (c.goal_id !== goal.id) continue;
    if (c.entry_type === "contribution") cents += toCentavos(c.amount);
    else if (c.entry_type === "withdrawal") cents -= toCentavos(c.amount);
  }
  return fromCentavos(Math.max(0, cents));
}
function computePortfolioSummary(params) {
  const activeMonth = params.yearMonth ?? getLocalYearMonth();
  const walletMap = /* @__PURE__ */ new Map();
  let totalCents = 0;
  let savingsWalletCents = 0;
  for (const w of params.wallets) {
    const bal = computeWalletBalance(w, params.transactions, params.transfers, params.adjustments);
    walletMap.set(w.id, bal);
    const balCents = toCentavos(bal);
    totalCents += balCents;
    if (w.wallet_type === "savings") {
      savingsWalletCents += Math.max(0, balCents);
    }
  }
  const countedDedicatedWalletIds = new Set(
    params.wallets.filter((w) => w.wallet_type === "savings").map((w) => w.id)
  );
  let allocatedCents = 0;
  let totalTargetCents = 0;
  let totalGoalSavedCents = 0;
  for (const g of params.savingsGoals) {
    if (g.status === "archived") continue;
    totalTargetCents += toCentavos(g.target_amount);
    const saved = computeGoalSavedAmount(g, params.savingsContributions, walletMap);
    const savedCents = toCentavos(saved);
    totalGoalSavedCents += Math.max(0, savedCents);
    if (g.allocation_mode === "wallet_allocation") {
      allocatedCents += Math.max(0, savedCents);
    } else if (g.allocation_mode === "dedicated_wallet" && g.dedicated_wallet_id && !countedDedicatedWalletIds.has(g.dedicated_wallet_id) && walletMap.has(g.dedicated_wallet_id)) {
      savingsWalletCents += Math.max(0, toCentavos(walletMap.get(g.dedicated_wallet_id) ?? 0));
      countedDedicatedWalletIds.add(g.dedicated_wallet_id);
    }
  }
  const reservedCents = savingsWalletCents + allocatedCents;
  const availableCents = totalCents - reservedCents;
  let incomeCents = 0;
  let expenseCents = 0;
  for (const tx of params.transactions) {
    if (tx.status !== "confirmed") continue;
    const txYm = extractDateIso(tx.occurred_at).slice(0, 7);
    if (txYm !== activeMonth) continue;
    if (tx.kind === "income") incomeCents += toCentavos(tx.amount);
    else if (tx.kind === "expense") expenseCents += toCentavos(tx.amount);
  }
  const walletBalances = {};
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
    savingsProgressPercent: totalTargetCents > 0 ? Math.min(100, Math.round(totalGoalSavedCents / totalTargetCents * 1e3) / 10) : 0,
    walletBalances
  };
}
function computeBudgetStatus(budget, transactions, timeZone = DEFAULT_TIMEZONE) {
  const limitCents = toCentavos(budget.amount);
  let spentCents = 0;
  for (const tx of transactions) {
    if (tx.status !== "confirmed" || tx.kind !== "expense") continue;
    if (budget.category_id && tx.category_id !== budget.category_id) continue;
    const txDate = extractDateIso(tx.occurred_at, timeZone);
    if (budget.period === "yearly") {
      if (txDate.slice(0, 4) !== budget.year_month.slice(0, 4)) continue;
    } else if (budget.period === "monthly") {
      if (txDate.slice(0, 7) !== budget.year_month) continue;
    } else if (budget.period === "weekly") {
      const today = getLocalDateIso(/* @__PURE__ */ new Date(), timeZone);
      const start = addDaysIso(today, -6);
      if (txDate < start || txDate > today) continue;
    }
    spentCents += toCentavos(tx.amount);
  }
  const percent = limitCents > 0 ? Math.round(spentCents / limitCents * 1e3) / 10 : 0;
  let warningLevel = "ok";
  if (spentCents > limitCents) warningLevel = "exceeded";
  else if (spentCents === limitCents && limitCents > 0) warningLevel = "reached_100";
  else if (percent >= 80) warningLevel = "warning_80";
  return {
    budgetId: budget.id,
    limit: fromCentavos(limitCents),
    spent: fromCentavos(spentCents),
    remaining: fromCentavos(limitCents - spentCents),
    percentUsed: percent,
    warningLevel
  };
}
function computePaymentReminderStatus(reminder, todayIso = getLocalDateIso()) {
  if (reminder.status === "paid") return "paid";
  if (reminder.status === "cancelled") return "cancelled";
  if (reminder.due_date < todayIso) return "overdue";
  if (reminder.due_date === todayIso) return "due_today";
  return "upcoming";
}
function computeFinancialForecast(params) {
  const startDate = params.todayIso ?? getLocalDateIso();
  const horizonDays = params.horizonDays ?? 30;
  const endDate = addDaysIso(startDate, horizonDays);
  let expInCents = 0;
  for (const e of params.expectedIncomes) {
    if (e.status !== "scheduled") continue;
    if (e.expected_date >= startDate && e.expected_date <= endDate) {
      expInCents += toCentavos(e.amount);
    }
  }
  let payCents = 0;
  for (const p of params.paymentReminders) {
    if (p.status !== "upcoming") continue;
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
    endDate
  };
}
function validateReceiptReconciliation(params) {
  const totalCents = toCentavos(params.totalAmount);
  const discountCents = toCentavos(params.discount ?? 0);
  const taxCents = toCentavos(params.tax ?? 0);
  if (totalCents <= 0) {
    return { ok: false, itemsSum: 0, expectedNet: 0, difference: 0, errorCode: "err_amount_positive" };
  }
  if (params.mode === "total") {
    return { ok: true, itemsSum: 0, expectedNet: fromCentavos(totalCents), difference: 0 };
  }
  if (!params.items.length) {
    return { ok: false, itemsSum: 0, expectedNet: 0, difference: fromCentavos(totalCents), errorCode: "err_receipt_items_required" };
  }
  const itemsCents = params.items.reduce((acc, it) => acc + toCentavos(it.line_total), 0);
  const diffDirect = Math.abs(itemsCents - totalCents);
  const diffAdjusted = Math.abs(itemsCents - discountCents + taxCents - totalCents);
  const bestDiff = Math.min(diffDirect, diffAdjusted);
  return {
    ok: bestDiff <= 5,
    // Allow up to 5 centavos rounding tolerance on PH receipts
    itemsSum: fromCentavos(itemsCents),
    expectedNet: fromCentavos(itemsCents - discountCents + taxCents),
    difference: fromCentavos(bestDiff),
    errorCode: bestDiff <= 5 ? void 0 : "err_receipt_reconcile_mismatch"
  };
}

// src/calculator/parser.ts
var MAX_CALC_VALUE = 1e12;
function tokenize(raw) {
  const s = raw.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, "").replace(/₱/g, "").replace(/\s+/g, "");
  if (!s) return { error: "calc_empty" };
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch >= "0" && ch <= "9" || ch === ".") {
      let numStr = "";
      let dotCount = 0;
      while (i < s.length && (s[i] >= "0" && s[i] <= "9" || s[i] === ".")) {
        if (s[i] === ".") dotCount++;
        if (dotCount > 1) return { error: "calc_invalid" };
        numStr += s[i++];
      }
      if (numStr === ".") return { error: "calc_invalid" };
      const val = Number(numStr);
      if (!Number.isFinite(val)) return { error: "calc_overflow" };
      tokens.push({ type: "num", value: val });
      continue;
    }
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    if (ch === "%") {
      tokens.push({ type: "percent" });
      i++;
      continue;
    }
    if (ch === "(") {
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === "num" || prev.type === "rparen" || prev.type === "percent")) {
        tokens.push({ type: "op", value: "*" });
      }
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    return { error: "calc_invalid" };
  }
  return { tokens };
}
function evaluateExpression(raw) {
  const lex = tokenize(raw);
  if (lex.error || !lex.tokens) return { ok: false, errorCode: lex.error ?? "calc_invalid" };
  const tokens = lex.tokens;
  let depth = 0;
  for (const t2 of tokens) {
    if (t2.type === "lparen") depth++;
    else if (t2.type === "rparen") {
      depth--;
      if (depth < 0) return { ok: false, errorCode: "calc_unbalanced_parens" };
    }
  }
  if (depth !== 0) return { ok: false, errorCode: "calc_unbalanced_parens" };
  let pos = 0;
  let error;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];
  function parseExpression() {
    let left = parseTerm();
    while (!error) {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "+" || tok.value === "-")) {
        consume();
        const rightTokStart = pos;
        const rightVal = parseTerm();
        if (error) return 0;
        const isDirectPercent = tokens[pos - 1]?.type === "percent" && tokens.slice(rightTokStart, pos - 1).every((t2) => t2.type === "num" || t2.type === "op" && t2.value === "-");
        const adjustment = isDirectPercent ? left * rightVal : rightVal;
        left = tok.value === "+" ? left + adjustment : left - adjustment;
      } else {
        break;
      }
    }
    return left;
  }
  function parseTerm() {
    let left = parseUnary();
    while (!error) {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "*" || tok.value === "/")) {
        consume();
        const right = parseUnary();
        if (error) return 0;
        if (tok.value === "*") {
          left = left * right;
        } else {
          if (Math.abs(right) < 1e-12) {
            error = "calc_div_zero";
            return 0;
          }
          left = left / right;
        }
      } else {
        break;
      }
    }
    return left;
  }
  function parseUnary() {
    const tok = peek();
    if (tok?.type === "op" && tok.value === "+") {
      consume();
      return parseUnary();
    }
    if (tok?.type === "op" && tok.value === "-") {
      consume();
      return -parseUnary();
    }
    return parsePostfix();
  }
  function parsePostfix() {
    let value = parsePrimary();
    while (!error && peek()?.type === "percent") {
      consume();
      value = value / 100;
    }
    return value;
  }
  function parsePrimary() {
    const tok = consume();
    if (!tok) {
      error = "calc_invalid";
      return 0;
    }
    if (tok.type === "num") {
      return tok.value;
    }
    if (tok.type === "lparen") {
      const inner = parseExpression();
      const close = consume();
      if (!close || close.type !== "rparen") {
        error = "calc_unbalanced_parens";
        return 0;
      }
      return inner;
    }
    error = "calc_invalid";
    return 0;
  }
  const result = parseExpression();
  if (error) return { ok: false, errorCode: error };
  if (pos !== tokens.length) return { ok: false, errorCode: "calc_invalid" };
  if (!Number.isFinite(result) || Number.isNaN(result)) return { ok: false, errorCode: "calc_overflow" };
  if (Math.abs(result) > MAX_CALC_VALUE) return { ok: false, errorCode: "calc_overflow" };
  const rounded = Math.round(result * 1e6) / 1e6;
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  const formatted = Number.isInteger(normalized) ? String(normalized) : normalized.toFixed(6).replace(/\.?0+$/, "");
  return { ok: true, value: normalized, formatted };
}

// src/ocr/receiptParser.ts
var GENERIC_HEADER_RE = /^(official receipt|sales invoice|vat reg|non-?vat|tin\s*:?|bir|pos\s*|permit|serial|accreditation|min\s*:?|ptu|date|time|cashier|thank you|this serves as|welcome|order\s*#|table\s*#|dine[\s-]*in|take[\s-]*out|ref\s*#|customer)/i;
var NON_ITEM_LINE_RE = /(sub[\s-]*total|grand[\s-]*total|total\s*(due|amount|php|sales|items|qty)?|^total\b|amount\s*due|cash\s*tender|tendered|change\b|vat\s*(able|amount|exempt|sales|12%|\(12%\))|12%\s*vat|zero[\s-]*rated|sc\/pwd|senior|pwd|discount|less\s*:?|service\s*charge|payment|gcash|maya|visa|mastercard|card\b|debit|credit|qrph|balance|receipt\s*#|invoice\s*#|or\s*#|si\s*#)/i;
var AMOUNT_TOKEN_RE = /(?:php|₱|p\s)?\s*(-?\d{1,3}(?:,\d{3})*\.\d{2}|-?\d+\.\d{2})/gi;
function parseLastAmount(line) {
  const matches = [...line.matchAll(AMOUNT_TOKEN_RE)];
  if (!matches.length) return null;
  const raw = matches[matches.length - 1][1].replace(/,/g, "");
  const num = Number(raw);
  return Number.isFinite(num) ? Math.round(Math.abs(num) * 100) / 100 : null;
}
function normalizeDate(raw) {
  const trimmed = raw.trim();
  let m = trimmed.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (m) {
    const [, y, mo, d] = m;
    if (+mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) {
      return `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
  }
  m = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m) {
    const mo = Number(m[1]);
    const d = Number(m[2]);
    let y = Number(m[3]);
    if (y < 100) y += 2e3;
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y >= 2e3 && y <= 2100) {
      return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }
  }
  const months = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12"
  };
  m = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/);
  if (m && months[m[2].slice(0, 3).toLowerCase()]) {
    return `${m[3]}-${months[m[2].slice(0, 3).toLowerCase()]}-${m[1].padStart(2, "0")}`;
  }
  m = trimmed.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m && months[m[1].slice(0, 3).toLowerCase()]) {
    return `${m[3]}-${months[m[1].slice(0, 3).toLowerCase()]}-${m[2].padStart(2, "0")}`;
  }
  return null;
}
function buildReceiptFingerprint(merchant, date, total, receiptNumber) {
  const normMerchant = (merchant ?? "unknown").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
  const normDate = date ?? "nodate";
  const normTotal = total !== null ? total.toFixed(2) : "nototal";
  const normRef = (receiptNumber ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);
  return `${normMerchant}|${normDate}|${normTotal}|${normRef}`;
}
function parsePhilippineReceipt(lines, fallbackRawText) {
  const cleanLines = lines.map((l) => ({
    text: l.text.replace(/\s+/g, " ").trim(),
    confidence: typeof l.confidence === "number" ? Math.max(0, Math.min(1, l.confidence)) : 0.72
  })).filter((l) => l.text.length > 0);
  const rawText = fallbackRawText ?? cleanLines.map((l) => l.text).join("\n");
  const warnings = [];
  if (cleanLines.length < 3 || rawText.length < 20) {
    warnings.push("sparse_text");
  }
  const avgConfidence = cleanLines.length ? Math.round(cleanLines.reduce((sum, l) => sum + l.confidence, 0) / cleanLines.length * 1e3) / 1e3 : 0;
  if (avgConfidence < 0.65) {
    warnings.push("low_confidence");
  }
  let merchant_name = null;
  let merchantConf = 0;
  let merchantIdx = -1;
  for (let i = 0; i < Math.min(cleanLines.length, 6); i++) {
    const t2 = cleanLines[i].text;
    if (t2.length >= 3 && !GENERIC_HEADER_RE.test(t2) && /[A-Za-z]{2,}/.test(t2) && !/^\d[\d\s\-]+$/.test(t2)) {
      merchant_name = t2.slice(0, 120);
      merchantConf = cleanLines[i].confidence;
      merchantIdx = i;
      break;
    }
  }
  if (!merchant_name) warnings.push("missing_merchant");
  let merchant_address = null;
  if (merchantIdx >= 0) {
    const addrCandidates = [];
    for (let i = merchantIdx + 1; i < Math.min(cleanLines.length, merchantIdx + 4); i++) {
      const t2 = cleanLines[i].text;
      if (GENERIC_HEADER_RE.test(t2) || /\b(tel|phone|vat|tin|or\s*#|si\s*#)\b/i.test(t2)) break;
      if (/(st\.?|street|ave\.?|avenue|blvd|road|rd\.?|brgy|barangay|city|cebu|manila|davao|quezon|makati|taguig|pasig|mall|philippines)/i.test(t2) || addrCandidates.length === 1) {
        addrCandidates.push(t2);
      }
    }
    if (addrCandidates.length) merchant_address = addrCandidates.join(", ").slice(0, 200);
  }
  let receipt_number = null;
  let receiptNumConf = 0;
  for (const line of cleanLines) {
    const m = line.text.match(/(?:OR|SI|INV|INVOICE|RECEIPT|TRANS|REF)\s*(?:NO\.?|#|NUMBER)?\s*[:#]?\s*([A-Z0-9\-]{4,24})/i);
    if (m) {
      receipt_number = m[1];
      receiptNumConf = line.confidence;
      break;
    }
  }
  let receipt_date = null;
  let dateConf = 0;
  let receipt_time = null;
  for (const line of cleanLines) {
    if (!receipt_date) {
      const dMatches = line.text.match(
        /\b(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,9}\.?,?\s+\d{4}|[A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4})\b/g
      );
      if (dMatches) {
        for (const cand of dMatches) {
          const norm = normalizeDate(cand);
          if (norm) {
            receipt_date = norm;
            dateConf = line.confidence;
            break;
          }
        }
      }
    }
    if (!receipt_time) {
      const tm = line.text.match(/\b(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?)\b/i);
      if (tm) receipt_time = tm[1].toUpperCase();
    }
  }
  if (!receipt_date) warnings.push("missing_date");
  let subtotal = null;
  let discount = 0;
  let tax = 0;
  let total_amount = null;
  let totalConf = 0;
  let payment_method = null;
  const STANDALONE_AMOUNT_RE = /^\s*(?:php|₱|p\s?)?\s*-?\d{1,3}(?:,\d{3})*\.\d{2}\s*$/i;
  for (let i = 0; i < cleanLines.length; i++) {
    const line = cleanLines[i];
    const lower = line.text.toLowerCase();
    let amt = parseLastAmount(line.text);
    let usedNextLine = false;
    if (!payment_method) {
      if (/\bgcash\b/i.test(line.text)) payment_method = "GCash";
      else if (/\b(maya|paymaya)\b/i.test(line.text)) payment_method = "Maya";
      else if (/\bqr\s*ph\b/i.test(line.text)) payment_method = "QRPh";
      else if (/\b(visa)\b/i.test(line.text)) payment_method = "Visa";
      else if (/\b(mastercard)\b/i.test(line.text)) payment_method = "Mastercard";
      else if (/\b(gotyme|seabank|bpi|bdo|unionbank)\b/i.test(line.text)) {
        const bm = line.text.match(/\b(gotyme|seabank|bpi|bdo|unionbank)\b/i);
        payment_method = bm ? bm[1].toUpperCase() : null;
      } else if (/\bcash\b/i.test(line.text) && !/cashier/i.test(line.text)) {
        payment_method = "Cash";
      }
    }
    const isSubtotal = /sub[\s-]*total/i.test(lower);
    const isDiscount = /(discount|sc\/pwd|less\b|senior|pwd disc)/i.test(lower);
    const isTax = /(vat\s*amount|12%\s*vat|tax\b|\bvat\b(?!\s*(reg|exempt|zero)))/i.test(lower) && !/vatable\s*sales/i.test(lower);
    const isTotal = /(grand\s*total|amount\s*payable|net\s*total|net\s*amount|amount\s*due|total\s*due|total\s*amount|total\s*php|^total\b|\btotal\s*[:₱])/i.test(lower) && !/sub[\s-]*total|total\s*items|total\s*qty|total\s*disc/i.test(lower);
    if (amt === null && (isSubtotal || isDiscount || isTax || isTotal) && i + 1 < cleanLines.length) {
      const nextText = cleanLines[i + 1].text;
      if (STANDALONE_AMOUNT_RE.test(nextText)) {
        amt = parseLastAmount(nextText);
        if (amt !== null) usedNextLine = true;
      } else {
        const nextAmt = parseLastAmount(nextText);
        const remainder = nextText.replace(AMOUNT_TOKEN_RE, "").replace(/[:\s₱\-]+/g, "");
        if (nextAmt !== null && remainder.length === 0) {
          amt = nextAmt;
          usedNextLine = true;
        }
      }
    }
    if (amt === null) continue;
    if (isSubtotal) {
      subtotal = amt;
    } else if (isDiscount) {
      discount = Math.round((discount + amt) * 100) / 100;
    } else if (isTax) {
      tax = amt;
    } else if (isTotal) {
      if (total_amount === null || amt >= total_amount || /grand\s*total|amount\s*due|amount\s*payable|net\s*total/i.test(lower)) {
        total_amount = amt;
        totalConf = usedNextLine ? cleanLines[i + 1].confidence : line.confidence;
      }
    }
    if (usedNextLine) i++;
  }
  if (total_amount === null) {
    warnings.push("missing_total");
  }
  const items = [];
  for (let i = Math.max(0, merchantIdx + 1); i < cleanLines.length; i++) {
    const line = cleanLines[i];
    if (NON_ITEM_LINE_RE.test(line.text) || GENERIC_HEADER_RE.test(line.text)) continue;
    let m = line.text.match(/^(\d+(?:\.\d+)?)\s*[xX@]\s+(.+?)\s+(?:₱|PHP)?\s*(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})$/);
    if (m) {
      const qty = Number(m[1]);
      const name = m[2].trim();
      const total = Number(m[3].replace(/,/g, ""));
      if (qty > 0 && total > 0 && name.length >= 2) {
        items.push({
          name: name.slice(0, 120),
          quantity: qty,
          unit_price: Math.round(total / qty * 100) / 100,
          line_total: total,
          confidence: line.confidence
        });
        continue;
      }
    }
    m = line.text.match(/^([A-Za-z][A-Za-z0-9\s\-\/\.\(\)&',]{1,80}?)\s+(?:₱|PHP)?\s*(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})$/);
    if (m) {
      const name = m[1].trim();
      const total = Number(m[2].replace(/,/g, ""));
      if (total > 0 && name.length >= 2 && !/\b(change|tender|cash|tin|tel|date|time|vat|php|peso|pesos|total|subtotal|amount|due|paid|gcash|maya)\b/i.test(name)) {
        items.push({
          name: name.slice(0, 120),
          quantity: 1,
          unit_price: total,
          line_total: total,
          confidence: line.confidence
        });
      }
    }
  }
  if (items.length > 0 && total_amount !== null) {
    const itemsSum = Math.round(items.reduce((s, it) => s + it.line_total, 0) * 100) / 100;
    const adj = Math.round((itemsSum - discount + tax) * 100) / 100;
    if (Math.abs(itemsSum - total_amount) > 0.05 && Math.abs(adj - total_amount) > 0.05) {
      warnings.push("items_total_mismatch");
    }
  }
  return {
    merchant_name,
    merchant_address,
    receipt_number,
    receipt_date,
    receipt_time,
    subtotal,
    discount,
    tax,
    total_amount,
    payment_method,
    items,
    overall_confidence: avgConfidence,
    field_confidence: {
      merchant: merchantConf,
      date: dateConf,
      total: totalConf,
      receipt_number: receiptNumConf
    },
    warnings,
    fingerprint: buildReceiptFingerprint(merchant_name, receipt_date, total_amount, receipt_number),
    raw_text: rawText
  };
}

// src/i18n/en.ts
var en = {
  // Brand
  brand_name: "Tigomara",
  brand_tagline: "Every Peso Has a Purpose.",
  brand_support_msg: "Your Money. Your Goals. Your Future.",
  brand_origin_note: 'Inspired by the Bisaya word "tigom" \u2014 to save, gather, and set money aside.',
  // Languages
  lang_label: "Language",
  lang_en: "English",
  lang_fil: "Filipino",
  lang_ceb: "Bisaya",
  // Common actions
  action_save: "Save",
  action_cancel: "Cancel",
  action_delete: "Delete",
  action_edit: "Edit",
  action_archive: "Archive",
  action_confirm: "Confirm",
  action_close: "Close",
  action_add: "Add",
  action_search: "Search",
  action_filter: "Filter",
  action_export: "Export",
  action_export_csv: "Export CSV",
  action_export_pdf: "Export PDF",
  action_retry: "Retry",
  action_continue: "Continue",
  action_back: "Back",
  action_done: "Done",
  action_view_all: "View All",
  action_sign_in: "Sign In",
  action_create_account: "Create Account",
  action_sign_out: "Sign Out",
  action_download_apk: "Download Android APK",
  action_open_web_app: "Open Web App",
  action_sync_now: "Sync Now",
  action_mark_paid: "Mark as Paid",
  action_confirm_received: "Confirm Received",
  // Status labels
  status_loading: "Loading...",
  status_saving: "Saving...",
  status_online: "Online",
  status_offline: "Offline",
  status_synced: "Synced",
  status_pending_sync: "{count} pending sync",
  status_sync_error: "Sync needs attention",
  status_session_expired: "Session expired. Sign in to sync pending records.",
  status_confirmed: "Confirmed",
  status_archived: "Archived",
  status_reversed: "Reversed",
  status_upcoming: "Upcoming",
  status_due_today: "Due Today",
  status_overdue: "Overdue",
  status_paid: "Paid",
  status_cancelled: "Cancelled",
  status_scheduled: "Scheduled",
  status_active: "Active",
  status_completed: "Completed",
  status_estimate: "Estimate",
  // Navigation (5 main destinations)
  nav_home: "Home",
  nav_transactions: "Transactions",
  nav_calculator: "Calculator",
  nav_calendar: "Calendar",
  nav_more: "More",
  // More menu
  menu_wallets: "Wallets",
  menu_savings: "Savings",
  menu_budgets: "Budgets",
  menu_reports: "Reports",
  menu_scanner: "Receipt Scanner",
  menu_categories: "Categories",
  menu_recurring: "Recurring Transactions",
  menu_notifications: "Notifications",
  menu_settings: "Settings",
  menu_account: "Account Management",
  // Auth & Onboarding
  onboarding_title: "Take Control of Every Peso",
  onboarding_subtitle: "Choose your preferred language to get started with Tigomara. You can change it anytime in Settings.",
  auth_login_title: "Welcome back",
  auth_login_subtitle: "Sign in to access your Tigomara finances across Android, iPhone, iPad, Mac, and desktop.",
  auth_register_title: "Create your account",
  auth_register_subtitle: "Start tracking wallets, budgets, receipts, and savings goals for free.",
  auth_reset_title: "Reset password",
  auth_reset_subtitle: "Enter your email to receive a password reset link.",
  auth_email: "Email address",
  auth_password: "Password",
  auth_full_name: "Full name",
  auth_forgot_password: "Forgot password?",
  auth_no_account: "New to Tigomara?",
  auth_have_account: "Already have an account?",
  auth_send_reset: "Send Reset Link",
  auth_reset_sent: "If an account matches that email, a password reset link has been sent.",
  auth_verify_notice: "Check your email to verify your account if required before signing in.",
  // Dashboard
  dash_total_balance: "Total Balance",
  dash_available_balance: "Available Balance",
  dash_reserved_savings: "Reserved Savings",
  dash_income_month: "Income This Month",
  dash_expenses_month: "Expenses This Month",
  dash_remaining_budget: "Remaining Budget",
  dash_spending_summary: "Spending Summary",
  dash_savings_progress: "Savings Progress",
  dash_recent_transactions: "Recent Transactions",
  dash_upcoming_payments: "Upcoming Payments",
  dash_upcoming_events: "Upcoming Financial Events",
  dash_quick_actions: "Quick Actions",
  dash_empty_title: "Your finances start with zero noise",
  dash_empty_body: "Create your first wallet to start tracking your actual Philippine Peso balances.",
  dash_no_transactions: "No transactions yet.",
  dash_no_upcoming: "No upcoming payments scheduled.",
  dash_no_budget: "No monthly budget set yet.",
  qa_add_expense: "Add Expense",
  qa_add_income: "Add Income",
  qa_add_savings: "Add Savings",
  qa_transfer: "Transfer Money",
  qa_scan_receipt: "Scan Receipt",
  qa_calculator: "Calculator",
  qa_add_reminder: "Add Reminder",
  // Transactions (Expenses & Income)
  tx_expenses: "Expenses",
  tx_income: "Income",
  tx_all: "All",
  tx_amount: "Amount (\u20B1)",
  tx_category: "Category",
  tx_source: "Source",
  tx_wallet: "Wallet",
  tx_date: "Date",
  tx_description: "Description",
  tx_notes: "Notes",
  tx_tags: "Tags (comma-separated)",
  tx_add_expense: "Add Expense",
  tx_add_income: "Add Income",
  tx_edit_transaction: "Edit Transaction",
  tx_delete_confirm: "Delete or reverse this transaction? All affected wallet balances and budgets will update.",
  tx_search_placeholder: "Search description, notes, or tags...",
  // Default Categories
  cat_food: "Food",
  cat_transportation: "Transportation",
  cat_school: "School",
  cat_shopping: "Shopping",
  cat_bills: "Bills",
  cat_entertainment: "Entertainment",
  cat_health: "Health",
  cat_personal_care: "Personal Care",
  cat_groceries: "Groceries",
  cat_others: "Others",
  cat_salary: "Salary",
  cat_allowance: "Allowance",
  cat_freelance: "Freelance",
  cat_business: "Business",
  cat_gifts: "Gifts",
  cat_other: "Other",
  // Wallets & Transfers & Balance
  wallet_title: "Wallets & E-Wallets",
  wallet_manual_disclaimer: "Wallets are manually tracked records. Tigomara never connects to GCash, Maya, or bank accounts and never asks for banking passwords, PINs, or OTPs.",
  wallet_add: "Add Wallet",
  wallet_name: "Wallet Name",
  wallet_template: "Template",
  wallet_type: "Wallet Type",
  wallet_opening_balance: "Opening Balance (\u20B1)",
  wallet_default: "Set as Default Wallet",
  wallet_type_general: "General",
  wallet_type_ewallet: "E-Wallet",
  wallet_type_bank: "Bank",
  wallet_type_cash: "Cash",
  wallet_type_savings: "Savings Wallet",
  transfer_title: "Transfer Between Wallets",
  transfer_source: "From Wallet",
  transfer_dest: "To Wallet",
  transfer_note: "Transfers move existing money and are never counted as income or expense.",
  adj_title: "Balance Adjustment",
  adj_delta: "Adjustment Amount (+ / \u2212)",
  adj_reason: "Reason (required for audit trail)",
  adj_history: "Balance History",
  wallet_empty: "No wallets yet. Pick GCash, Maya, Cash, or create a custom wallet.",
  // Savings
  savings_title: "Savings Goals",
  savings_add_goal: "New Savings Goal",
  savings_goal_name: "Goal Name",
  savings_target_amount: "Target Amount (\u20B1)",
  savings_target_date: "Target Date",
  savings_mode: "Allocation Mode",
  savings_mode_wallet_alloc: "Reserve inside existing wallet",
  savings_mode_dedicated: "Track via dedicated savings wallet",
  savings_contribute: "Add Contribution",
  savings_withdraw: "Withdraw",
  savings_rule_note: "Savings allocations reserve existing money and never create new income.",
  savings_empty: "No savings goals yet. Start saving for an Emergency Fund, tuition, or travel.",
  // Budgets
  budget_title: "Budgets",
  budget_add: "Set Budget",
  budget_name: "Budget Name",
  budget_overall: "Overall Monthly Budget",
  budget_period: "Period",
  budget_monthly: "Monthly",
  budget_weekly: "Weekly",
  budget_yearly: "Yearly",
  budget_limit: "Limit (\u20B1)",
  budget_used: "Used",
  budget_remaining: "Remaining",
  budget_warn_80: "Approaching limit (80%+ used)",
  budget_warn_100: "Budget limit reached (100%)",
  budget_warn_exceeded: "Budget exceeded",
  budget_rule_note: "Only confirmed expenses count toward budgets. Transfers and savings allocations are excluded.",
  budget_empty: "No budgets set yet.",
  // Calculator
  calc_title: "Financial Calculator",
  calc_history: "Calculation History",
  calc_history_note: "Calculation history never affects your wallet balances.",
  calc_clear: "Clear",
  calc_use_as: "Use Result As",
  calc_use_expense: "Save as Expense",
  calc_use_income: "Save as Income",
  calc_use_savings: "Save as Savings Contribution",
  calc_use_opening: "Use as Opening Balance",
  calc_use_adjustment: "Use as Balance Adjustment",
  calc_use_transfer: "Transfer Between Wallets",
  calc_empty: "0",
  calc_err_div_zero: "Cannot divide by zero.",
  calc_err_invalid: "Invalid mathematical expression.",
  calc_err_parens: "Parentheses are not balanced.",
  calc_err_overflow: "Result exceeds the maximum supported value.",
  // Receipt Scanner & OCR
  ocr_title: "Receipt Scanner",
  ocr_subtitle: "Real OCR text extraction for Philippine Peso receipts. Review and confirm before saving.",
  ocr_take_photo: "Take Receipt Photo",
  ocr_upload_gallery: "Upload from Gallery",
  ocr_rotate: "Rotate 90\xB0",
  ocr_processing: "Scanning receipt with OCR...",
  ocr_review_title: "Review Extracted Details",
  ocr_merchant: "Merchant Name",
  ocr_address: "Address",
  ocr_receipt_no: "OR / SI / Receipt Number",
  ocr_date: "Receipt Date",
  ocr_time: "Receipt Time",
  ocr_subtotal: "Subtotal (\u20B1)",
  ocr_discount: "Discount (\u20B1)",
  ocr_tax: "VAT / Tax (\u20B1)",
  ocr_total: "Total Amount (\u20B1)",
  ocr_payment_method: "Printed Payment Method",
  ocr_confidence: "OCR Confidence",
  ocr_mode_total: "One Total Expense",
  ocr_mode_itemized: "Itemized Expenses",
  ocr_items: "Line Items",
  ocr_add_item: "Add Item",
  ocr_confirm_save: "Confirm & Save Expense",
  ocr_history: "Receipt History",
  ocr_duplicate_warning: "A similar receipt (same merchant, date, and total) already exists. Please double-check before saving.",
  ocr_warn_missing_total: "Total amount was not detected clearly. Enter it manually before saving.",
  ocr_warn_low_confidence: "Low image clarity detected. Carefully verify every field.",
  ocr_warn_sparse_text: "Very little text was read. Try a sharper, well-lit photo.",
  ocr_warn_mismatch: "Item totals do not match the receipt total. Reconcile before saving itemized mode.",
  ocr_manual_review_note: "OCR never creates a transaction automatically. You must confirm first.",
  ocr_empty_history: "No scanned receipts yet.",
  // Calendar & Reminders
  cal_title: "Financial Calendar",
  cal_view_monthly: "Monthly",
  cal_view_weekly: "Weekly",
  cal_view_daily: "Daily",
  cal_view_agenda: "Agenda",
  cal_view_upcoming: "Upcoming",
  cal_add_reminder: "Add Payment Reminder",
  cal_add_expected_income: "Add Expected Income",
  cal_add_event: "Add Custom Event",
  cal_expected_income_note: "Expected income appears in the calendar and forecast, but never changes actual balances until confirmed.",
  cal_unpaid_note: "Unpaid reminders never deduct money. Confirming payment creates exactly one expense.",
  cal_forecast_title: "30-Day Financial Forecast",
  cal_forecast_disclaimer: "Projected estimate only based on available balance, scheduled expected income, and unpaid reminders.",
  cal_payment_name: "Payment Name",
  cal_payment_type: "Payment Type",
  cal_due_date: "Due Date",
  cal_recurrence: "Recurrence",
  cal_lead_days: "Remind Me",
  cal_lead_7: "7 days before",
  cal_lead_3: "3 days before",
  cal_lead_1: "1 day before",
  cal_lead_0: "On due date",
  cal_mark_paid_title: "Confirm Payment",
  cal_mark_paid_body: "Confirm actual amount, wallet used, and payment date. Exactly one expense will be created.",
  pay_electricity: "Electricity",
  pay_water: "Water",
  pay_internet: "Internet",
  pay_rent: "Rent",
  pay_tuition: "Tuition",
  pay_loans: "Loans",
  pay_installments: "Installments",
  pay_credit_cards: "Credit Cards",
  pay_subscriptions: "Subscriptions",
  pay_insurance: "Insurance",
  pay_custom: "Custom Payment",
  // Reports
  rep_title: "Reports & Analytics",
  rep_daily: "Daily",
  rep_weekly: "Weekly",
  rep_monthly: "Monthly",
  rep_yearly: "Yearly",
  rep_income_vs_expense: "Income vs Expenses",
  rep_category_totals: "Category Totals",
  rep_wallet_activity: "Wallet Activity",
  rep_highest_categories: "Highest Spending Categories",
  rep_prev_comparison: "Previous Period Comparison",
  rep_no_data: "Record confirmed transactions to generate real analytics.",
  // Recurring
  rec_title: "Recurring Transactions",
  rec_add: "Add Schedule",
  rec_frequency: "Frequency",
  rec_daily: "Daily",
  rec_weekly: "Weekly",
  rec_monthly: "Monthly",
  rec_quarterly: "Quarterly",
  rec_yearly: "Yearly",
  rec_custom: "Custom Days",
  rec_rule_note: "Schedules remind you when a transaction is due and never silently deduct money.",
  rec_empty: "No recurring schedules yet.",
  // Notifications
  notif_title: "Notifications",
  notif_enable: "Enable Notifications",
  notif_denied: "Notification permission is currently blocked. Enable it in your device or browser settings.",
  notif_mark_read: "Mark All Read",
  notif_empty: "No notifications yet.",
  // Settings & Account
  settings_title: "Settings",
  settings_appearance: "Appearance",
  settings_theme_system: "System",
  settings_theme_light: "Light",
  settings_theme_dark: "Dark",
  settings_notifications: "Payment & Budget Alerts",
  settings_sync_status: "Offline Sync Status",
  account_title: "Account Management",
  account_profile: "Profile",
  account_export_json: "Download Full Data Backup (JSON)",
  account_delete_title: "Delete Financial Data / Account",
  account_delete_warning: "This permanently deletes your wallets, transactions, receipts, budgets, and goals. Type DELETE to confirm.",
  account_delete_btn: "Delete My Data",
  // Validation & Error messages
  err_amount_invalid: "Please enter a valid number.",
  err_amount_positive: "Amount must be greater than zero.",
  err_amount_negative: "Amount cannot be negative.",
  err_amount_max: "Amount exceeds the maximum allowed limit.",
  err_amount_decimals: "Amount can have at most 2 decimal places.",
  err_email_invalid: "Please enter a valid email address.",
  err_password_short: "Password must be at least 8 characters.",
  err_password_weak: "Password must include at least one letter and one number.",
  err_wallet_required: "Please select a wallet.",
  err_wallet_archived: "Archived wallets cannot accept new transactions.",
  err_transfer_same_wallet: "Source and destination wallets must be different.",
  err_adjustment_reason_required: "Please enter a reason (at least 3 characters) for this adjustment.",
  err_receipt_empty: "The selected image file is empty.",
  err_receipt_too_large: "Receipt image must be 10 MB or smaller.",
  err_receipt_invalid_format: "Only valid JPEG, PNG, or WebP images are allowed.",
  err_receipt_items_required: "Add at least one item for itemized expense mode.",
  err_receipt_reconcile_mismatch: "Itemized amounts do not match the receipt total.",
  err_generic: "Something went wrong. Please try again.",
  // Public Website (13 sections)
  web_nav_features: "Features",
  web_nav_video: "Tutorial",
  web_nav_how: "How It Works",
  web_nav_faq: "FAQ",
  web_nav_download: "Download",
  web_nav_about: "About",
  web_video_eyebrow: "30-Second Walkthrough",
  web_video_title: "See How Tigomara Works",
  web_video_subtitle: "Quick guide to picking your language, tracking PH wallets, scanning real receipts, planning budgets, and installing free on any device.",
  web_video_cta: "Watch 30s Demo",
  web_video_ch1: "0:00 Intro",
  web_video_ch2: "0:05 Languages",
  web_video_ch3: "0:10 Wallets",
  web_video_ch4: "0:15 OCR & Calc",
  web_video_ch5: "0:20 Budgets & Bills",
  web_video_ch6: "0:25 Install Free",
  web_hero_eyebrow: "Personal Finance for the Philippines",
  web_hero_title: "Every Peso Has a Purpose.",
  web_hero_subtitle: "Your Money. Your Goals. Your Future. Manage wallets, scan real receipts with OCR, plan budgets, track bills, and save with clarity \u2014 free on Android APK, iPhone, iPad, Mac, and desktop.",
  web_hero_primary_cta: "Create Free Account",
  web_hero_secondary_cta: "Download Android APK",
  web_hero_apple_cta: "Use Free on iPhone / iPad / Mac",
  web_preview_title: "One Calm Workspace Across Every Device",
  web_preview_subtitle: "Responsive from pocket phones to widescreen iMac displays \u2014 powered by the exact same private, encrypted account.",
  web_stat_languages: "Languages",
  web_stat_templates: "PH Wallet Templates",
  web_stat_rls: "Private Row-Level Security",
  web_stat_cost: "Cost to Access",
  web_features_title: "Built for Real Daily Money Decisions",
  web_features_subtitle: "No clutter, no fake numbers, and never any request for banking passwords or OTPs.",
  web_how_title: "How Tigomara Works",
  web_how_step1_title: "Choose Your Language & Wallets",
  web_how_step1_body: "Pick English, Filipino, or Bisaya, then add GCash, Maya, GoTyme, SeaBank, BPI, BDO, UnionBank, Coins.ph, Cash, or custom wallets.",
  web_how_step2_title: "Record, Scan & Schedule",
  web_how_step2_body: "Log expenses and income, calculate splits safely, scan Philippine receipts with real OCR, and set payment reminders.",
  web_how_step3_title: "Save With Confidence",
  web_how_step3_body: "Watch your Total Balance, Available Balance, Reserved Savings, and Budgets stay mathematically reconciled at all times.",
  web_screenshots_title: "Designed for Clarity & Speed",
  web_benefits_title: "Zero Cost. Zero Bank Passwords. Full Ownership.",
  web_benefits_1_title: "Philippines-Ready (PHP / \u20B1)",
  web_benefits_1_body: "Built around Philippine Peso precision, local e-wallet templates, BIR-style receipt layouts, and natural EN/FIL/CEB wording.",
  web_benefits_2_title: "Free on Every Device",
  web_benefits_2_body: "Install the signed Android APK directly, or use the full responsive Web App (PWA) for free on iPhone, iPad, iMac, and laptops \u2014 no App Store fees.",
  web_benefits_3_title: "Offline-First & Private",
  web_benefits_3_body: "Local SQLite storage on Android keeps working offline, and Supabase Row Level Security isolates every peso record strictly to you.",
  web_faq_title: "Frequently Asked Questions",
  web_faq_q1: "Does Tigomara connect directly to my GCash, Maya, or bank account?",
  web_faq_a1: "No. Tigomara uses manually maintained wallet records. It never asks for banking passwords, PINs, or OTPs.",
  web_faq_q2: "How can iPhone, iPad, and Mac users use Tigomara for free?",
  web_faq_a2: 'Open Tigomara in Safari, sign in, tap Share, and choose "Add to Home Screen" for a full-screen app experience with zero App Store fees.',
  web_faq_q3: "Does the receipt scanner use real OCR?",
  web_faq_a3: "Yes. Android uses on-device Google ML Kit Text Recognition (works offline). The Web App uses client-side Tesseract.js OCR. Every scan requires your review before saving.",
  web_faq_q4: "Can I switch between English, Filipino, and Bisaya anytime?",
  web_faq_a4: "Yes. Switch instantly from Settings or the navigation bar without losing data or creating a new account.",
  web_download_title: "Get Tigomara on Every Device",
  web_download_android_title: "Android Application (APK)",
  web_download_android_desc: "Install the signed Tigomara release APK directly on your Android phone (Android 7.0+). Includes offline SQLite storage, local reminders, and on-device ML Kit OCR.",
  web_download_apple_title: "iPhone, iPad, iMac & Desktop (Free)",
  web_download_apple_desc: "Access every Tigomara feature directly in your browser or install it to your Home Screen \u2014 zero App Store cost, instant updates, and synced with your Android account.",
  web_privacy_title: "Privacy Policy",
  web_terms_title: "Terms & Conditions",
  web_contact_title: "Contact & Support",
  web_contact_body: "Have questions about Tigomara, bug reports, or privacy requests? Reach out via our official support email or repository issue tracker.",
  web_footer_rights: '\xA9 {year} Tigomara. Inspired by "tigom" \u2014 Every Peso Has a Purpose.'
};

// src/i18n/fil.ts
var fil = {
  // Brand
  brand_name: "Tigomara",
  brand_tagline: "Bawat Piso ay May Layunin.",
  brand_support_msg: "Iyong Pera. Iyong mga Layunin. Iyong Kinabukasan.",
  brand_origin_note: 'Hang\xF2 sa salitang Bisaya na "tigom" \u2014 pag-iipon, pagtitipon, at pagtatabi ng pera.',
  // Languages
  lang_label: "Wika",
  lang_en: "English",
  lang_fil: "Filipino",
  lang_ceb: "Bisaya",
  // Common actions
  action_save: "I-save",
  action_cancel: "Kanselahin",
  action_delete: "Tanggalin",
  action_edit: "I-edit",
  action_archive: "I-archive",
  action_confirm: "Kumpirmahin",
  action_close: "Isara",
  action_add: "Idagdag",
  action_search: "Hanapin",
  action_filter: "Salain",
  action_export: "I-export",
  action_export_csv: "I-export ang CSV",
  action_export_pdf: "I-export ang PDF",
  action_retry: "Subukan Ulit",
  action_continue: "Magpatuloy",
  action_back: "Bumalik",
  action_done: "Tapos Na",
  action_view_all: "Tingnan Lahat",
  action_sign_in: "Mag-sign In",
  action_create_account: "Gumawa ng Account",
  action_sign_out: "Mag-sign Out",
  action_download_apk: "I-download ang Android APK",
  action_open_web_app: "Buksan ang Web App",
  action_sync_now: "I-sync Ngayon",
  action_mark_paid: "Markahang Bayad",
  action_confirm_received: "Kumpirmahing Natanggap",
  // Status labels
  status_loading: "Naglo-load...",
  status_saving: "Sine-save...",
  status_online: "Online",
  status_offline: "Offline",
  status_synced: "Naka-sync na",
  status_pending_sync: "{count} nakapilang i-sync",
  status_sync_error: "May problema sa sync",
  status_session_expired: "Nag-expire ang session. Mag-sign in ulit para ma-sync ang mga nakapilang tala.",
  status_confirmed: "Kumpirmado",
  status_archived: "Naka-archive",
  status_reversed: "Binawi",
  status_upcoming: "Paparating",
  status_due_today: "Takda Ngayon",
  status_overdue: "Lampas sa Takda",
  status_paid: "Bayad Na",
  status_cancelled: "Kinansela",
  status_scheduled: "Naka-schedule",
  status_active: "Aktibo",
  status_completed: "Tapos Na",
  status_estimate: "Tantiya Lamang",
  // Navigation (5 main destinations)
  nav_home: "Tahanan",
  nav_transactions: "Transaksyon",
  nav_calculator: "Calculator",
  nav_calendar: "Kalendaryo",
  nav_more: "Iba Pa",
  // More menu
  menu_wallets: "Mga Wallet",
  menu_savings: "Ipon (Savings)",
  menu_budgets: "Budget",
  menu_reports: "Mga Ulat",
  menu_scanner: "Scanner ng Resibo",
  menu_categories: "Mga Kategorya",
  menu_recurring: "Paulit-ulit na Transaksyon",
  menu_notifications: "Mga Abiso",
  menu_settings: "Mga Setting",
  menu_account: "Pamamahala ng Account",
  // Auth & Onboarding
  onboarding_title: "Kontrolin ang Bawat Piso",
  onboarding_subtitle: "Piliin ang gusto mong wika para magsimula sa Tigomara. Maaari mo itong palitan anumang oras sa Mga Setting.",
  auth_login_title: "Maligayang pagbabalik",
  auth_login_subtitle: "Mag-sign in para ma-access ang iyong Tigomara sa Android, iPhone, iPad, Mac, at desktop.",
  auth_register_title: "Gumawa ng iyong account",
  auth_register_subtitle: "Simulan nang libre ang pagsubaybay ng wallet, budget, resibo, at ipon.",
  auth_reset_title: "I-reset ang password",
  auth_reset_subtitle: "Ilagay ang iyong email para makatanggap ng link sa pag-reset ng password.",
  auth_email: "Email address",
  auth_password: "Password",
  auth_full_name: "Buong pangalan",
  auth_forgot_password: "Nakalimutan ang password?",
  auth_no_account: "Bago sa Tigomara?",
  auth_have_account: "May account ka na?",
  auth_send_reset: "Ipadala ang Reset Link",
  auth_reset_sent: "Kung may tumutugmang account sa email na iyan, naipadala na ang reset link.",
  auth_verify_notice: "Suriin ang iyong email kung kailangang i-verify ang account bago mag-sign in.",
  // Dashboard
  dash_total_balance: "Kabuuang Balanse",
  dash_available_balance: "Available na Balanse",
  dash_reserved_savings: "Nakalaang Ipon",
  dash_income_month: "Kita Ngayong Buwan",
  dash_expenses_month: "Gastos Ngayong Buwan",
  dash_remaining_budget: "Natitirang Budget",
  dash_spending_summary: "Buod ng Gastos",
  dash_savings_progress: "Progreso ng Ipon",
  dash_recent_transactions: "Mga Kamakailang Transaksyon",
  dash_upcoming_payments: "Mga Paparating na Bayarin",
  dash_upcoming_events: "Mga Paparating na Kaganapan",
  dash_quick_actions: "Mabilisang Aksyon",
  dash_empty_title: "Malinis at totoo ang iyong simula",
  dash_empty_body: "Gumawa ng una mong wallet para masubaybayan ang totoong balanse mo sa Peso.",
  dash_no_transactions: "Wala pang transaksyon.",
  dash_no_upcoming: "Walang paparating na bayarin.",
  dash_no_budget: "Wala pang itinakdang budget ngayong buwan.",
  qa_add_expense: "Magdagdag ng Gastos",
  qa_add_income: "Magdagdag ng Kita",
  qa_add_savings: "Magdagdag sa Ipon",
  qa_transfer: "Maglipat ng Pera",
  qa_scan_receipt: "I-scan ang Resibo",
  qa_calculator: "Calculator",
  qa_add_reminder: "Magdagdag ng Paalala",
  // Transactions
  tx_expenses: "Mga Gastos",
  tx_income: "Mga Kita",
  tx_all: "Lahat",
  tx_amount: "Halaga (\u20B1)",
  tx_category: "Kategorya",
  tx_source: "Pinagmulan",
  tx_wallet: "Wallet",
  tx_date: "Petsa",
  tx_description: "Paglalarawan",
  tx_notes: "Mga Tala",
  tx_tags: "Mga Tag (paghiwalayin ng kuwit)",
  tx_add_expense: "Magdagdag ng Gastos",
  tx_add_income: "Magdagdag ng Kita",
  tx_edit_transaction: "I-edit ang Transaksyon",
  tx_delete_confirm: "Tanggalin o bawiin ang transaksyong ito? Maa-update ang balanse ng wallet at budget.",
  tx_search_placeholder: "Hanapin ang paglalarawan, tala, o tag...",
  // Default Categories
  cat_food: "Pagkain",
  cat_transportation: "Transportasyon",
  cat_school: "Paaralan",
  cat_shopping: "Pamimili",
  cat_bills: "Mga Bayarin",
  cat_entertainment: "Libangan",
  cat_health: "Kalusugan",
  cat_personal_care: "Personal na Pangangalaga",
  cat_groceries: "Grocery",
  cat_others: "Iba Pa",
  cat_salary: "Suweldo",
  cat_allowance: "Allowance",
  cat_freelance: "Freelance",
  cat_business: "Negosyo",
  cat_gifts: "Regalo",
  cat_other: "Iba Pa",
  // Wallets & Transfers & Balance
  wallet_title: "Mga Wallet at E-Wallet",
  wallet_manual_disclaimer: "Mano-mano lang ang pagtatala ng wallet dito. Hindi kumokonekta ang Tigomara sa GCash, Maya, o bangko at hindi humihingi ng password, PIN, o OTP.",
  wallet_add: "Magdagdag ng Wallet",
  wallet_name: "Pangalan ng Wallet",
  wallet_template: "Template",
  wallet_type: "Uri ng Wallet",
  wallet_opening_balance: "Panimulang Balanse (\u20B1)",
  wallet_default: "Gawing Default na Wallet",
  wallet_type_general: "Pangkalahatan",
  wallet_type_ewallet: "E-Wallet",
  wallet_type_bank: "Bangko",
  wallet_type_cash: "Cash",
  wallet_type_savings: "Wallet para sa Ipon",
  transfer_title: "Maglipat sa Pagitan ng mga Wallet",
  transfer_source: "Mula sa Wallet",
  transfer_dest: "Papunta sa Wallet",
  transfer_note: "Ang paglipat ng pera ay hindi itinuturing na kita o gastos.",
  adj_title: "Pagsasaayos ng Balanse",
  adj_delta: "Halaga ng Pagsasaayos (+ / \u2212)",
  adj_reason: "Dahilan (kailangan para sa audit record)",
  adj_history: "Kasaysayan ng Balanse",
  wallet_empty: "Wala pang wallet. Pumili ng GCash, Maya, Cash, o gumawa ng sarili mong wallet.",
  // Savings
  savings_title: "Mga Layunin sa Ipon",
  savings_add_goal: "Bagong Layunin sa Ipon",
  savings_goal_name: "Pangalan ng Layunin",
  savings_target_amount: "Target na Halaga (\u20B1)",
  savings_target_date: "Target na Petsa",
  savings_mode: "Paraan ng Paglalaan",
  savings_mode_wallet_alloc: "Ilaan sa loob ng kasalukuyang wallet",
  savings_mode_dedicated: "Subaybayan gamit ang hiwalay na savings wallet",
  savings_contribute: "Magdagdag ng Ipon",
  savings_withdraw: "Mag-withdraw",
  savings_rule_note: "Ang paglalaan ng ipon ay nagtatabi lang ng kasalukuyang pera at hindi gumagawa ng bagong kita.",
  savings_empty: "Wala ka pang layunin sa ipon. Magsimula sa Emergency Fund, tuition, o bakasyon.",
  // Budgets
  budget_title: "Mga Budget",
  budget_add: "Magtakda ng Budget",
  budget_name: "Pangalan ng Budget",
  budget_overall: "Kabuuang Buwanang Budget",
  budget_period: "Panahon",
  budget_monthly: "Buwanan",
  budget_weekly: "Lingguhan",
  budget_yearly: "Taunan",
  budget_limit: "Limitasyon (\u20B1)",
  budget_used: "Nagamit",
  budget_remaining: "Natitira",
  budget_warn_80: "Malapit nang maubos (80%+ nagamit)",
  budget_warn_100: "Naabot na ang limitasyon ng budget (100%)",
  budget_warn_exceeded: "Lumampas na sa budget",
  budget_rule_note: "Mga kumpirmadong gastos lang ang binibilang sa budget. Hindi kasama ang transfer at ipon.",
  budget_empty: "Wala pang itinakdang budget.",
  // Calculator
  calc_title: "Financial Calculator",
  calc_history: "Kasaysayan ng Kalkulasyon",
  calc_history_note: "Hindi nakakaapekto sa balanse ng wallet ang kasaysayan ng calculator.",
  calc_clear: "Burahin",
  calc_use_as: "Gamitin ang Resulta Bilang",
  calc_use_expense: "I-save bilang Gastos",
  calc_use_income: "I-save bilang Kita",
  calc_use_savings: "I-save bilang Dagdag sa Ipon",
  calc_use_opening: "Gamitin bilang Panimulang Balanse",
  calc_use_adjustment: "Gamitin bilang Pagsasaayos ng Balanse",
  calc_use_transfer: "Ilipat sa Pagitan ng mga Wallet",
  calc_empty: "0",
  calc_err_div_zero: "Hindi maaaring maghati sa zero.",
  calc_err_invalid: "Hindi wasto ang pormula sa math.",
  calc_err_parens: "Hindi tugma ang mga panaklong.",
  calc_err_overflow: "Masyadong malaki ang resulta.",
  // Receipt Scanner & OCR
  ocr_title: "Scanner ng Resibo",
  ocr_subtitle: "Totoong OCR para sa mga resibo sa Pilipinas (\u20B1). Suriin at kumpirmahin bago i-save.",
  ocr_take_photo: "Kunan ng Larawan ang Resibo",
  ocr_upload_gallery: "Pumili mula sa Gallery",
  ocr_rotate: "Iikot nang 90\xB0",
  ocr_processing: "Binabasa ang resibo gamit ang OCR...",
  ocr_review_title: "Suriin ang mga Nabasang Detalye",
  ocr_merchant: "Pangalan ng Tindahan",
  ocr_address: "Address",
  ocr_receipt_no: "Numero ng OR / SI / Resibo",
  ocr_date: "Petsa ng Resibo",
  ocr_time: "Oras ng Resibo",
  ocr_subtotal: "Subtotal (\u20B1)",
  ocr_discount: "Diskwento (\u20B1)",
  ocr_tax: "VAT / Buwis (\u20B1)",
  ocr_total: "Kabuuang Halaga (\u20B1)",
  ocr_payment_method: "Paraan ng Bayad sa Resibo",
  ocr_confidence: "Kumpiyansa ng OCR",
  ocr_mode_total: "Isang Kabuuang Gastos",
  ocr_mode_itemized: "Isa-isang Item na Gastos",
  ocr_items: "Mga Item sa Resibo",
  ocr_add_item: "Magdagdag ng Item",
  ocr_confirm_save: "Kumpirmahin at I-save ang Gastos",
  ocr_history: "Kasaysayan ng mga Resibo",
  ocr_duplicate_warning: "May katulad nang resibo (parehong tindahan, petsa, at kabuuan). Suriin muna bago i-save.",
  ocr_warn_missing_total: "Hindi malinaw na nabasa ang kabuuan. Ilagay ito nang mano-mano bago i-save.",
  ocr_warn_low_confidence: "Malabo ang ilang bahagi ng larawan. Pakisuri nang mabuti ang bawat field.",
  ocr_warn_sparse_text: "Kaunting teksto lang ang nabasa. Subukan ang mas malinaw at maliwanag na kuha.",
  ocr_warn_mismatch: "Hindi tugma ang kabuuan ng mga item sa total ng resibo.",
  ocr_manual_review_note: "Hindi kailanman awtomatikong gumagawa ng gastos ang OCR. Kailangan muna ang iyong kumpirmasyon.",
  ocr_empty_history: "Wala pang na-scan na resibo.",
  // Calendar & Reminders
  cal_title: "Kalendaryong Pinansyal",
  cal_view_monthly: "Buwanan",
  cal_view_weekly: "Lingguhan",
  cal_view_daily: "Arawan",
  cal_view_agenda: "Agenda",
  cal_view_upcoming: "Paparating",
  cal_add_reminder: "Magdagdag ng Paalala sa Bayarin",
  cal_add_expected_income: "Magdagdag ng Inaasahang Kita",
  cal_add_event: "Magdagdag ng Kaganapan",
  cal_expected_income_note: "Lalabas sa kalendaryo at forecast ang inaasahang kita, pero hindi ito dadagdag sa balanse hangga\u2019t hindi kinukumpirma.",
  cal_unpaid_note: "Hindi nagbabawas ng pera ang hindi pa bayad na paalala. Isang gastos lang ang mabubuo kapag kinumpirma.",
  cal_forecast_title: "30-Araw na Tantiya ng Balanse",
  cal_forecast_disclaimer: "Tantiya lamang ito batay sa available na balanse, inaasahang kita, at mga hindi pa bayad na paalala.",
  cal_payment_name: "Pangalan ng Bayarin",
  cal_payment_type: "Uri ng Bayarin",
  cal_due_date: "Takdang Petsa",
  cal_recurrence: "Pag-ulit",
  cal_lead_days: "Paalalahanan Ako",
  cal_lead_7: "7 araw bago ang takda",
  cal_lead_3: "3 araw bago ang takda",
  cal_lead_1: "1 araw bago ang takda",
  cal_lead_0: "Sa mismong araw ng takda",
  cal_mark_paid_title: "Kumpirmahin ang Bayad",
  cal_mark_paid_body: "Kumpirmahin ang totoong halaga, ginamit na wallet, at petsa ng bayad. Isang gastos lang ang gagawin.",
  pay_electricity: "Kuryente",
  pay_water: "Tubig",
  pay_internet: "Internet",
  pay_rent: "Upa",
  pay_tuition: "Tuition",
  pay_loans: "Pautang / Loan",
  pay_installments: "Hulugan",
  pay_credit_cards: "Credit Card",
  pay_subscriptions: "Mga Subscription",
  pay_insurance: "Insurance",
  pay_custom: "Ibang Bayarin",
  // Reports
  rep_title: "Mga Ulat at Pagsusuri",
  rep_daily: "Araw-araw",
  rep_weekly: "Lingguhan",
  rep_monthly: "Buwanan",
  rep_yearly: "Taunan",
  rep_income_vs_expense: "Kita laban sa Gastos",
  rep_category_totals: "Kabuuan Bawat Kategorya",
  rep_wallet_activity: "Aktibidad ng Wallet",
  rep_highest_categories: "Pinakamataas na Gastos",
  rep_prev_comparison: "Paghahambing sa Nakaraang Panahon",
  rep_no_data: "Magtala ng mga kumpirmadong transaksyon para makita ang totoong ulat.",
  // Recurring
  rec_title: "Paulit-ulit na Transaksyon",
  rec_add: "Magdagdag ng Schedule",
  rec_frequency: "Dalas",
  rec_daily: "Araw-araw",
  rec_weekly: "Lingguhan",
  rec_monthly: "Buwanan",
  rec_quarterly: "Kada Tatlong Buwan",
  rec_yearly: "Taunan",
  rec_custom: "Custom na Araw",
  rec_rule_note: "Nagpapaalala lang ang schedule at hindi tahimik na nagbabawas ng pera.",
  rec_empty: "Wala pang paulit-ulit na schedule.",
  // Notifications
  notif_title: "Mga Abiso",
  notif_enable: "Paganahin ang mga Abiso",
  notif_denied: "Naka-block ang pahintulot sa abiso. Buksan ito sa settings ng iyong device o browser.",
  notif_mark_read: "Markahang Nabasa Lahat",
  notif_empty: "Wala pang abiso.",
  // Settings & Account
  settings_title: "Mga Setting",
  settings_appearance: "Hitsura",
  settings_theme_system: "Sistema",
  settings_theme_light: "Maliwanag",
  settings_theme_dark: "Madilim",
  settings_notifications: "Mga Abiso sa Bayarin at Budget",
  settings_sync_status: "Katayuan ng Offline Sync",
  account_title: "Pamamahala ng Account",
  account_profile: "Profile",
  account_export_json: "I-download ang Buong Backup (JSON)",
  account_delete_title: "Tanggalin ang Data / Account",
  account_delete_warning: "Permanenteng matatanggal ang iyong mga wallet, transaksyon, resibo, budget, at ipon. I-type ang DELETE para kumpirmahin.",
  account_delete_btn: "Tanggalin ang Aking Data",
  // Validation & Error messages
  err_amount_invalid: "Maglagay ng wastong numero.",
  err_amount_positive: "Dapat mas malaki sa zero ang halaga.",
  err_amount_negative: "Hindi maaaring negatibo ang halaga.",
  err_amount_max: "Lampas sa pinapayagang limitasyon ang halaga.",
  err_amount_decimals: "Hanggang 2 decimal places lang ang pinapayagan.",
  err_email_invalid: "Maglagay ng wastong email address.",
  err_password_short: "Dapat hindi bababa sa 8 karakter ang password.",
  err_password_weak: "Dapat may kahit isang letra at isang numero ang password.",
  err_wallet_required: "Pumili ng wallet.",
  err_wallet_archived: "Hindi na tumatanggap ng bagong transaksyon ang naka-archive na wallet.",
  err_transfer_same_wallet: "Dapat magkaiba ang pagkukunan at pupuntahang wallet.",
  err_adjustment_reason_required: "Maglagay ng dahilan (hindi bababa sa 3 karakter).",
  err_receipt_empty: "Walang laman ang napiling larawan.",
  err_receipt_too_large: "Dapat 10 MB o mas maliit lang ang larawan ng resibo.",
  err_receipt_invalid_format: "Mga wastong JPEG, PNG, o WebP na larawan lang ang pinapayagan.",
  err_receipt_items_required: "Magdagdag ng kahit isang item para sa itemized mode.",
  err_receipt_reconcile_mismatch: "Hindi tugma ang mga item sa kabuuang halaga ng resibo.",
  err_generic: "May nangyaring problema. Pakisubukan ulit.",
  // Public Website
  web_nav_features: "Mga Tampok",
  web_nav_video: "Tutorial",
  web_nav_how: "Paano Ito Gumagana",
  web_nav_faq: "FAQ",
  web_nav_download: "I-download",
  web_nav_about: "Tungkol",
  web_video_eyebrow: "30-Segundong Gabay",
  web_video_title: "Panoorin Kung Paano Gumagana",
  web_video_subtitle: "Mabilis na gabay sa pagpili ng wika, pagsubaybay sa PH wallets, pag-scan ng resibo, pag-budget, at libreng pag-install sa anumang device.",
  web_video_cta: "Panoorin ang 30s Demo",
  web_video_ch1: "0:00 Intro",
  web_video_ch2: "0:05 Mga Wika",
  web_video_ch3: "0:10 Mga Wallet",
  web_video_ch4: "0:15 OCR at Calc",
  web_video_ch5: "0:20 Budget at Bills",
  web_video_ch6: "0:25 I-install nang Libre",
  web_hero_eyebrow: "Personal na Pananalapi para sa Pilipinas",
  web_hero_title: "Bawat Piso ay May Layunin.",
  web_hero_subtitle: "Iyong Pera. Iyong mga Layunin. Iyong Kinabukasan. Pamahalaan ang mga wallet, mag-scan ng resibo gamit ang OCR, magplano ng budget, at mag-ipon \u2014 libre sa Android APK, iPhone, iPad, Mac, at desktop.",
  web_hero_primary_cta: "Gumawa ng Libreng Account",
  web_hero_secondary_cta: "I-download ang Android APK",
  web_hero_apple_cta: "Gamitin nang Libre sa iPhone / iPad / Mac",
  web_preview_title: "Isang Maayos na Workspace sa Lahat ng Device",
  web_preview_subtitle: "Tumutugon mula cellphone hanggang malalaking iMac screen \u2014 parehong ligtas at pribadong account.",
  web_stat_languages: "Mga Wika",
  web_stat_templates: "PH Wallet Templates",
  web_stat_rls: "Pribadong Seguridad ng Data",
  web_stat_cost: "Gastos sa Paggamit",
  web_features_title: "Ginawa para sa Araw-araw na Desisyon sa Pera",
  web_features_subtitle: "Walang gulo, walang pekeng numero, at hindi kailanman humihingi ng password o OTP sa bangko.",
  web_how_title: "Paano Gumagana ang Tigomara",
  web_how_step1_title: "Piliin ang Wika at mga Wallet",
  web_how_step1_body: "Piliin ang English, Filipino, o Bisaya, at idagdag ang GCash, Maya, GoTyme, SeaBank, BPI, BDO, UnionBank, Coins.ph, Cash, o custom wallet.",
  web_how_step2_title: "Magtala, Mag-scan at Mag-schedule",
  web_how_step2_body: "Itala ang gastos at kita, mag-kalkula nang ligtas, mag-scan ng resibo gamit ang totoong OCR, at maglagay ng paalala sa bayarin.",
  web_how_step3_title: "Mag-ipon nang May Tiwala",
  web_how_step3_body: "Tiyaking laging tugma ang Kabuuang Balanse, Available na Balanse, Nakalaang Ipon, at Budget.",
  web_screenshots_title: "Disenyong Malinaw at Mabilis",
  web_benefits_title: "Libre. Walang Bank Password. Ikaw ang May-ari.",
  web_benefits_1_title: "Handa para sa Pilipinas (PHP / \u20B1)",
  web_benefits_1_body: "Naka-focus sa Philippine Peso, lokal na e-wallet template, resibong BIR-style, at natural na EN/FIL/CEB.",
  web_benefits_2_title: "Libre sa Bawat Device",
  web_benefits_2_body: "I-install nang direkta ang signed Android APK, o gamitin nang libre ang Web App (PWA) sa iPhone, iPad, iMac, at laptop.",
  web_benefits_3_title: "Offline-First at Pribado",
  web_benefits_3_body: "Gumagana offline gamit ang lokal na SQLite sa Android, at mahigpit na binabantayan ng Supabase Row Level Security ang data mo.",
  web_faq_title: "Mga Madalas Itanong",
  web_faq_q1: "Direkta bang kumokonekta ang Tigomara sa GCash, Maya, o bangko ko?",
  web_faq_a1: "Hindi. Mano-mano ang pagtatala ng wallet dito at hindi kami humihingi ng banking password, PIN, o OTP.",
  web_faq_q2: "Paano magagamit nang libre sa iPhone, iPad, at Mac ang Tigomara?",
  web_faq_a2: 'Buksan sa Safari, mag-sign in, pindutin ang Share, at piliin ang "Add to Home Screen" nang walang bayad sa App Store.',
  web_faq_q3: "Totoong OCR ba ang scanner ng resibo?",
  web_faq_a3: "Oo. Gumagamit ang Android ng on-device Google ML Kit (gumagana kahit offline). Ang Web App ay gumagamit ng Tesseract.js OCR. Ikaw pa rin ang magkukumpirma bago i-save.",
  web_faq_q4: "Maaari ko bang palitan ang wika anumang oras?",
  web_faq_a4: "Oo. Magpalit sa pagitan ng English, Filipino, at Bisaya sa Settings anumang oras nang hindi nawawala ang data.",
  web_download_title: "Kunin ang Tigomara sa Lahat ng Device",
  web_download_android_title: "Android Application (APK)",
  web_download_android_desc: "Direktang i-install ang signed release APK sa Android phone (Android 7.0+). May offline SQLite, lokal na paalala, at ML Kit OCR.",
  web_download_apple_title: "iPhone, iPad, iMac at Desktop (Libre)",
  web_download_apple_desc: "Gamitin agad sa browser o ilagay sa Home Screen \u2014 walang bayad sa App Store at laging naka-sync sa Android account mo.",
  web_privacy_title: "Patakaran sa Privacy",
  web_terms_title: "Mga Tuntunin at Kundisyon",
  web_contact_title: "Makipag-ugnayan at Suporta",
  web_contact_body: "May tanong tungkol sa Tigomara o ulat ng bug? Makipag-ugnayan sa aming opisyal na support email o issue tracker.",
  web_footer_rights: '\xA9 {year} Tigomara. Hang\xF2 sa "tigom" \u2014 Bawat Piso ay May Layunin.'
};

// src/i18n/ceb.ts
var ceb = {
  // Brand
  brand_name: "Tigomara",
  brand_tagline: "Kada Piso May Katuyoan.",
  brand_support_msg: "Imong Kwarta. Imong mga Tumong. Imong Kaugmaon.",
  brand_origin_note: 'Gikan sa pulong nga Bisaya nga "tigom" \u2014 pagtipig, paghiusa, ug paglain og kwarta.',
  // Languages
  lang_label: "Pinulongan",
  lang_en: "English",
  lang_fil: "Filipino",
  lang_ceb: "Bisaya",
  // Common actions
  action_save: "I-save",
  action_cancel: "Kanselahon",
  action_delete: "Papason",
  action_edit: "Usbon",
  action_archive: "I-archive",
  action_confirm: "Kumpirmahon",
  action_close: "Sirad-an",
  action_add: "Idugang",
  action_search: "Pangitaon",
  action_filter: "Salain",
  action_export: "I-export",
  action_export_csv: "I-export ang CSV",
  action_export_pdf: "I-export ang PDF",
  action_retry: "Sulayan Pag-usab",
  action_continue: "Magpadayon",
  action_back: "Balik",
  action_done: "Human Na",
  action_view_all: "Tan-awon Tanan",
  action_sign_in: "Mag-sign In",
  action_create_account: "Paghimo og Account",
  action_sign_out: "Mag-sign Out",
  action_download_apk: "I-download ang Android APK",
  action_open_web_app: "Ablihi ang Web App",
  action_sync_now: "I-sync Karon",
  action_mark_paid: "Markahan nga Bayad",
  action_confirm_received: "Kumpirmahang Nadawat",
  // Status labels
  status_loading: "Nagkarga...",
  status_saving: "Nag-save...",
  status_online: "Online",
  status_offline: "Offline",
  status_synced: "Na-sync na",
  status_pending_sync: "{count} naghulat ma-sync",
  status_sync_error: "Naay problema sa sync",
  status_session_expired: "Na-expire ang session. Mag-sign in balik aron ma-sync ang mga natala.",
  status_confirmed: "Kumpirmado",
  status_archived: "Naka-archive",
  status_reversed: "Gibawi",
  status_upcoming: "Umabotay",
  status_due_today: "Takda Karon",
  status_overdue: "Nilapas na sa Takda",
  status_paid: "Bayad Na",
  status_cancelled: "Gikanselar",
  status_scheduled: "Naka-iskedyul",
  status_active: "Aktibo",
  status_completed: "Human Na",
  status_estimate: "Bana-bana Lang",
  // Navigation (5 main destinations)
  nav_home: "Balay",
  nav_transactions: "Transaksyon",
  nav_calculator: "Calculator",
  nav_calendar: "Kalendaryo",
  nav_more: "Uban Pa",
  // More menu
  menu_wallets: "Mga Wallet",
  menu_savings: "Tinigom (Savings)",
  menu_budgets: "Budget",
  menu_reports: "Mga Report",
  menu_scanner: "Scanner sa Resibo",
  menu_categories: "Mga Kategorya",
  menu_recurring: "Balik-balik nga Transaksyon",
  menu_notifications: "Mga Pahibalo",
  menu_settings: "Mga Setting",
  menu_account: "Pagdumala sa Account",
  // Auth & Onboarding
  onboarding_title: "Kontrola ang Kada Piso",
  onboarding_subtitle: "Pilia ang imong gusto nga pinulongan aron magsugod sa Tigomara. Pwede ra ni usbon bisan kanus-a sa Mga Setting.",
  auth_login_title: "Maayong pagbalik",
  auth_login_subtitle: "Mag-sign in aron ma-access ang imong Tigomara sa Android, iPhone, iPad, Mac, ug desktop.",
  auth_register_title: "Paghimo og imong account",
  auth_register_subtitle: "Sugdi nga libre ang pagsubay sa imong wallet, budget, resibo, ug tinigom.",
  auth_reset_title: "I-reset ang password",
  auth_reset_subtitle: "Ibutang ang imong email aron makadawat og link sa pag-reset sa password.",
  auth_email: "Email address",
  auth_password: "Password",
  auth_full_name: "Tibuok pangalan",
  auth_forgot_password: "Nakalimtan ang password?",
  auth_no_account: "Bag-o ka sa Tigomara?",
  auth_have_account: "Naa na kay account?",
  auth_send_reset: "Ipadala ang Reset Link",
  auth_reset_sent: "Kung naay account nga parehas anang email, napadala na ang reset link.",
  auth_verify_notice: "Susiha ang imong email kung kinahanglan i-verify ang account una mag-sign in.",
  // Dashboard
  dash_total_balance: "Kinatibuk-ang Balanse",
  dash_available_balance: "Magamit nga Balanse",
  dash_reserved_savings: "Gitagana nga Tinigom",
  dash_income_month: "Kita Karong Bulana",
  dash_expenses_month: "Gasto Karong Bulana",
  dash_remaining_budget: "Nahibiling Budget",
  dash_spending_summary: "Sumada sa Gasto",
  dash_savings_progress: "Lambo sa Tinigom",
  dash_recent_transactions: "Mga Bag-ong Transaksyon",
  dash_upcoming_payments: "Mga Umabotay nga Bayranan",
  dash_upcoming_events: "Mga Umabotay nga Hitabo",
  dash_quick_actions: "Paspas nga Aksyon",
  dash_empty_title: "Limpyo ug tinuod ang imong pagsugod",
  dash_empty_body: "Paghimo og una nimong wallet aron masubay ang tinuod nimong balanse sa Peso.",
  dash_no_transactions: "Wala pay transaksyon.",
  dash_no_upcoming: "Walay umabotay nga bayranan.",
  dash_no_budget: "Wala pay gitakda nga budget karong bulana.",
  qa_add_expense: "Idugang ang Gasto",
  qa_add_income: "Idugang ang Kita",
  qa_add_savings: "Idugang sa Tinigom",
  qa_transfer: "Pagbalhin og Kwarta",
  qa_scan_receipt: "I-scan ang Resibo",
  qa_calculator: "Calculator",
  qa_add_reminder: "Idugang ang Pahinumdom",
  // Transactions
  tx_expenses: "Mga Gasto",
  tx_income: "Mga Kita",
  tx_all: "Tanan",
  tx_amount: "Kantidad (\u20B1)",
  tx_category: "Kategorya",
  tx_source: "Gigikanan",
  tx_wallet: "Wallet",
  tx_date: "Petsa",
  tx_description: "Deskripsyon",
  tx_notes: "Mga Nota",
  tx_tags: "Mga Tag (bulagon og kuwit)",
  tx_add_expense: "Idugang ang Gasto",
  tx_add_income: "Idugang ang Kita",
  tx_edit_transaction: "Usbon ang Transaksyon",
  tx_delete_confirm: "Papason o bawion kini nga transaksyon? Ma-update ang balanse sa wallet ug budget.",
  tx_search_placeholder: "Pangitaa ang deskripsyon, nota, o tag...",
  // Default Categories
  cat_food: "Pagkaon",
  cat_transportation: "Transportasyon",
  cat_school: "Eskwelahan",
  cat_shopping: "Pagpamalit",
  cat_bills: "Mga Bayranan",
  cat_entertainment: "Lingaw-lingaw",
  cat_health: "Panglawas",
  cat_personal_care: "Personal nga Pag-atiman",
  cat_groceries: "Grocery",
  cat_others: "Uban Pa",
  cat_salary: "Sweldo",
  cat_allowance: "Allowance",
  cat_freelance: "Freelance",
  cat_business: "Negosyo",
  cat_gifts: "Regalo",
  cat_other: "Uban Pa",
  // Wallets & Transfers & Balance
  wallet_title: "Mga Wallet ug E-Wallet",
  wallet_manual_disclaimer: "Mano-mano lang ang pagtala sa wallet diri. Dili mokonektar ang Tigomara sa GCash, Maya, o bangko ug dili gyud mangayo og password, PIN, o OTP.",
  wallet_add: "Pagdugang og Wallet",
  wallet_name: "Pangalan sa Wallet",
  wallet_template: "Template",
  wallet_type: "Klase sa Wallet",
  wallet_opening_balance: "Sinugdanang Balanse (\u20B1)",
  wallet_default: "Himoon nga Default Wallet",
  wallet_type_general: "Kasagaran",
  wallet_type_ewallet: "E-Wallet",
  wallet_type_bank: "Bangko",
  wallet_type_cash: "Cash",
  wallet_type_savings: "Wallet para sa Tinigom",
  transfer_title: "Pagbalhin Tali sa mga Wallet",
  transfer_source: "Gikan sa Wallet",
  transfer_dest: "Padulong sa Wallet",
  transfer_note: "Ang pagbalhin og kwarta dili isipon nga kita o gasto.",
  adj_title: "Pag-adjust sa Balanse",
  adj_delta: "Kantidad sa Adjustment (+ / \u2212)",
  adj_reason: "Rason (kinahanglan para sa audit record)",
  adj_history: "Kasaysayan sa Balanse",
  wallet_empty: "Wala pay wallet. Pili og GCash, Maya, Cash, o paghimo og kaugalingon nimong wallet.",
  // Savings
  savings_title: "Mga Tumong sa Tinigom",
  savings_add_goal: "Bag-ong Tumong sa Tinigom",
  savings_goal_name: "Pangalan sa Tumong",
  savings_target_amount: "Target nga Kantidad (\u20B1)",
  savings_target_date: "Target nga Petsa",
  savings_mode: "Paagi sa Pagtagana",
  savings_mode_wallet_alloc: "Itagana sulod sa kasamtangang wallet",
  savings_mode_dedicated: "Subayon gamit ang lahi nga savings wallet",
  savings_contribute: "Magdugang og Tinigom",
  savings_withdraw: "Mag-withdraw",
  savings_rule_note: "Ang pagtagana sa tinigom naglain lang sa naa na nimong kwarta ug dili maghimo og bag-ong kita.",
  savings_empty: "Wala pa kay tumong sa tinigom. Sugdi sa Emergency Fund, tuition, o biyahe.",
  // Budgets
  budget_title: "Mga Budget",
  budget_add: "Pagtakda og Budget",
  budget_name: "Pangalan sa Budget",
  budget_overall: "Kinatibuk-ang Budget sa Bulan",
  budget_period: "Panahon",
  budget_monthly: "Matag Bulan",
  budget_weekly: "Matag Semana",
  budget_yearly: "Matag Tuig",
  budget_limit: "Limitasyon (\u20B1)",
  budget_used: "Nagamit",
  budget_remaining: "Nahibilin",
  budget_warn_80: "Hapit na mahurot (80%+ nagamit)",
  budget_warn_100: "Naabot na ang limit sa budget (100%)",
  budget_warn_exceeded: "Nilapas na sa budget",
  budget_rule_note: "Mga kumpirmadong gasto lang ang apil sa budget. Dili apil ang transfer ug tinigom.",
  budget_empty: "Wala pay gitakda nga budget.",
  // Calculator
  calc_title: "Financial Calculator",
  calc_history: "Kasaysayan sa Kwenta",
  calc_history_note: "Dili makaapekto sa balanse sa imong wallet ang kasaysayan sa calculator.",
  calc_clear: "Limpyohi",
  calc_use_as: "Gamita ang Resulta Ingon",
  calc_use_expense: "I-save nga Gasto",
  calc_use_income: "I-save nga Kita",
  calc_use_savings: "I-save nga Dugang sa Tinigom",
  calc_use_opening: "Gamita nga Sinugdanang Balanse",
  calc_use_adjustment: "Gamita nga Adjustment sa Balanse",
  calc_use_transfer: "Ibalhin Tali sa mga Wallet",
  calc_empty: "0",
  calc_err_div_zero: "Dili pwede magbahin sa zero.",
  calc_err_invalid: "Sayop ang pormula sa math.",
  calc_err_parens: "Dili parehas ang mga parentesis.",
  calc_err_overflow: "Dako ra kaayo ang resulta.",
  // Receipt Scanner & OCR
  ocr_title: "Scanner sa Resibo",
  ocr_subtitle: "Tinuod nga OCR para sa mga resibo sa Pilipinas (\u20B1). Susiha ug kumpirmaha una i-save.",
  ocr_take_photo: "Kuha og Litrato sa Resibo",
  ocr_upload_gallery: "Pili gikan sa Gallery",
  ocr_rotate: "Tuyokon og 90\xB0",
  ocr_processing: "Gibasa ang resibo gamit ang OCR...",
  ocr_review_title: "Susiha ang mga Nabasa nga Detalye",
  ocr_merchant: "Pangalan sa Tindahan",
  ocr_address: "Address",
  ocr_receipt_no: "Numero sa OR / SI / Resibo",
  ocr_date: "Petsa sa Resibo",
  ocr_time: "Oras sa Resibo",
  ocr_subtotal: "Subtotal (\u20B1)",
  ocr_discount: "Diskwento (\u20B1)",
  ocr_tax: "VAT / Buhis (\u20B1)",
  ocr_total: "Kinatibuk-ang Kantidad (\u20B1)",
  ocr_payment_method: "Paagi sa Bayad sa Resibo",
  ocr_confidence: "Kaklaro sa OCR",
  ocr_mode_total: "Usa ka Tibuok nga Gasto",
  ocr_mode_itemized: "Tag-sa-tag-sa nga Item",
  ocr_items: "Mga Item sa Resibo",
  ocr_add_item: "Idugang ang Item",
  ocr_confirm_save: "Kumpirmaha ug I-save ang Gasto",
  ocr_history: "Kasaysayan sa mga Resibo",
  ocr_duplicate_warning: "Naa nay parehas nga resibo (parehas nga tindahan, petsa, ug total). Tan-awa og tarong una i-save.",
  ocr_warn_missing_total: "Wala naklaro pagbasa ang total. Ibutang kini nga mano-mano una i-save.",
  ocr_warn_low_confidence: "Lubog ang ubang bahin sa litrato. Susiha og maayo ang matag detalye.",
  ocr_warn_sparse_text: "Gamay ra nga teksto ang nabasa. Sulayi ang mas klaro ug hayag nga kuha.",
  ocr_warn_mismatch: "Wala magtugma ang sumada sa mga item sa total sa resibo.",
  ocr_manual_review_note: "Dili gyud awtomatikong maghimo og gasto ang OCR. Kinahanglan una ang imong kumpirmasyon.",
  ocr_empty_history: "Wala pay na-scan nga resibo.",
  // Calendar & Reminders
  cal_title: "Kalendaryo sa Kwarta",
  cal_view_monthly: "Binulan",
  cal_view_weekly: "Sinemanang",
  cal_view_daily: "Adlaw-adlaw",
  cal_view_agenda: "Agenda",
  cal_view_upcoming: "Umabotay",
  cal_add_reminder: "Pagdugang og Pahinumdom sa Bayranan",
  cal_add_expected_income: "Pagdugang og Gilauman nga Kita",
  cal_add_event: "Pagdugang og Hitabo",
  cal_expected_income_note: "Makita sa kalendaryo ug bana-bana ang gilauman nga kita, pero dili kini modugang sa balanse hangtod makumpirma.",
  cal_unpaid_note: "Dili mokuha og kwarta ang wala pa nabayran nga pahinumdom. Usa ra ka gasto ang mahimo kung makumpirma.",
  cal_forecast_title: "30-Ka-Adlaw nga Bana-bana sa Balanse",
  cal_forecast_disclaimer: "Bana-bana lang kini base sa magamit nga balanse, gilauman nga kita, ug mga wala pa nabayran nga pahinumdom.",
  cal_payment_name: "Pangalan sa Bayranan",
  cal_payment_type: "Klase sa Bayranan",
  cal_due_date: "Takdang Petsa",
  cal_recurrence: "Pagbalik-balik",
  cal_lead_days: "Pahinumdomi Ko",
  cal_lead_7: "7 ka adlaw sa wala pa",
  cal_lead_3: "3 ka adlaw sa wala pa",
  cal_lead_1: "1 ka adlaw sa wala pa",
  cal_lead_0: "Sa mismong adlaw sa takda",
  cal_mark_paid_title: "Kumpirmaha ang Bayad",
  cal_mark_paid_body: "Kumpirmaha ang tinuod nga kantidad, wallet nga gigamit, ug petsa. Usa ra ka gasto ang mahimo.",
  pay_electricity: "Kuryente",
  pay_water: "Tubig",
  pay_internet: "Internet",
  pay_rent: "Abang",
  pay_tuition: "Tuition",
  pay_loans: "Utang / Loan",
  pay_installments: "Datahan / Installment",
  pay_credit_cards: "Credit Card",
  pay_subscriptions: "Mga Subscription",
  pay_insurance: "Insurance",
  pay_custom: "Ubang Bayranan",
  // Reports
  rep_title: "Mga Report ug Analitika",
  rep_daily: "Adlaw-adlaw",
  rep_weekly: "Matag Semana",
  rep_monthly: "Matag Bulan",
  rep_yearly: "Matag Tuig",
  rep_income_vs_expense: "Kita kontra Gasto",
  rep_category_totals: "Total Matag Kategorya",
  rep_wallet_activity: "Lihok sa Wallet",
  rep_highest_categories: "Pinakadako nga Gasto",
  rep_prev_comparison: "Pagtandi sa Miaging Panahon",
  rep_no_data: "Pagtala og kumpirmadong transaksyon aron makita ang tinuod nga report.",
  // Recurring
  rec_title: "Balik-balik nga Transaksyon",
  rec_add: "Pagdugang og Iskedyul",
  rec_frequency: "Kadaghanon",
  rec_daily: "Adlaw-adlaw",
  rec_weekly: "Matag Semana",
  rec_monthly: "Matag Bulan",
  rec_quarterly: "Kada Tulo ka Bulan",
  rec_yearly: "Matag Tuig",
  rec_custom: "Custom nga Adlaw",
  rec_rule_note: "Mopahinumdom lang ang iskedyul ug dili hilom nga mokuha og kwarta.",
  rec_empty: "Wala pay balik-balik nga iskedyul.",
  // Notifications
  notif_title: "Mga Pahibalo",
  notif_enable: "Paandara ang mga Pahibalo",
  notif_denied: "Gibabagan ang pagtugot sa pahibalo. Ablihi kini sa settings sa imong device o browser.",
  notif_mark_read: "Markahan nga Nabasa Tanan",
  notif_empty: "Wala pay pahibalo.",
  // Settings & Account
  settings_title: "Mga Setting",
  settings_appearance: "Hitsura",
  settings_theme_system: "Sistema",
  settings_theme_light: "Hayag",
  settings_theme_dark: "Ngitngit",
  settings_notifications: "Mga Pahibalo sa Bayranan ug Budget",
  settings_sync_status: "Kahimtang sa Offline Sync",
  account_title: "Pagdumala sa Account",
  account_profile: "Profile",
  account_export_json: "I-download ang Tibuok Backup (JSON)",
  account_delete_title: "Papason ang Data / Account",
  account_delete_warning: "Permanenteng mapapas ang imong mga wallet, transaksyon, resibo, budget, ug tinigom. I-type ang DELETE aron makumpirma.",
  account_delete_btn: "Papason ang Akong Data",
  // Validation & Error messages
  err_amount_invalid: "Palihug ibutang ang husto nga numero.",
  err_amount_positive: "Kinahanglan mas dako sa zero ang kantidad.",
  err_amount_negative: "Dili pwede negatibo ang kantidad.",
  err_amount_max: "Nilapas sa gitugotan nga limit ang kantidad.",
  err_amount_decimals: "Hangtod 2 ka decimal places lang ang gitugotan.",
  err_email_invalid: "Palihug ibutang ang husto nga email address.",
  err_password_short: "Kinahanglan labing menos 8 ka karakter ang password.",
  err_password_weak: "Kinahanglan naay labing menos usa ka letra ug usa ka numero ang password.",
  err_wallet_required: "Palihug pili og wallet.",
  err_wallet_archived: "Dili na modawat og bag-ong transaksyon ang naka-archive nga wallet.",
  err_transfer_same_wallet: "Kinahanglan lahi ang gigikanan ug padulngan nga wallet.",
  err_adjustment_reason_required: "Palihug ibutang ang rason (labing menos 3 ka karakter).",
  err_receipt_empty: "Walay sulod ang napiling litrato.",
  err_receipt_too_large: "Kinahanglan 10 MB o mas gamay ra ang litrato sa resibo.",
  err_receipt_invalid_format: "Mga husto nga JPEG, PNG, o WebP nga litrato lang ang pwede.",
  err_receipt_items_required: "Pagdugang og labing menos usa ka item para sa itemized mode.",
  err_receipt_reconcile_mismatch: "Wala magtugma ang mga item sa total sa resibo.",
  err_generic: "Naay sayop nga nahitabo. Palihug sulayi pag-usab.",
  // Public Website
  web_nav_features: "Mga Tampok",
  web_nav_video: "Tutorial",
  web_nav_how: "Giunsa Kini Paglihok",
  web_nav_faq: "FAQ",
  web_nav_download: "I-download",
  web_nav_about: "Mahitungod",
  web_video_eyebrow: "30-Segundo nga Giya",
  web_video_title: "Tan-awa Giunsa Paglihok ang Tigomara",
  web_video_subtitle: "Paspas nga giya sa pagpili og pinulongan, pagsubay sa PH wallets, pag-scan og resibo, pag-budget, ug libreng pag-install sa bisan unsang device.",
  web_video_cta: "Tan-awa ang 30s Demo",
  web_video_ch1: "0:00 Intro",
  web_video_ch2: "0:05 Mga Pinulongan",
  web_video_ch3: "0:10 Mga Wallet",
  web_video_ch4: "0:15 OCR ug Calc",
  web_video_ch5: "0:20 Budget ug Bills",
  web_video_ch6: "0:25 Libre nga Install",
  web_hero_eyebrow: "Personal nga Pananalapi para sa Pilipinas",
  web_hero_title: "Kada Piso May Katuyoan.",
  web_hero_subtitle: "Imong Kwarta. Imong mga Tumong. Imong Kaugmaon. Dumalaha ang mga wallet, pag-scan og resibo gamit ang OCR, pagplano og budget, ug pagtigom \u2014 libre sa Android APK, iPhone, iPad, Mac, ug desktop.",
  web_hero_primary_cta: "Paghimo og Libreng Account",
  web_hero_secondary_cta: "I-download ang Android APK",
  web_hero_apple_cta: "Gamita nga Libre sa iPhone / iPad / Mac",
  web_preview_title: "Usa ka Hapsay nga Workspace sa Matag Device",
  web_preview_subtitle: "Moangay gikan sa cellphone hangtod sa dagkong iMac screen \u2014 parehas nga luwas ug pribado nga account.",
  web_stat_languages: "Mga Pinulongan",
  web_stat_templates: "PH Wallet Templates",
  web_stat_rls: "Pribadong Seguridad sa Data",
  web_stat_cost: "Bayad sa Paggamit",
  web_features_title: "Gihimo para sa Adlaw-adlaw nga Desisyon sa Kwarta",
  web_features_subtitle: "Walay samok, walay peke nga numero, ug dili gyud mangayo og password o OTP sa bangko.",
  web_how_title: "Giunsa Paglihok ang Tigomara",
  web_how_step1_title: "Pilia ang Pinulongan ug mga Wallet",
  web_how_step1_body: "Pili og English, Filipino, o Bisaya, unya idugang ang GCash, Maya, GoTyme, SeaBank, BPI, BDO, UnionBank, Coins.ph, Cash, o custom wallet.",
  web_how_step2_title: "Pagtala, Pag-scan ug Pag-iskedyul",
  web_how_step2_body: "Itala ang gasto ug kita, pagkwenta nga luwas, pag-scan og resibo gamit ang tinuod nga OCR, ug pagbutang og pahinumdom sa bayranan.",
  web_how_step3_title: "Pagtigom nga May Pagsalig",
  web_how_step3_body: "Siguroha nga permi magtugma ang Kinatibuk-ang Balanse, Magamit nga Balanse, Gitagana nga Tinigom, ug Budget.",
  web_screenshots_title: "Disenyo nga Klaro ug Paspas",
  web_benefits_title: "Libre. Walay Bank Password. Ikaw ang Tag-iya.",
  web_benefits_1_title: "Andam para sa Pilipinas (PHP / \u20B1)",
  web_benefits_1_body: "Nakasentro sa Philippine Peso, lokal nga e-wallet template, resibong BIR-style, ug natural nga EN/FIL/CEB.",
  web_benefits_2_title: "Libre sa Matag Device",
  web_benefits_2_body: "I-install dayon ang signed Android APK, o gamita nga libre ang Web App (PWA) sa iPhone, iPad, iMac, ug laptop.",
  web_benefits_3_title: "Offline-First ug Pribado",
  web_benefits_3_body: "Moglihok bisan offline gamit ang lokal nga SQLite sa Android, ug hugot nga gibantayan sa Supabase Row Level Security ang imong data.",
  web_faq_title: "Mga Kanunayng Pangutana",
  web_faq_q1: "Direkta ba nga mokonektar ang Tigomara sa akong GCash, Maya, o bangko?",
  web_faq_a1: "Dili. Mano-mano ang pagtala sa wallet diri ug dili mi mangayo og banking password, PIN, o OTP.",
  web_faq_q2: "Unsaon paggamit nga libre sa iPhone, iPad, ug Mac?",
  web_faq_a2: 'Ablihi sa Safari, mag-sign in, pindota ang Share, ug pilia ang "Add to Home Screen" nga walay bayad sa App Store.',
  web_faq_q3: "Tinuod nga OCR ba ang scanner sa resibo?",
  web_faq_a3: "Oo. Naggamit ang Android og on-device Google ML Kit (moglihok bisan offline). Ang Web App naggamit og Tesseract.js OCR. Ikaw gyud ang mokumpirma una i-save.",
  web_faq_q4: "Pwede ba nako usbon ang pinulongan bisan kanus-a?",
  web_faq_a4: "Oo. Balhin-balhin sa English, Filipino, ug Bisaya sa Settings bisan kanus-a nga dili mawala ang data.",
  web_download_title: "Kuhaa ang Tigomara sa Matag Device",
  web_download_android_title: "Android Application (APK)",
  web_download_android_desc: "Direktang i-install ang signed release APK sa Android phone (Android 7.0+). Naa nay offline SQLite, lokal nga pahinumdom, ug ML Kit OCR.",
  web_download_apple_title: "iPhone, iPad, iMac ug Desktop (Libre)",
  web_download_apple_desc: "Gamita dayon sa browser o ibutang sa Home Screen \u2014 walay bayad sa App Store ug permi naka-sync sa imong Android account.",
  web_privacy_title: "Palisiya sa Privacy",
  web_terms_title: "Mga Termino ug Kondisyon",
  web_contact_title: "Kontak ug Suporta",
  web_contact_body: "Naa kay pangutana bahin sa Tigomara o report sa bug? Kontaka mi sa opisyal nga support email o issue tracker.",
  web_footer_rights: '\xA9 {year} Tigomara. Gikan sa "tigom" \u2014 Kada Piso May Katuyoan.'
};

// src/i18n/index.ts
var DICTS = {
  en,
  fil,
  ceb
};
var LANGUAGE_OPTIONS = [
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "fil", nativeName: "Filipino", englishName: "Filipino (Tagalog)" },
  { code: "ceb", nativeName: "Bisaya", englishName: "Cebuano (Bisaya)" }
];
function isValidLanguageCode(val) {
  return val === "en" || val === "fil" || val === "ceb";
}
function t(lang, key, params) {
  const dict = DICTS[lang] ?? en;
  const raw = dict[key] ?? en[key] ?? "";
  if (!raw) return "";
  if (!params) return raw;
  return raw.replace(
    /\{(\w+)\}/g,
    (_match, k) => params[k] !== void 0 ? String(params[k]) : `{${k}}`
  );
}
var MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  fil: ["Enero", "Pebrero", "Marso", "Abril", "Mayo", "Hunyo", "Hulyo", "Agosto", "Setyembre", "Oktubre", "Nobyembre", "Disyembre"],
  ceb: ["Enero", "Pebrero", "Marso", "Abril", "Mayo", "Hunyo", "Hulyo", "Agosto", "Setyembre", "Oktubre", "Nobyembre", "Disyembre"]
};
var MONTHS_SHORT = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fil: ["Ene", "Peb", "Mar", "Abr", "May", "Hun", "Hul", "Ago", "Set", "Okt", "Nob", "Dis"],
  ceb: ["Ene", "Peb", "Mar", "Abr", "May", "Hun", "Hul", "Ago", "Set", "Okt", "Nob", "Dis"]
};
var WEEKDAYS_SHORT = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  fil: ["Lin", "Lun", "Mar", "Miy", "Huw", "Biy", "Sab"],
  ceb: ["Dom", "Lun", "Mar", "Miy", "Huw", "Biy", "Sab"]
};
function getMonthNames(lang) {
  return MONTHS[lang] ?? MONTHS.en;
}
function getWeekdayShortNames(lang) {
  return WEEKDAYS_SHORT[lang] ?? WEEKDAYS_SHORT.en;
}
function formatCurrencyPHP(amount, _lang = "en", options) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  if (negative) return `-\u20B1${formatted}`;
  if (options?.showSign && safe > 0) return `+\u20B1${formatted}`;
  return `\u20B1${formatted}`;
}
function formatDateLocalized(dateInput, lang = "en", style = "medium") {
  let y = 2026;
  let m = 1;
  let d = 1;
  if (typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}/.test(dateInput)) {
    const parts = dateInput.slice(0, 10).split("-").map(Number);
    y = parts[0] || 2026;
    m = parts[1] || 1;
    d = parts[2] || 1;
  } else {
    const dt = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (Number.isNaN(dt.getTime())) return String(dateInput);
    y = dt.getFullYear();
    m = dt.getMonth() + 1;
    d = dt.getDate();
  }
  const mIdx = Math.max(0, Math.min(11, m - 1));
  if (style === "monthYear") {
    return `${MONTHS[lang][mIdx]} ${y}`;
  }
  if (style === "short") {
    return `${MONTHS_SHORT[lang][mIdx]} ${d}`;
  }
  return `${MONTHS_SHORT[lang][mIdx]} ${d}, ${y}`;
}
function translateCategoryName(category, lang) {
  if (category.slug) {
    const key = `cat_${category.slug}`;
    const translated = t(lang, key);
    if (translated) return translated;
  }
  return category.name;
}
function translatePaymentType(typeKey, lang) {
  return t(lang, `pay_${typeKey}`) || typeKey;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ALLOWED_RECEIPT_MIMES,
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
  DEFAULT_TIMEZONE,
  LANGUAGE_OPTIONS,
  MAX_MONETARY_AMOUNT,
  MAX_RECEIPT_BYTES,
  PAYMENT_TYPES,
  REMINDER_LEAD_OPTIONS,
  WALLET_TEMPLATES,
  addDaysIso,
  addMonthsClampedIso,
  brandColors,
  buildReceiptFingerprint,
  ceb,
  computeBudgetStatus,
  computeFinancialForecast,
  computeGoalSavedAmount,
  computeNextRecurringDate,
  computePaymentReminderStatus,
  computePortfolioSummary,
  computeWalletBalance,
  darkTheme,
  daysInMonth,
  en,
  evaluateExpression,
  extractDateIso,
  fil,
  formatCurrencyPHP,
  formatDateLocalized,
  formatDateParts,
  fromCentavos,
  getLocalDateIso,
  getLocalYearMonth,
  getMonthNames,
  getWeekdayShortNames,
  isLeapYear,
  isValidLanguageCode,
  lightTheme,
  parseDateParts,
  parsePhilippineReceipt,
  radii,
  roundPeso,
  spacing,
  t,
  toCentavos,
  translateCategoryName,
  translatePaymentType,
  typography,
  validateAmount,
  validateBalanceAdjustment,
  validateEmail,
  validatePassword,
  validateReceiptFileBytes,
  validateReceiptReconciliation,
  validateTransferInput
});

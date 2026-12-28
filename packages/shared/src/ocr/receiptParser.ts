export interface OcrInputLine {
  text: string;
  confidence?: number; // 0..1
}

export interface ParsedReceiptItem {
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  confidence: number;
}

export type ReceiptWarningCode =
  | 'missing_total'
  | 'missing_merchant'
  | 'missing_date'
  | 'low_confidence'
  | 'sparse_text'
  | 'items_total_mismatch';

export interface ParsedReceipt {
  merchant_name: string | null;
  merchant_address: string | null;
  receipt_number: string | null;
  receipt_date: string | null; // YYYY-MM-DD
  receipt_time: string | null; // HH:MM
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

const GENERIC_HEADER_RE =
  /^(official receipt|sales invoice|vat reg|non-?vat|tin\s*:?|bir|pos\s*|permit|serial|accreditation|min\s*:?|ptu|date|time|cashier|thank you|this serves as|welcome|order\s*#|table\s*#|dine[\s-]*in|take[\s-]*out|ref\s*#|customer)/i;

const NON_ITEM_LINE_RE =
  /(sub[\s-]*total|grand[\s-]*total|total\s*(due|amount|php|sales|items|qty)?|^total\b|amount\s*due|cash\s*tender|tendered|change\b|vat\s*(able|amount|exempt|sales|12%|\(12%\))|12%\s*vat|zero[\s-]*rated|sc\/pwd|senior|pwd|discount|less\s*:?|service\s*charge|payment|gcash|maya|visa|mastercard|card\b|debit|credit|qrph|balance|receipt\s*#|invoice\s*#|or\s*#|si\s*#)/i;

const AMOUNT_TOKEN_RE = /(?:php|₱|p\s)?\s*(-?\d{1,3}(?:,\d{3})*\.\d{2}|-?\d+\.\d{2})/gi;

function parseLastAmount(line: string): number | null {
  const matches = [...line.matchAll(AMOUNT_TOKEN_RE)];
  if (!matches.length) return null;
  const raw = matches[matches.length - 1][1].replace(/,/g, '');
  const num = Number(raw);
  return Number.isFinite(num) ? Math.round(Math.abs(num) * 100) / 100 : null;
}

function normalizeDate(raw: string): string | null {
  const trimmed = raw.trim();

  // YYYY-MM-DD or YYYY/MM/DD
  let m = trimmed.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (m) {
    const [, y, mo, d] = m;
    if (+mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) {
      return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }

  // MM/DD/YYYY or MM-DD-YYYY or MM/DD/YY (standard PH receipt layout)
  m = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m) {
    const mo = Number(m[1]);
    const d = Number(m[2]);
    let y = Number(m[3]);
    if (y < 100) y += 2000;
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y >= 2000 && y <= 2100) {
      return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  // DD MMM YYYY or MMM DD, YYYY
  const months: Record<string, string> = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
  };
  m = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/);
  if (m && months[m[2].slice(0, 3).toLowerCase()]) {
    return `${m[3]}-${months[m[2].slice(0, 3).toLowerCase()]}-${m[1].padStart(2, '0')}`;
  }
  m = trimmed.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m && months[m[1].slice(0, 3).toLowerCase()]) {
    return `${m[3]}-${months[m[1].slice(0, 3).toLowerCase()]}-${m[2].padStart(2, '0')}`;
  }

  return null;
}

export function buildReceiptFingerprint(
  merchant: string | null,
  date: string | null,
  total: number | null,
  receiptNumber: string | null
): string {
  const normMerchant = (merchant ?? 'unknown').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
  const normDate = date ?? 'nodate';
  const normTotal = total !== null ? total.toFixed(2) : 'nototal';
  const normRef = (receiptNumber ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
  return `${normMerchant}|${normDate}|${normTotal}|${normRef}`;
}

/**
 * Parses raw OCR lines from Google ML Kit (Android) or Tesseract.js (Web).
 * Optimized for Philippine Peso (₱ / PHP) and standard BIR/PH receipt formats.
 * Never silently invents missing monetary totals or dates.
 */
export function parsePhilippineReceipt(lines: OcrInputLine[], fallbackRawText?: string): ParsedReceipt {
  const cleanLines = lines
    .map((l) => ({
      text: l.text.replace(/\s+/g, ' ').trim(),
      confidence: typeof l.confidence === 'number' ? Math.max(0, Math.min(1, l.confidence)) : 0.72,
    }))
    .filter((l) => l.text.length > 0);

  const rawText = fallbackRawText ?? cleanLines.map((l) => l.text).join('\n');
  const warnings: ReceiptWarningCode[] = [];

  if (cleanLines.length < 3 || rawText.length < 20) {
    warnings.push('sparse_text');
  }

  const avgConfidence = cleanLines.length
    ? Math.round((cleanLines.reduce((sum, l) => sum + l.confidence, 0) / cleanLines.length) * 1000) / 1000
    : 0;

  if (avgConfidence < 0.65) {
    warnings.push('low_confidence');
  }

  // 1. Merchant Name & Address (first meaningful non-generic header lines)
  let merchant_name: string | null = null;
  let merchantConf = 0;
  let merchantIdx = -1;
  for (let i = 0; i < Math.min(cleanLines.length, 6); i++) {
    const t = cleanLines[i].text;
    if (t.length >= 3 && !GENERIC_HEADER_RE.test(t) && /[A-Za-z]{2,}/.test(t) && !/^\d[\d\s\-]+$/.test(t)) {
      merchant_name = t.slice(0, 120);
      merchantConf = cleanLines[i].confidence;
      merchantIdx = i;
      break;
    }
  }
  if (!merchant_name) warnings.push('missing_merchant');

  let merchant_address: string | null = null;
  if (merchantIdx >= 0) {
    const addrCandidates: string[] = [];
    for (let i = merchantIdx + 1; i < Math.min(cleanLines.length, merchantIdx + 4); i++) {
      const t = cleanLines[i].text;
      if (GENERIC_HEADER_RE.test(t) || /\b(tel|phone|vat|tin|or\s*#|si\s*#)\b/i.test(t)) break;
      if (/(st\.?|street|ave\.?|avenue|blvd|road|rd\.?|brgy|barangay|city|cebu|manila|davao|quezon|makati|taguig|pasig|mall|philippines)/i.test(t) || addrCandidates.length === 1) {
        addrCandidates.push(t);
      }
    }
    if (addrCandidates.length) merchant_address = addrCandidates.join(', ').slice(0, 200);
  }

  // 2. Receipt / OR / SI Number
  let receipt_number: string | null = null;
  let receiptNumConf = 0;
  for (const line of cleanLines) {
    const m = line.text.match(/(?:OR|SI|INV|INVOICE|RECEIPT|TRANS|REF)\s*(?:NO\.?|#|NUMBER)?\s*[:#]?\s*([A-Z0-9\-]{4,24})/i);
    if (m) {
      receipt_number = m[1];
      receiptNumConf = line.confidence;
      break;
    }
  }

  // 3. Date & Time
  let receipt_date: string | null = null;
  let dateConf = 0;
  let receipt_time: string | null = null;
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
  if (!receipt_date) warnings.push('missing_date');

  // 4. Financial totals, subtotal, discount, tax, payment method
  let subtotal: number | null = null;
  let discount = 0;
  let tax = 0;
  let total_amount: number | null = null;
  let totalConf = 0;
  let payment_method: string | null = null;

  const STANDALONE_AMOUNT_RE = /^\s*(?:php|₱|p\s?)?\s*-?\d{1,3}(?:,\d{3})*\.\d{2}\s*$/i;

  for (let i = 0; i < cleanLines.length; i++) {
    const line = cleanLines[i];
    const lower = line.text.toLowerCase();
    let amt = parseLastAmount(line.text);
    let usedNextLine = false;

    if (!payment_method) {
      if (/\bgcash\b/i.test(line.text)) payment_method = 'GCash';
      else if (/\b(maya|paymaya)\b/i.test(line.text)) payment_method = 'Maya';
      else if (/\bqr\s*ph\b/i.test(line.text)) payment_method = 'QRPh';
      else if (/\b(visa)\b/i.test(line.text)) payment_method = 'Visa';
      else if (/\b(mastercard)\b/i.test(line.text)) payment_method = 'Mastercard';
      else if (/\b(gotyme|seabank|bpi|bdo|unionbank)\b/i.test(line.text)) {
        const bm = line.text.match(/\b(gotyme|seabank|bpi|bdo|unionbank)\b/i);
        payment_method = bm ? bm[1].toUpperCase() : null;
      } else if (/\bcash\b/i.test(line.text) && !/cashier/i.test(line.text)) {
        payment_method = 'Cash';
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
        const remainder = nextText.replace(AMOUNT_TOKEN_RE, '').replace(/[:\s₱\-]+/g, '');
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
      // Prefer the strongest/largest final total line
      if (total_amount === null || amt >= total_amount || /grand\s*total|amount\s*due|amount\s*payable|net\s*total/i.test(lower)) {
        total_amount = amt;
        totalConf = usedNextLine ? cleanLines[i + 1].confidence : line.confidence;
      }
    }

    if (usedNextLine) i++;
  }

  if (total_amount === null) {
    warnings.push('missing_total');
  }

  // 5. Line Items extraction
  const items: ParsedReceiptItem[] = [];
  for (let i = Math.max(0, merchantIdx + 1); i < cleanLines.length; i++) {
    const line = cleanLines[i];
    if (NON_ITEM_LINE_RE.test(line.text) || GENERIC_HEADER_RE.test(line.text)) continue;

    // Pattern A: "2 x Chickenjoy 198.00" or "2x Coffee 120.00"
    let m = line.text.match(/^(\d+(?:\.\d+)?)\s*[xX@]\s+(.+?)\s+(?:₱|PHP)?\s*(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})$/);
    if (m) {
      const qty = Number(m[1]);
      const name = m[2].trim();
      const total = Number(m[3].replace(/,/g, ''));
      if (qty > 0 && total > 0 && name.length >= 2) {
        items.push({
          name: name.slice(0, 120),
          quantity: qty,
          unit_price: Math.round((total / qty) * 100) / 100,
          line_total: total,
          confidence: line.confidence,
        });
        continue;
      }
    }

    // Pattern B: "Burger Steak Solo     95.00"
    m = line.text.match(/^([A-Za-z][A-Za-z0-9\s\-\/\.\(\)&',]{1,80}?)\s+(?:₱|PHP)?\s*(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})$/);
    if (m) {
      const name = m[1].trim();
      const total = Number(m[2].replace(/,/g, ''));
      if (total > 0 && name.length >= 2 && !/\b(change|tender|cash|tin|tel|date|time|vat|php|peso|pesos|total|subtotal|amount|due|paid|gcash|maya)\b/i.test(name)) {
        items.push({
          name: name.slice(0, 120),
          quantity: 1,
          unit_price: total,
          line_total: total,
          confidence: line.confidence,
        });
      }
    }
  }

  // Warn if items exist and don't reconcile with extracted total
  if (items.length > 0 && total_amount !== null) {
    const itemsSum = Math.round(items.reduce((s, it) => s + it.line_total, 0) * 100) / 100;
    const adj = Math.round((itemsSum - discount + tax) * 100) / 100;
    if (Math.abs(itemsSum - total_amount) > 0.05 && Math.abs(adj - total_amount) > 0.05) {
      warnings.push('items_total_mismatch');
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
      receipt_number: receiptNumConf,
    },
    warnings,
    fingerprint: buildReceiptFingerprint(merchant_name, receipt_date, total_amount, receipt_number),
    raw_text: rawText,
  };
}

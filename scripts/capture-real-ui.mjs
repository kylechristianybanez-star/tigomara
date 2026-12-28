import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Resvg } = require('../assets/branding/node_modules/@resvg/resvg-js');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const WEB_OUT = path.resolve(process.cwd(), 'apps/web/out');
const SCRATCH_DIR =
  'C:\\Users\\TUF A15\\.gemini\\antigravity\\brain\\96839d56-c2c8-4af1-84e9-c6539d49da32\\scratch';
const CAP_DIR = path.join(SCRATCH_DIR, 'ui-captures');
const SAMPLE_RECEIPT = path.join(CAP_DIR, 'sample-receipt.png');

fs.mkdirSync(CAP_DIR, { recursive: true });

const DEMO_UID = '00000000-0000-4000-8000-000000000001';
const NOW_YM = '2026-12';
const NOW_DATE = '2026-12-28';
const BASE_ISO = '2026-12-01T08:00:00+08:00';

const DEMO_USER = {
  id: DEMO_UID,
  aud: 'authenticated',
  role: 'authenticated',
  email: 'demo@tigomara.ph',
  email_confirmed_at: '2026-12-01T00:00:00Z',
  phone: '',
  confirmed_at: '2026-12-01T00:00:00Z',
  last_sign_in_at: '2026-12-28T08:00:00Z',
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: { full_name: 'Juan Dela Cruz' },
  identities: [],
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-28T08:00:00Z',
};

function makeDemoJwt() {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: DEMO_UID,
      aud: 'authenticated',
      role: 'authenticated',
      email: 'demo@tigomara.ph',
      exp: 4070908800,
      iat: 1796083200,
    })
  ).toString('base64url');
  return `${header}.${payload}.demo-local-capture-sig`;
}

const DEMO_SESSION = {
  access_token: makeDemoJwt(),
  token_type: 'bearer',
  expires_in: 360000,
  expires_at: 4070908800,
  refresh_token: 'demo-refresh-token',
  user: DEMO_USER,
};

// Realistic Philippine tutorial demo data (isolated strictly to local Edge interception)
const MOCK_TABLES = {
  user_profiles: [
    {
      id: DEMO_UID,
      user_id: DEMO_UID,
      email: 'demo@tigomara.ph',
      full_name: 'Juan Dela Cruz',
      avatar_url: null,
      created_at: BASE_ISO,
      updated_at: BASE_ISO,
    },
  ],
  user_settings: [
    {
      id: '00000000-0000-4000-8000-000000000010',
      user_id: DEMO_UID,
      language: 'en',
      theme: 'dark',
      currency: 'PHP',
      default_wallet_id: 'w-gcash',
      onboarding_completed: true,
      notifications_enabled: true,
      budget_alerts_enabled: true,
      reminder_default_offsets: [7, 3, 1, 0],
      created_at: BASE_ISO,
      updated_at: BASE_ISO,
    },
  ],
  wallets: [
    { id: 'w-gcash', user_id: DEMO_UID, name: 'GCash', template_key: 'gcash', wallet_type: 'ewallet', opening_balance: 5200, color: '#007DFE', icon: 'smartphone', is_default: true, is_archived: false, notes: 'Daily e-wallet', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'w-maya', user_id: DEMO_UID, name: 'Maya', template_key: 'maya', wallet_type: 'ewallet', opening_balance: 4800, color: '#00D68F', icon: 'smartphone', is_default: false, is_archived: false, notes: 'Online bills & QRPh', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'w-bpi', user_id: DEMO_UID, name: 'BPI Savings', template_key: 'bpi', wallet_type: 'savings', opening_balance: 25000, color: '#B91C1C', icon: 'landmark', is_default: false, is_archived: false, notes: 'Emergency reserve', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'w-cash', user_id: DEMO_UID, name: 'Cash', template_key: 'cash', wallet_type: 'cash', opening_balance: 2450, color: '#D4AF63', icon: 'banknote', is_default: false, is_archived: false, notes: 'Wallet cash', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  categories: [
    { id: 'c-food', user_id: DEMO_UID, slug: 'food', name: 'Food', kind: 'expense', icon: 'utensils', color: '#D97706', is_system: true, is_archived: false, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'c-trans', user_id: DEMO_UID, slug: 'transportation', name: 'Transportation', kind: 'expense', icon: 'car', color: '#2563EB', is_system: true, is_archived: false, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'c-bills', user_id: DEMO_UID, slug: 'bills', name: 'Bills', kind: 'expense', icon: 'receipt', color: '#DC2626', is_system: true, is_archived: false, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'c-groc', user_id: DEMO_UID, slug: 'groceries', name: 'Groceries', kind: 'expense', icon: 'shopping-cart', color: '#16A34A', is_system: true, is_archived: false, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'c-salary', user_id: DEMO_UID, slug: 'salary', name: 'Salary', kind: 'income', icon: 'briefcase', color: '#15803D', is_system: true, is_archived: false, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'c-free', user_id: DEMO_UID, slug: 'freelance', name: 'Freelance', kind: 'income', icon: 'laptop', color: '#7C3AED', is_system: true, is_archived: false, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  transactions: [
    { id: 't1', user_id: DEMO_UID, wallet_id: 'w-gcash', category_id: 'c-salary', kind: 'income', amount: 18500, description: 'December Cutoff Salary', notes: null, tags: [], occurred_at: '2026-12-15T09:00:00+08:00', receipt_id: null, receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 't2', user_id: DEMO_UID, wallet_id: 'w-maya', category_id: 'c-free', kind: 'income', amount: 4200, description: 'UI Design Freelance', notes: null, tags: [], occurred_at: '2026-12-19T14:00:00+08:00', receipt_id: null, receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 't3', user_id: DEMO_UID, wallet_id: 'w-gcash', category_id: 'c-food', kind: 'expense', amount: 246, description: 'Jollibee Foods Corp', notes: 'OR#: 00451829', tags: [], occurred_at: '2026-12-28T12:30:00+08:00', receipt_id: 'r1', receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 't4', user_id: DEMO_UID, wallet_id: 'w-gcash', category_id: 'c-groc', kind: 'expense', amount: 3450, description: 'SM Supermarket Groceries', notes: null, tags: [], occurred_at: '2026-12-22T17:15:00+08:00', receipt_id: null, receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 't5', user_id: DEMO_UID, wallet_id: 'w-maya', category_id: 'c-bills', kind: 'expense', amount: 1599, description: 'Converge Fiber Internet', notes: null, tags: [], occurred_at: '2026-12-10T10:00:00+08:00', receipt_id: null, receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 't6', user_id: DEMO_UID, wallet_id: 'w-cash', category_id: 'c-trans', kind: 'expense', amount: 650, description: 'Grab & Commute Week 4', notes: null, tags: [], occurred_at: '2026-12-26T08:45:00+08:00', receipt_id: null, receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 't7', user_id: DEMO_UID, wallet_id: 'w-gcash', category_id: 'c-food', kind: 'expense', amount: 3850, description: 'December Meals & Coffee', notes: null, tags: [], occurred_at: '2026-12-14T19:00:00+08:00', receipt_id: null, receipt_item_id: null, payment_reminder_id: null, expected_income_id: null, recurring_schedule_id: null, status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  transfers: [
    { id: 'tr1', user_id: DEMO_UID, source_wallet_id: 'w-gcash', destination_wallet_id: 'w-bpi', amount: 2500, description: 'Monthly Emergency Transfer', notes: null, occurred_at: '2026-12-16T09:00:00+08:00', status: 'confirmed', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  savings_goals: [
    { id: 'g1', user_id: DEMO_UID, name: 'Emergency Fund', description: '6 months expenses', target_amount: 40000, target_date: '2027-06-30', icon: 'shield', color: '#D4AF63', allocation_mode: 'dedicated_wallet', dedicated_wallet_id: 'w-bpi', status: 'active', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'g2', user_id: DEMO_UID, name: 'New Laptop', description: 'Work upgrade', target_amount: 35000, target_date: '2027-09-01', icon: 'laptop', color: '#0EA5E9', allocation_mode: 'wallet_allocation', dedicated_wallet_id: null, status: 'active', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  savings_contributions: [
    { id: 'sc1', user_id: DEMO_UID, goal_id: 'g2', wallet_id: 'w-maya', entry_type: 'contribution', amount: 3000, notes: 'From freelance', occurred_at: '2026-12-20T10:00:00+08:00', idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  balance_adjustments: [],
  budgets: [
    { id: 'b1', user_id: DEMO_UID, category_id: 'c-food', period: 'monthly', amount: 5000, year_month: NOW_YM, is_active: true, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'b2', user_id: DEMO_UID, category_id: 'c-groc', period: 'monthly', amount: 4000, year_month: NOW_YM, is_active: true, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'b3', user_id: DEMO_UID, category_id: 'c-bills', period: 'monthly', amount: 3500, year_month: NOW_YM, is_active: true, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  recurring_schedules: [],
  payment_reminders: [
    { id: 'pr1', user_id: DEMO_UID, name: 'Meralco Electricity', payment_type: 'electricity', amount: 2450, category_id: 'c-bills', due_date: '2026-12-30', preferred_wallet_id: 'w-maya', notes: 'Account ending 4421', recurrence: 'monthly', reminder_offsets_days: [7, 3, 1, 0], status: 'upcoming', paid_at: null, paid_amount: null, paid_wallet_id: null, recurring_schedule_id: null, idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
    { id: 'pr2', user_id: DEMO_UID, name: 'Converge Fiber', payment_type: 'internet', amount: 1599, category_id: 'c-bills', due_date: '2027-01-10', preferred_wallet_id: 'w-gcash', notes: 'Plan 1599', recurrence: 'monthly', reminder_offsets_days: [7, 3, 1, 0], status: 'upcoming', paid_at: null, paid_amount: null, paid_wallet_id: null, recurring_schedule_id: null, idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  expected_incomes: [
    { id: 'ei1', user_id: DEMO_UID, title: 'Next Cutoff Salary', amount: 18500, expected_date: '2026-12-31', category_id: 'c-salary', destination_wallet_id: 'w-gcash', notes: 'Payroll estimate', recurrence: 'monthly', status: 'scheduled', confirmed_at: null, recurring_schedule_id: null, idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  calendar_events: [],
  receipts: [
    { id: 'r1', user_id: DEMO_UID, storage_path: null, file_mime: 'image/png', file_size_bytes: 41200, merchant_name: 'JOLLIBEE FOODS CORP', merchant_address: 'Ayala Center Cebu', receipt_number: '00451829', receipt_date: NOW_DATE, receipt_time: '12:30 PM', subtotal: 246, discount: 0, tax: 26.36, total_amount: 246, payment_method: 'GCash', expense_mode: 'total', confidence_score: 0.95, fingerprint: 'jollibeefoodscorp|2026-12-28|246.00|00451829', raw_ocr_text: 'JOLLIBEE FOODS CORP\nOR#: 00451829\nTOTAL DUE 246.00', is_deleted: false, idempotency_key: null, created_at: BASE_ISO, updated_at: BASE_ISO },
  ],
  notifications: [
    { id: 'n1', user_id: DEMO_UID, kind: 'reminder', title: 'Meralco Electricity due in 2 days', body: '₱2,450.00 scheduled on Dec 30, 2026.', is_read: false, created_at: BASE_ISO },
  ],
  calculation_history: [
    { id: 'ch1', user_id: DEMO_UID, expression: '(1500−246)÷2', result: 627, created_at: BASE_ISO },
  ],
};

function generateSampleReceiptPng() {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="680">',
    '<rect width="560" height="680" fill="#FFFFFF"/>',
    '<rect x="16" y="16" width="528" height="648" rx="8" fill="#FDFDFB" stroke="#E2E8F0" stroke-width="2"/>',
    '<g font-family="Consolas, Courier New, monospace" font-size="21" fill="#0F172A">',
    '<text x="280" y="76" text-anchor="middle" font-weight="bold" font-size="28">JOLLIBEE FOODS CORP</text>',
    '<text x="280" y="108" text-anchor="middle" font-size="18" fill="#475569">Ayala Center Cebu, Cebu City</text>',
    '<text x="280" y="136" text-anchor="middle" font-size="16" fill="#64748B">VAT REG TIN 000-123-456-000</text>',
    '<line x1="48" y1="162" x2="512" y2="162" stroke="#94A3B8" stroke-dasharray="6 6"/>',
    '<text x="48" y="198">OR#: 00451829</text>',
    '<text x="48" y="232">Date: 12/28/2026  12:30 PM</text>',
    '<line x1="48" y1="256" x2="512" y2="256" stroke="#94A3B8" stroke-dasharray="6 6"/>',
    '<text x="48" y="302">2 x Chickenjoy Solo</text><text x="512" y="302" text-anchor="end">198.00</text>',
    '<text x="48" y="344">1 x Peach Mango Pie</text><text x="512" y="344" text-anchor="end">48.00</text>',
    '<line x1="48" y1="376" x2="512" y2="376" stroke="#94A3B8" stroke-dasharray="6 6"/>',
    '<text x="48" y="418">Subtotal</text><text x="512" y="418" text-anchor="end">246.00</text>',
    '<text x="48" y="456">VAT Amount (12%)</text><text x="512" y="456" text-anchor="end">26.36</text>',
    '<line x1="48" y1="486" x2="512" y2="486" stroke="#0F172A" stroke-width="2"/>',
    '<text x="48" y="532" font-weight="bold" font-size="26">TOTAL DUE</text><text x="512" y="532" text-anchor="end" font-weight="bold" font-size="26">₱246.00</text>',
    '<text x="48" y="578" fill="#334155">GCash Payment</text><text x="512" y="578" text-anchor="end" fill="#334155">246.00</text>',
    '<text x="280" y="632" text-anchor="middle" font-size="16" fill="#64748B">THANK YOU! SAMPLE TUTORIAL RECEIPT</text>',
    '</g></svg>',
  ].join('');
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 560 } }).render().asPng();
  fs.writeFileSync(SAMPLE_RECEIPT, png);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(WEB_OUT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
        filePath = `${filePath}.html`;
      } else if (!fs.existsSync(filePath)) {
        filePath = path.join(WEB_OUT, '404.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function launchEdge(userDataDir) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      EDGE_PATH,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Edge DevTools startup timeout: ${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve({ proc, wsUrl: m[1] });
      }
    });
    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

class CdpClient {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    this.handlers = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method && this.handlers.has(msg.method)) {
        for (const fn of this.handlers.get(msg.method)) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  generateSampleReceiptPng();
  const { server, origin } = await startStaticServer();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tigomara-cdp-'));
  const { proc, wsUrl } = await launchEdge(tempDir);

  try {
    const port = new URL(wsUrl).port;
    const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });

    const cdp = new CdpClient(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('DOM.enable');
    await cdp.send('Fetch.enable', {
      patterns: [{ urlPattern: 'https://xtwfwwuvfdubinubblad.supabase.co/*', requestStage: 'Request' }],
    });

    cdp.on('Fetch.requestPaused', async ({ requestId, request }) => {
      try {
        const reqHeaders =
          request.headers?.['access-control-request-headers'] ||
          request.headers?.['Access-Control-Request-Headers'] ||
          'authorization, apikey, content-type, accept, accept-profile, content-profile, prefer, x-client-info, x-supabase-api-version, range';
        const corsHeaders = [
          { name: 'Access-Control-Allow-Origin', value: origin },
          { name: 'Access-Control-Allow-Credentials', value: 'true' },
          { name: 'Access-Control-Allow-Headers', value: reqHeaders },
          { name: 'Access-Control-Allow-Methods', value: 'GET, POST, PATCH, PUT, DELETE, OPTIONS' },
          { name: 'Access-Control-Expose-Headers', value: 'content-range, x-total-count' },
          { name: 'Content-Type', value: 'application/json; charset=utf-8' },
        ];
        if (request.method === 'OPTIONS') {
          await cdp.send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: corsHeaders, body: '' });
          return;
        }
        const u = new URL(request.url);
        let payload = [];
        if (u.pathname.startsWith('/auth/v1/user')) {
          payload = DEMO_USER;
        } else if (u.pathname.startsWith('/auth/v1/token')) {
          payload = DEMO_SESSION;
        } else if (u.pathname.startsWith('/rest/v1/')) {
          const table = u.pathname.replace('/rest/v1/', '').split('/')[0];
          const rows = MOCK_TABLES[table] ?? [];
          const accept = (request.headers?.Accept || request.headers?.accept || '').toLowerCase();
          if (accept.includes('application/vnd.pgrst.object+json')) {
            payload = rows[0] ?? null;
          } else {
            payload = rows;
          }
          if (process.env.DEBUG_CDP) {
            console.log(`  [MOCK ${table}] -> ${Array.isArray(payload) ? payload.length + ' rows' : 'object'}`);
          }
        }
        await cdp.send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: corsHeaders,
          body: Buffer.from(JSON.stringify(payload)).toString('base64'),
        });
      } catch {
        await cdp.send('Fetch.continueRequest', { requestId }).catch(() => undefined);
      }
    });

    // Inject demo Supabase SSR auth cookie for local capture origin ONLY
    const cookieVal = `base64-${Buffer.from(JSON.stringify(DEMO_SESSION)).toString('base64url')}`;
    await cdp.send('Network.setCookie', {
      name: 'sb-xtwfwwuvfdubinubblad-auth-token',
      value: cookieVal,
      url: `${origin}/`,
      path: '/',
      sameSite: 'Lax',
    });

    async function setViewport(width, height, mobile = false, deviceScaleFactor = 1) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor,
        mobile,
      });
    }

    async function goto(route, waitMs = 1800) {
      await cdp.send('Page.navigate', { url: `${origin}${route}` });
      await sleep(waitMs);
      // Force reveal animations visible in case scroll observers haven't fired
      await cdp.send('Runtime.evaluate', {
        expression: `
          document.querySelectorAll('.tg-reveal').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
          });
          document.documentElement.style.scrollBehavior = 'auto';
        `,
      });
      await sleep(300);
    }

    async function shot(filename) {
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(CAP_DIR, filename);
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
      const loc = await cdp.send('Runtime.evaluate', { expression: 'window.location.pathname' });
      console.log(`  Captured ${filename} (${kb} KB) @ ${loc.result?.value}`);
    }

    // --- DESKTOP (1440x900) ---
    await setViewport(1440, 900, false, 1);

    await goto('/', 1600);
    await shot('desktop-landing.png');

    await cdp.send('Runtime.evaluate', {
      expression: `document.getElementById('download')?.scrollIntoView({ behavior: 'instant', block: 'center' });`,
    });
    await sleep(600);
    await shot('desktop-download.png');

    await goto('/app/', 2200);
    await shot('desktop-dashboard.png');

    await goto('/app/wallets/', 1800);
    await shot('desktop-wallets.png');

    await goto('/app/scanner/', 1800);
    // Attach generated sample PH receipt to gallery file input
    const doc = await cdp.send('DOM.getDocument');
    const q = await cdp.send('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector: 'input[type="file"]' });
    const galleryInputNodeId = q.nodeIds?.[1] || q.nodeIds?.[0];
    if (galleryInputNodeId) {
      await cdp.send('DOM.setFileInputFiles', { nodeId: galleryInputNodeId, files: [SAMPLE_RECEIPT] });
      // Wait up to 22s for real Tesseract OCR preview + extracted total to appear
      for (let i = 0; i < 22; i++) {
        await sleep(1000);
        const check = await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            const img = document.querySelector('img[alt="Receipt preview"]');
            const totalInput = document.querySelector('input[type="number"][step="0.01"]');
            return JSON.stringify({ hasImg: Boolean(img), total: totalInput ? totalInput.value : '' });
          })()`,
        });
        const st = JSON.parse(check.result?.value || '{}');
        if (st.hasImg && st.total && Number(st.total) > 0) break;
      }
      // If OCR CDN wasn't reachable in time, ensure clean demo review fields appear in the REAL scanner UI
      await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          function setReactVal(el, val) {
            if (!el) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
            setter.call(el, val);
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
          const inputs = Array.from(document.querySelectorAll('form input'));
          const numInputs = inputs.filter(i => i.type === 'number');
          if (numInputs[0] && !numInputs[0].value) {
            setReactVal(inputs[0], 'JOLLIBEE FOODS CORP');
            setReactVal(inputs[1], '00451829');
            setReactVal(inputs[3], 'GCash');
            setReactVal(numInputs[0], '246.00');
            if (numInputs[1]) setReactVal(numInputs[1], '26.36');
          }
        })()`,
      });
      await sleep(500);
    }
    await shot('desktop-scanner.png');

    await goto('/app/calendar/', 1800);
    await shot('desktop-calendar.png');

    // --- PHONE (390x844 @ 2x) ---
    await setViewport(390, 844, true, 2);

    await goto('/app/', 2000);
    await shot('phone-dashboard-en.png');

    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'FIL')?.click();`,
    });
    await sleep(600);
    await shot('phone-dashboard-fil.png');

    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'CEB')?.click();`,
    });
    await sleep(600);
    await shot('phone-dashboard-ceb.png');

    await cdp.send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'EN')?.click();`,
    });
    await sleep(400);

    await goto('/app/wallets/', 1800);
    await shot('phone-wallets.png');

    await goto('/app/calculator/', 1800);
    await cdp.send('Runtime.evaluate', {
      expression: `(async () => {
        const seq = ['(', '1', '5', '0', '0', '−', '2', '4', '6', ')', '÷', '2', '='];
        const buttons = Array.from(document.querySelectorAll('button'));
        for (const k of seq) {
          const btn = buttons.find(b => b.textContent.trim() === k);
          if (btn) btn.click();
          await new Promise(r => setTimeout(r, 40));
        }
      })()`,
    });
    await sleep(1000);
    await shot('phone-calculator.png');

    await goto('/app/budgets/', 1800);
    await shot('phone-budgets.png');

    await goto('/', 1500);
    await cdp.send('Runtime.evaluate', {
      expression: `document.getElementById('download')?.scrollIntoView({ behavior: 'instant', block: 'start' });`,
    });
    await sleep(600);
    await shot('phone-download.png');

    ws.close();
    console.log('ALL_CAPTURES_DONE');
  } finally {
    try { proc.kill(); } catch {}
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

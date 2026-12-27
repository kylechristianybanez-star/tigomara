import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Resvg } = require('../assets/branding/node_modules/@resvg/resvg-js');

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const DURATION_SEC = 30;
const TOTAL_FRAMES = FPS * DURATION_SEC;
const SCENE_SEC = 5;

const FFMPEG =
  'C:\\Users\\TUF A15\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe';

const OUT_DIR = path.resolve(process.cwd(), 'apps/web/public/media');
const OUT_MP4 = path.join(OUT_DIR, 'tigomara-tutorial.mp4');
const OUT_POSTER = path.join(OUT_DIR, 'tigomara-poster.png');
const TMP_WAV = path.join(OUT_DIR, '_tigomara_audio_tmp.wav');

fs.mkdirSync(OUT_DIR, { recursive: true });

function easeOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function sceneOpacity(localSec) {
  const fadeIn = easeOutCubic(localSec / 0.45);
  const fadeOut = localSec > SCENE_SEC - 0.35 ? easeOutCubic((SCENE_SEC - localSec) / 0.35) : 1;
  return fadeIn * fadeOut;
}

function emblemGroup(cx, cy, size, opacity = 1) {
  const scale = size / 1024;
  const tx = cx - size / 2;
  const ty = cy - size / 2;
  return `
  <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${scale.toFixed(4)})" opacity="${opacity.toFixed(3)}">
    <rect x="64" y="64" width="896" height="896" rx="236" fill="url(#tg-obsidian)"/>
    <rect x="96" y="96" width="832" height="832" rx="206" fill="none" stroke="url(#tg-gold-primary)" stroke-width="22" opacity="0.9"/>
    <path d="M 744 352 A 280 280 0 1 1 512 232" fill="none" stroke="#8C6A3E" stroke-width="20" stroke-linecap="round" opacity="0.55"/>
    <path d="M 272 342 C 352 288 672 288 752 342 L 718 418 C 646 374 378 374 306 418 Z" fill="url(#tg-gold-highlight)"/>
    <path d="M 456 382 L 568 382 L 556 760 C 556 782 538 798 512 798 C 486 798 468 782 468 760 Z" fill="url(#tg-gold-primary)"/>
    <path d="M 336 530 C 336 626 392 698 432 722" fill="none" stroke="url(#tg-gold-highlight)" stroke-width="34" stroke-linecap="round"/>
    <path d="M 688 530 C 688 626 632 698 592 722" fill="none" stroke="url(#tg-gold-highlight)" stroke-width="34" stroke-linecap="round"/>
    <circle cx="716" cy="252" r="34" fill="#E6C983"/>
  </g>`;
}

function commonDefs() {
  return `
  <defs>
    <linearGradient id="bg-grad" x1="0" y1="0" x2="1920" y2="1080" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#16181F"/>
      <stop offset="55%" stop-color="#111215"/>
      <stop offset="100%" stop-color="#0B0C0F"/>
    </linearGradient>
    <linearGradient id="tg-gold-primary" x1="160" y1="120" x2="864" y2="904" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#E6C983"/>
      <stop offset="52%" stop-color="#D4AF63"/>
      <stop offset="100%" stop-color="#8C6A3E"/>
    </linearGradient>
    <linearGradient id="tg-gold-highlight" x1="256" y1="220" x2="768" y2="620" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F0DCA6"/>
      <stop offset="100%" stop-color="#D4AF63"/>
    </linearGradient>
    <linearGradient id="tg-obsidian" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E2128"/>
      <stop offset="100%" stop-color="#111215"/>
    </linearGradient>
    <linearGradient id="gold-bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#D4AF63"/>
      <stop offset="100%" stop-color="#F0DCA6"/>
    </linearGradient>
    <linearGradient id="scan-beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E6C983" stop-opacity="0"/>
      <stop offset="65%" stop-color="#E6C983" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#F0DCA6" stop-opacity="0.95"/>
    </linearGradient>
    <radialGradient id="orb-gold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#D4AF63" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#D4AF63" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb-slate" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3B4256" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#3B4256" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

function chromeHeader(globalSec, sceneIdx) {
  const labels = [
    'INTRO',
    'STEP 1 · LANGUAGES',
    'STEP 2 · WALLETS',
    'STEP 3 · OCR &amp; CALC',
    'STEP 4 · BUDGETS &amp; BILLS',
    'GET STARTED FREE',
  ];
  const progress = clamp01(globalSec / DURATION_SEC);
  return `
  <!-- Subtle Top Progress Bar -->
  <rect x="0" y="0" width="1920" height="8" fill="#1C1F27"/>
  <rect x="0" y="0" width="${(1920 * progress).toFixed(1)}" height="8" fill="url(#gold-bar)"/>

  <!-- Persistent Corner Brand & Chapter Pill -->
  ${emblemGroup(118, 86, 56, 0.95)}
  <text x="162" y="95" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="5" fill="#FAF8F4">TIGOMARA</text>

  <rect x="1480" y="58" width="350" height="54" rx="27" fill="#181A1F" stroke="#2D313B" stroke-width="2"/>
  <circle cx="1514" cy="85" r="7" fill="#E6C983"/>
  <text x="1534" y="93" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2" fill="#E6C983">${labels[sceneIdx]}</text>

  <!-- Bottom Timeline Dots -->
  ${[0, 1, 2, 3, 4, 5]
    .map((i) => {
      const active = i === sceneIdx;
      const x = 835 + i * 50;
      const w = active ? 32 : 12;
      const fill = active ? '#E6C983' : i < sceneIdx ? '#8C6A3E' : '#2D313B';
      return `<rect x="${x}" y="1016" width="${w}" height="10" rx="5" fill="${fill}"/>`;
    })
    .join('\n  ')}
  <text x="1828" y="1030" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#6B707C">₱0 Free · Philippines (PHP)</text>`;
}

function scene1(localSec) {
  const op = sceneOpacity(localSec);
  const p1 = easeOutCubic(localSec / 0.7);
  const p2 = easeOutCubic((localSec - 0.25) / 0.7);
  const p3 = easeOutCubic((localSec - 0.5) / 0.7);
  const yLogo = 340 + (1 - p1) * 40;
  const yTitle = 555 + (1 - p2) * 35;
  const ySub = 628 + (1 - p3) * 30;
  return `
  <g opacity="${op.toFixed(3)}">
    ${emblemGroup(960, yLogo, 220, p1)}
    <text x="960" y="${yTitle.toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="92" font-weight="800" letter-spacing="2" fill="#FAF8F4" opacity="${p2.toFixed(3)}">Every Peso Has a Purpose.</text>
    <text x="960" y="${ySub.toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="500" fill="#B9BEC9" opacity="${p3.toFixed(3)}">Your Money. Your Goals. Your Future.</text>

    <g opacity="${p3.toFixed(3)}" transform="translate(0, ${((1 - p3) * 20).toFixed(1)})">
      <rect x="430" y="705" width="330" height="62" rx="31" fill="#181A1F" stroke="#8C6A3E" stroke-width="2"/>
      <text x="595" y="744" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#E6C983">₱0 Free Forever</text>

      <rect x="795" y="705" width="330" height="62" rx="31" fill="#181A1F" stroke="#2D313B" stroke-width="2"/>
      <text x="960" y="744" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#FAF8F4">Android APK (Offline OCR)</text>

      <rect x="1160" y="705" width="330" height="62" rx="31" fill="#181A1F" stroke="#2D313B" stroke-width="2"/>
      <text x="1325" y="744" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#FAF8F4">iPhone, iPad &amp; Mac Web</text>
    </g>

    <text x="960" y="845" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" letter-spacing="4" fill="#8C6A3E" opacity="${p3.toFixed(3)}">30-SECOND PRODUCT WALKTHROUGH</text>
  </g>`;
}

function scene2(localSec) {
  const op = sceneOpacity(localSec);
  const activeIdx = Math.min(2, Math.floor(localSec / 1.45));
  const cards = [
    {
      code: 'EN',
      name: 'English',
      tagline: 'Every Peso Has a Purpose.',
      sub: 'Wallets · Receipts · Savings · Calendar',
      pill: 'Selected',
    },
    {
      code: 'FIL',
      name: 'Filipino',
      tagline: 'Bawat Piso ay May Layunin.',
      sub: 'Mga Wallet · Resibo · Ipon · Kalendaryo',
      pill: 'Tagalog',
    },
    {
      code: 'CEB',
      name: 'Bisaya',
      tagline: 'Kada Piso May Katuyoan.',
      sub: 'Mga Wallet · Resibo · Tinigom · Kalendaryo',
      pill: 'Cebuano',
    },
  ];
  const headerP = easeOutCubic(localSec / 0.5);
  return `
  <g opacity="${op.toFixed(3)}">
    <text x="960" y="${(215 + (1 - headerP) * 20).toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="800" fill="#FAF8F4">Step 1 — Pick Your Language</text>
    <text x="960" y="275" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#A4A9B6">Switch anytime without losing data or creating a new account.</text>

    ${cards
      .map((c, idx) => {
        const delay = 0.12 * idx;
        const cp = easeOutCubic((localSec - delay) / 0.55);
        const x = 160 + idx * 555;
        const isActive = idx === activeIdx;
        const y = (isActive ? 345 : 370) + (1 - cp) * 35;
        const stroke = isActive ? '#E6C983' : '#2D313B';
        const sw = isActive ? 4 : 2;
        const bg = isActive ? '#1D2028' : '#16181E';
        return `
    <g opacity="${cp.toFixed(3)}" transform="translate(${x}, ${y.toFixed(1)})">
      <rect width="490" height="430" rx="34" fill="${bg}" stroke="${stroke}" stroke-width="${sw}"/>
      ${isActive ? `<rect x="24" y="24" width="442" height="10" rx="5" fill="url(#gold-bar)"/>` : ''}
      <rect x="44" y="64" width="96" height="52" rx="16" fill="${isActive ? '#D4AF63' : '#232630'}"/>
      <text x="92" y="99" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="${isActive ? '#111215' : '#E6C983'}">${c.code}</text>

      <rect x="330" y="68" width="116" height="42" rx="21" fill="${isActive ? '#15803D' : '#232630'}"/>
      <text x="388" y="96" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="${isActive ? '#FFFFFF' : '#A4A9B6'}">${isActive ? 'ACTIVE' : c.pill}</text>

      <text x="44" y="190" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="#FAF8F4">${c.name}</text>
      <text x="44" y="255" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600" fill="#E6C983">${c.tagline}</text>
      <line x1="44" y1="295" x2="446" y2="295" stroke="#2D313B" stroke-width="2"/>
      <text x="44" y="345" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#A4A9B6">${c.sub}</text>
      <text x="44" y="390" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#6B707C">Persists offline &amp; across devices</text>
    </g>`;
      })
      .join('\n')}

    <text x="960" y="885" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" fill="#B9BEC9">100% translated menus, forms, receipts, errors &amp; reminders</text>
  </g>`;
}

function scene3(localSec) {
  const op = sceneOpacity(localSec);
  const wallets = [
    ['GCash', '#007DFE'],
    ['Maya', '#00D68F'],
    ['GoTyme', '#00B8D9'],
    ['SeaBank', '#F97316'],
    ['BPI', '#B91C1C'],
    ['BDO', '#1D4ED8'],
    ['UnionBank', '#EA580C'],
    ['Coins.ph', '#EAB308'],
    ['Cash', '#D4AF63'],
    ['Custom', '#8B5CF6'],
  ];
  return `
  <g opacity="${op.toFixed(3)}">
    <text x="960" y="200" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="66" font-weight="800" fill="#FAF8F4">Step 2 — Track Every PH Wallet</text>
    <text x="960" y="260" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#A4A9B6">Transfers move money safely — never counted as income or expense.</text>

    <!-- Wallet Chip Grid (2 rows x 5) -->
    ${wallets
      .map(([name, color], i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const wp = easeOutCubic((localSec - i * 0.08) / 0.45);
        const x = 160 + col * 324;
        const y = 325 + row * 124 + (1 - wp) * 28;
        return `
    <g opacity="${wp.toFixed(3)}" transform="translate(${x}, ${y.toFixed(1)})">
      <rect width="296" height="96" rx="22" fill="#181A1F" stroke="#2D313B" stroke-width="2"/>
      <rect x="20" y="28" width="14" height="40" rx="7" fill="${color}"/>
      <text x="52" y="58" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="#FAF8F4">${name}</text>
    </g>`;
      })
      .join('\n')}

    <!-- Formula Card -->
    <g opacity="${easeOutCubic((localSec - 0.5) / 0.6).toFixed(3)}">
      <rect x="160" y="615" width="1600" height="190" rx="30" fill="#181A1F" stroke="#8C6A3E" stroke-width="2.5"/>
      <text x="960" y="682" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="3" fill="#E6C983">ZERO DOUBLE-COUNTING LEDGER FORMULA</text>
      <text x="960" y="750" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="800" fill="#FAF8F4">Total Balance  =  Available Balance  +  Reserved Savings</text>
    </g>

    <!-- Trust Banner -->
    <g opacity="${easeOutCubic((localSec - 0.8) / 0.6).toFixed(3)}">
      <rect x="460" y="845" width="1000" height="72" rx="36" fill="#15803D" fill-opacity="0.16" stroke="#4ADE80" stroke-opacity="0.5" stroke-width="2"/>
      <text x="960" y="891" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" fill="#4ADE80">✓ Manual Records Only — Zero Bank Passwords, PINs, or OTPs</text>
    </g>
  </g>`;
}

function scene4(localSec) {
  const op = sceneOpacity(localSec);
  const scanT = (localSec % 2.4) / 2.4;
  const beamY = 345 + easeInOutQuad(scanT) * 490;
  const rightP = easeOutCubic((localSec - 0.35) / 0.6);
  const items = [
    ['Rice 1kg', '₱62.00'],
    ['Fresh Eggs (1 doz)', '₱108.00'],
    ['Cooking Oil', '₱76.00'],
  ];
  return `
  <g opacity="${op.toFixed(3)}">
    <text x="960" y="200" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="66" font-weight="800" fill="#FAF8F4">Step 3 — Scan Receipts &amp; Calculate</text>
    <text x="960" y="260" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#A4A9B6">Real on-device ML Kit OCR (Android) &amp; Tesseract.js (Web) — you review before saving.</text>

    <!-- Left: Sample PH Receipt with Animated Scan Beam -->
    <g transform="translate(220, 315)">
      <rect width="580" height="585" rx="28" fill="#181A1F" stroke="#2D313B" stroke-width="2.5"/>
      <rect x="75" y="40" width="430" height="505" rx="16" fill="#FAF8F4"/>
      <text x="290" y="96" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#111215">SAMPLE PH MARKET</text>
      <text x="290" y="128" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="#525866">Receipt #001042 · PHP (₱)</text>
      <line x1="110" y1="154" x2="470" y2="154" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="6 6"/>

      ${items
        .map(
          ([n, p], idx) => `
      <text x="115" y="${215 + idx * 58}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#1E293B">${n}</text>
      <text x="465" y="${215 + idx * 58}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#111215">${p}</text>`
        )
        .join('')}

      <line x1="110" y1="398" x2="470" y2="398" stroke="#1E293B" stroke-width="2.5"/>
      <text x="115" y="452" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800" fill="#111215">TOTAL</text>
      <text x="465" y="452" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="800" fill="#111215">₱246.00</text>
      <text x="290" y="505" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="#64748B">Sample illustration · Review before save</text>

      <!-- Gold Laser Scan Beam -->
      <rect x="60" y="${(beamY - 315 - 52).toFixed(1)}" width="460" height="52" fill="url(#scan-beam)"/>
      <line x1="56" y1="${(beamY - 315).toFixed(1)}" x2="524" y2="${(beamY - 315).toFixed(1)}" stroke="#F0DCA6" stroke-width="4"/>
    </g>

    <!-- Right: Extracted Fields & Calculator Handoff -->
    <g opacity="${rightP.toFixed(3)}" transform="translate(880, ${(315 + (1 - rightP) * 28).toFixed(1)})">
      <rect width="820" height="315" rx="28" fill="#181A1F" stroke="#8C6A3E" stroke-width="2.5"/>
      <text x="44" y="58" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="2.5" fill="#E6C983">EXTRACTED OCR FIELDS (EDITABLE)</text>

      <rect x="44" y="88" width="356" height="84" rx="18" fill="#111215" stroke="#2D313B" stroke-width="2"/>
      <text x="68" y="120" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="#8F96A6">Merchant</text>
      <text x="68" y="154" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#FAF8F4">Sample PH Market</text>

      <rect x="420" y="88" width="356" height="84" rx="18" fill="#111215" stroke="#2D313B" stroke-width="2"/>
      <text x="444" y="120" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="#8F96A6">Total Amount</text>
      <text x="444" y="154" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="#E6C983">₱246.00</text>

      <rect x="44" y="198" width="732" height="74" rx="37" fill="url(#gold-bar)"/>
      <text x="410" y="244" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#111215">Review &amp; Confirm as Expense (No Auto-Save)</text>

      <!-- Safe Calculator Card -->
      <rect y="348" width="820" height="237" rx="28" fill="#181A1F" stroke="#2D313B" stroke-width="2"/>
      <text x="44" y="405" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="2.5" fill="#60A5FA">SAFE FINANCIAL CALCULATOR (NO eval())</text>
      <text x="44" y="460" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800" fill="#FAF8F4">(1500 − 246) ÷ 2  =  ₱627.00</text>

      <rect x="44" y="492" width="170" height="58" rx="29" fill="#111215" stroke="#F87171" stroke-width="2"/>
      <text x="129" y="528" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#F87171">→ Expense</text>

      <rect x="230" y="492" width="170" height="58" rx="29" fill="#111215" stroke="#4ADE80" stroke-width="2"/>
      <text x="315" y="528" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#4ADE80">→ Income</text>

      <rect x="416" y="492" width="175" height="58" rx="29" fill="#111215" stroke="#E6C983" stroke-width="2"/>
      <text x="503" y="528" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#E6C983">→ Savings</text>

      <rect x="607" y="492" width="170" height="58" rx="29" fill="#111215" stroke="#60A5FA" stroke-width="2"/>
      <text x="692" y="528" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#60A5FA">→ Transfer</text>
    </g>
  </g>`;
}

function scene5(localSec) {
  const op = sceneOpacity(localSec);
  const bP = easeOutCubic((localSec - 0.2) / 1.4);
  const budgetPct = 0.72 * bP;
  const savingsPct = 0.64 * bP;
  return `
  <g opacity="${op.toFixed(3)}">
    <text x="960" y="200" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="66" font-weight="800" fill="#FAF8F4">Step 4 — Budgets, Goals &amp; Bills</text>
    <text x="960" y="260" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#A4A9B6">Stay ahead of every due date — unpaid reminders never deduct your balance.</text>

    <!-- Card 1: Budgets -->
    <g transform="translate(150, 330)">
      <rect width="510" height="495" rx="30" fill="#181A1F" stroke="#2D313B" stroke-width="2.5"/>
      <text x="42" y="68" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="2" fill="#E6C983">MONTHLY BUDGETS</text>
      <text x="42" y="128" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800" fill="#FAF8F4">Smart Alerts</text>
      <text x="42" y="172" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#A4A9B6">Sample Food Budget</text>

      <rect x="42" y="216" width="426" height="32" rx="16" fill="#111215"/>
      <rect x="42" y="216" width="${(426 * budgetPct).toFixed(1)}" height="32" rx="16" fill="url(#gold-bar)"/>
      <text x="42" y="286" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#E6C983">${Math.round(budgetPct * 100)}% used</text>

      <rect x="42" y="330" width="132" height="50" rx="25" fill="#EAB308" fill-opacity="0.18" stroke="#EAB308" stroke-width="2"/>
      <text x="108" y="363" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#FDE047">80% Warn</text>

      <rect x="190" y="330" width="138" height="50" rx="25" fill="#F97316" fill-opacity="0.18" stroke="#F97316" stroke-width="2"/>
      <text x="259" y="363" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#FDBA74">100% Alert</text>

      <rect x="344" y="330" width="124" height="50" rx="25" fill="#EF4444" fill-opacity="0.18" stroke="#EF4444" stroke-width="2"/>
      <text x="406" y="363" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#FCA5A5">Over</text>

      <text x="42" y="445" font-family="Segoe UI, Arial, sans-serif" font-size="19" fill="#8F96A6">Transfers &amp; savings are excluded.</text>
    </g>

    <!-- Card 2: Savings Goals -->
    <g transform="translate(705, 330)">
      <rect width="510" height="495" rx="30" fill="#181A1F" stroke="#8C6A3E" stroke-width="2.5"/>
      <text x="42" y="68" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="2" fill="#4ADE80">SAVINGS GOALS</text>
      <text x="42" y="128" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800" fill="#FAF8F4">Emergency Fund</text>
      <text x="42" y="172" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#A4A9B6">Unlimited goals &amp; contributions</text>

      <rect x="42" y="216" width="426" height="32" rx="16" fill="#111215"/>
      <rect x="42" y="216" width="${(426 * savingsPct).toFixed(1)}" height="32" rx="16" fill="#4ADE80"/>
      <text x="42" y="286" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#4ADE80">${Math.round(savingsPct * 100)}% funded (illustrative)</text>

      <rect x="42" y="330" width="426" height="62" rx="18" fill="#111215" stroke="#2D313B" stroke-width="2"/>
      <text x="255" y="369" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="600" fill="#FAF8F4">Tuition · Travel · Laptop · Phone</text>

      <text x="42" y="445" font-family="Segoe UI, Arial, sans-serif" font-size="19" fill="#8F96A6">Allocations reserve existing money.</text>
    </g>

    <!-- Card 3: Calendar & Reminders -->
    <g transform="translate(1260, 330)">
      <rect width="510" height="495" rx="30" fill="#181A1F" stroke="#2D313B" stroke-width="2.5"/>
      <text x="42" y="68" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="2" fill="#60A5FA">CALENDAR &amp; REMINDERS</text>
      <text x="42" y="128" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800" fill="#FAF8F4">Never Miss a Bill</text>

      ${[
        ['7 days before', 'Electricity, Water, Rent'],
        ['3 days before', 'Internet, Credit Cards'],
        ['1 day before', 'Tuition &amp; Installments'],
        ['On due date', 'Mark Paid → 1 Expense'],
      ]
        .map(
          ([t, desc], i) => `
      <rect x="42" y="${168 + i * 64}" width="426" height="52" rx="14" fill="#111215" stroke="#2D313B" stroke-width="1.5"/>
      <text x="64" y="${201 + i * 64}" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#E6C983">${t}</text>
      <text x="448" y="${201 + i * 64}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="17" fill="#B9BEC9">${desc}</text>`
        )
        .join('')}

      <text x="42" y="458" font-family="Segoe UI, Arial, sans-serif" font-size="19" fill="#8F96A6">Includes 30-day estimate forecast.</text>
    </g>
  </g>`;
}

function scene6(localSec) {
  const op = sceneOpacity(localSec);
  const lp = easeOutCubic((localSec - 0.1) / 0.6);
  const rp = easeOutCubic((localSec - 0.25) / 0.6);
  return `
  <g opacity="${op.toFixed(3)}">
    <text x="960" y="198" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="800" fill="#FAF8F4">Install Free on Any Device</text>
    <text x="960" y="256" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#A4A9B6">No Play Store · No App Store · Same Private Synced Account</text>

    <!-- Android APK Card -->
    <g opacity="${lp.toFixed(3)}" transform="translate(170, ${(320 + (1 - lp) * 30).toFixed(1)})">
      <rect width="750" height="460" rx="34" fill="#1A1D24" stroke="#E6C983" stroke-width="3"/>
      <rect x="48" y="48" width="210" height="48" rx="24" fill="#D4AF63"/>
      <text x="153" y="80" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#111215">ANDROID APK</text>

      <text x="48" y="158" font-family="Segoe UI, Arial, sans-serif" font-size="42" font-weight="800" fill="#FAF8F4">Direct Download</text>
      <text x="48" y="218" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#B9BEC9">1. Tap "Download Tigomara APK"</text>
      <text x="48" y="266" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#B9BEC9">2. Open file &amp; allow install</text>
      <text x="48" y="314" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#B9BEC9">3. Offline SQLite &amp; ML Kit OCR</text>

      <rect x="48" y="362" width="440" height="62" rx="31" fill="url(#gold-bar)"/>
      <text x="268" y="401" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#111215">Download Tigomara.apk (Free)</text>
    </g>

    <!-- Apple & Desktop Web App Card -->
    <g opacity="${rp.toFixed(3)}" transform="translate(1000, ${(320 + (1 - rp) * 30).toFixed(1)})">
      <rect width="750" height="460" rx="34" fill="#181A1F" stroke="#2D313B" stroke-width="3"/>
      <rect x="48" y="48" width="290" height="48" rx="24" fill="#232630"/>
      <text x="193" y="80" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#E6C983">APPLE &amp; DESKTOP WEB</text>

      <text x="48" y="158" font-family="Segoe UI, Arial, sans-serif" font-size="42" font-weight="800" fill="#FAF8F4">iPhone · iPad · iMac · PC</text>
      <text x="48" y="218" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#B9BEC9">1. Open Tigomara in Safari or Chrome</text>
      <text x="48" y="266" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#B9BEC9">2. Tap Share → Add to Home Screen</text>
      <text x="48" y="314" font-family="Segoe UI, Arial, sans-serif" font-size="25" fill="#B9BEC9">3. Sign in — zero App Store fee</text>

      <rect x="48" y="362" width="440" height="62" rx="31" fill="#111215" stroke="#E6C983" stroke-width="2.5"/>
      <text x="268" y="401" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#E6C983">Open Web App Free →</text>
    </g>

    <!-- Bottom Brand Closing Strip -->
    ${emblemGroup(645, 888, 72, 1)}
    <text x="705" y="886" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800" letter-spacing="4" fill="#FAF8F4">TIGOMARA</text>
    <text x="705" y="922" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#E6C983">Every Peso Has a Purpose. · Private RLS · ₱0 Cost</text>
  </g>`;
}

function buildFrameSvg(frameIdx) {
  const globalSec = frameIdx / FPS;
  const sceneIdx = Math.min(5, Math.floor(globalSec / SCENE_SEC));
  const localSec = globalSec - sceneIdx * SCENE_SEC;

  const orb1X = 320 + Math.sin(globalSec * 0.45) * 90;
  const orb1Y = 250 + Math.cos(globalSec * 0.35) * 60;
  const orb2X = 1600 + Math.cos(globalSec * 0.4) * 85;
  const orb2Y = 820 + Math.sin(globalSec * 0.3) * 55;

  let body = '';
  switch (sceneIdx) {
    case 0:
      body = scene1(localSec);
      break;
    case 1:
      body = scene2(localSec);
      break;
    case 2:
      body = scene3(localSec);
      break;
    case 3:
      body = scene4(localSec);
      break;
    case 4:
      body = scene5(localSec);
      break;
    default:
      body = scene6(localSec);
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  ${commonDefs()}
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg-grad)"/>
  <circle cx="${orb1X.toFixed(1)}" cy="${orb1Y.toFixed(1)}" r="460" fill="url(#orb-gold)"/>
  <circle cx="${orb2X.toFixed(1)}" cy="${orb2Y.toFixed(1)}" r="520" fill="url(#orb-slate)"/>
  ${chromeHeader(globalSec, sceneIdx)}
  ${body}
</svg>`;
}

function generateAmbientWav(filePath) {
  const sampleRate = 44100;
  const numSamples = sampleRate * DURATION_SEC;
  const buf = Buffer.alloc(44 + numSamples * 2);

  // RIFF/WAVE header (16-bit PCM mono)
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(numSamples * 2, 40);

  // Warm minimalist fintech pad progression matching the 6 x 5s scenes
  const chords = [
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
    [146.83, 220.0, 261.63, 349.23], // Dm7
    [110.0, 164.81, 220.0, 261.63],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0],  // G
    [130.81, 196.0, 261.63, 329.63], // C resolve
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const sIdx = Math.min(5, Math.floor(t / SCENE_SEC));
    const localT = t - sIdx * SCENE_SEC;

    // Gentle master fade in/out
    const masterEnv =
      clamp01(t / 1.2) * (t > DURATION_SEC - 1.8 ? clamp01((DURATION_SEC - t) / 1.8) : 1);

    // Smooth chord swell envelope
    const chordEnv =
      clamp01(localT / 0.5) * (localT > SCENE_SEC - 0.5 ? clamp01((SCENE_SEC - localT) / 0.5) : 1);

    let pad = 0;
    for (const freq of chords[sIdx]) {
      pad += Math.sin(2 * Math.PI * freq * t) * 0.12;
      pad += Math.sin(2 * Math.PI * freq * 2 * t) * 0.025;
    }

    // Soft transition chime at start of each scene
    const chimeEnv = localT < 1.1 ? Math.exp(-localT * 4.5) : 0;
    const chimeFreq = chords[sIdx][3] * 2;
    const chime = Math.sin(2 * Math.PI * chimeFreq * localT) * chimeEnv * 0.14;

    const sample = Math.max(-0.95, Math.min(0.95, (pad * (0.35 + 0.65 * chordEnv) + chime) * masterEnv * 0.55));
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buf);
}

async function main() {
  console.log('Generating subtle ambient audio track...');
  generateAmbientWav(TMP_WAV);

  console.log(`Rendering ${TOTAL_FRAMES} frames (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${DURATION_SEC}s)...`);
  const t0 = Date.now();

  const ffmpegArgs = [
    '-y',
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${WIDTH}x${HEIGHT}`,
    '-r', String(FPS),
    '-i', 'pipe:0',
    '-i', TMP_WAV,
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '22',
    '-preset', 'fast',
    '-movflags', '+faststart',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-shortest',
    OUT_MP4,
  ];

  const proc = spawn(FFMPEG, ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => {
    stderr += d.toString();
  });

  const donePromise = new Promise((resolve, reject) => {
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}: ${stderr.slice(-800)}`));
    });
  });

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const svg = buildFrameSvg(i);
    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } });
    const rendered = resvg.render();

    if (i === 60) {
      fs.writeFileSync(OUT_POSTER, rendered.asPng());
    }

    const ok = proc.stdin.write(rendered.pixels);
    if (!ok) {
      await new Promise((res) => proc.stdin.once('drain', res));
    }

    if ((i + 1) % 150 === 0 || i === TOTAL_FRAMES - 1) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  Frame ${i + 1}/${TOTAL_FRAMES} (${elapsed}s)`);
    }
  }

  proc.stdin.end();
  await donePromise;

  try {
    fs.unlinkSync(TMP_WAV);
  } catch {
    // ignore cleanup error
  }

  const stat = fs.statSync(OUT_MP4);
  const posterStat = fs.statSync(OUT_POSTER);
  console.log(`DONE: ${OUT_MP4} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`POSTER: ${OUT_POSTER} (${(posterStat.size / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

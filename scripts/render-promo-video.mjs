import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Resvg } = require('../assets/branding/node_modules/@resvg/resvg-js');

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 24;
const DURATION_SEC = 30;
const TOTAL_FRAMES = FPS * DURATION_SEC; // 720 frames
const SCENE_SEC = 5;

const FFMPEG =
  'C:\\Users\\TUF A15\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe';

const CAP_DIR =
  'C:\\Users\\TUF A15\\.gemini\\antigravity\\brain\\96839d56-c2c8-4af1-84e9-c6539d49da32\\scratch\\ui-captures';
const SCALED_DIR = path.join(CAP_DIR, 'scaled');

const OUT_DIR = path.resolve(process.cwd(), 'apps/web/public/media');
const OUT_MP4 = path.join(OUT_DIR, 'tigomara-tutorial.mp4');
const OUT_POSTER = path.join(OUT_DIR, 'tigomara-poster.png');
const TMP_WAV = path.join(OUT_DIR, '_tigomara_audio_tmp.wav');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SCALED_DIR, { recursive: true });

// Pre-scale real UI captures to crisp JPEG data URIs once at startup
const DESKTOP_W = 1120;
const DESKTOP_H = 700;
const PHONE_W = 336;
const PHONE_H = 726;

const SHOT_SPECS = {
  'desktop-landing': { w: DESKTOP_W, h: DESKTOP_H },
  'desktop-download': { w: DESKTOP_W, h: DESKTOP_H },
  'desktop-dashboard': { w: DESKTOP_W, h: DESKTOP_H },
  'desktop-wallets': { w: DESKTOP_W, h: DESKTOP_H },
  'desktop-scanner': { w: DESKTOP_W, h: DESKTOP_H },
  'desktop-calendar': { w: DESKTOP_W, h: DESKTOP_H },
  'phone-dashboard-en': { w: PHONE_W, h: PHONE_H },
  'phone-dashboard-fil': { w: PHONE_W, h: PHONE_H },
  'phone-dashboard-ceb': { w: PHONE_W, h: PHONE_H },
  'phone-wallets': { w: PHONE_W, h: PHONE_H },
  'phone-calculator': { w: PHONE_W, h: PHONE_H },
  'phone-budgets': { w: PHONE_W, h: PHONE_H },
  'phone-download': { w: PHONE_W, h: PHONE_H },
};

const IMG = {};

function prepareImages() {
  console.log('Preparing scaled real UI captures...');
  for (const [name, { w, h }] of Object.entries(SHOT_SPECS)) {
    const src = path.join(CAP_DIR, `${name}.png`);
    const dst = path.join(SCALED_DIR, `${name}.jpg`);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing capture: ${src}`);
    }
    execFileSync(
      FFMPEG,
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        src,
        '-vf',
        `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h}:0:0`,
        '-q:v',
        '2',
        dst,
      ],
      { stdio: 'inherit' }
    );
    const b64 = fs.readFileSync(dst).toString('base64');
    IMG[name] = `data:image/jpeg;base64,${b64}`;
  }
}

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
  const fadeIn = easeOutCubic(localSec / 0.35);
  const fadeOut = localSec > SCENE_SEC - 0.3 ? easeOutCubic((SCENE_SEC - localSec) / 0.3) : 1;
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
      <stop offset="0%" stop-color="#171A22"/>
      <stop offset="52%" stop-color="#111215"/>
      <stop offset="100%" stop-color="#090A0D"/>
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
    <clipPath id="clip-desktop-screen">
      <rect x="0" y="38" width="${DESKTOP_W}" height="${DESKTOP_H}" rx="0"/>
    </clipPath>
    <clipPath id="clip-desktop-window">
      <rect x="0" y="0" width="${DESKTOP_W}" height="${DESKTOP_H + 38}" rx="18"/>
    </clipPath>
    <clipPath id="clip-phone-screen">
      <rect x="14" y="14" width="${PHONE_W}" height="${PHONE_H}" rx="34"/>
    </clipPath>
  </defs>`;
}

function desktopWindow(x, y, imgKey, urlPath, extraOverlay = '', dy = 0, scale = 1) {
  const w = DESKTOP_W;
  const h = DESKTOP_H + 38;
  return `
  <g transform="translate(${x.toFixed(1)}, ${(y + dy).toFixed(1)}) scale(${scale.toFixed(4)})">
    <!-- Ambient drop shadow -->
    <rect x="-6" y="10" width="${w + 12}" height="${h + 8}" rx="24" fill="#000000" opacity="0.52"/>
    <g clip-path="url(#clip-desktop-window)">
      <!-- Browser Chrome Bar -->
      <rect x="0" y="0" width="${w}" height="38" fill="#1D2028"/>
      <circle cx="22" cy="19" r="6" fill="#EF4444" opacity="0.9"/>
      <circle cx="42" cy="19" r="6" fill="#F59E0B" opacity="0.9"/>
      <circle cx="62" cy="19" r="6" fill="#22C55E" opacity="0.9"/>
      <rect x="240" y="7" width="640" height="24" rx="12" fill="#111215" stroke="#2D313B" stroke-width="1"/>
      <text x="560" y="24" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" fill="#B9BEC9">https://tigomara.pages.dev${urlPath}</text>
      <!-- Real Desktop UI Capture -->
      <image href="${IMG[imgKey]}" x="0" y="38" width="${DESKTOP_W}" height="${DESKTOP_H}" preserveAspectRatio="xMidYMin slice"/>
      ${extraOverlay}
    </g>
    <rect x="0" y="0" width="${w}" height="${h}" rx="18" fill="none" stroke="#8C6A3E" stroke-opacity="0.55" stroke-width="2.5"/>
  </g>`;
}

function phoneFrame(x, y, imgKey, extraOverlay = '', dy = 0, scale = 1) {
  const outerW = PHONE_W + 28;
  const outerH = PHONE_H + 28;
  return `
  <g transform="translate(${x.toFixed(1)}, ${(y + dy).toFixed(1)}) scale(${scale.toFixed(4)})">
    <!-- Shadow -->
    <rect x="-6" y="14" width="${outerW + 12}" height="${outerH + 8}" rx="50" fill="#000000" opacity="0.58"/>
    <!-- Titanium-Obsidian Bezel -->
    <rect x="0" y="0" width="${outerW}" height="${outerH}" rx="46" fill="#1B1E26" stroke="#8C6A3E" stroke-opacity="0.8" stroke-width="2.5"/>
    <rect x="6" y="6" width="${outerW - 12}" height="${outerH - 12}" rx="40" fill="#0B0C0F"/>
    <!-- Real Phone UI Capture -->
    <g clip-path="url(#clip-phone-screen)">
      <image href="${IMG[imgKey]}" x="14" y="14" width="${PHONE_W}" height="${PHONE_H}" preserveAspectRatio="xMidYMin slice"/>
      ${extraOverlay}
    </g>
    <!-- Subtle Home Indicator -->
    <rect x="${outerW / 2 - 52}" y="${outerH - 22}" width="104" height="4" rx="2" fill="#FAF8F4" opacity="0.45"/>
  </g>`;
}

function tapPulse(cx, cy, t, period = 1.6, maxR = 46) {
  const phase = (t % period) / period;
  const r = 10 + easeOutCubic(phase) * maxR;
  const op = (1 - phase) * 0.92;
  return `
    <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="#F0DCA6" stroke-width="4" opacity="${op.toFixed(3)}"/>
    <circle cx="${cx}" cy="${cy}" r="11" fill="#E6C983" opacity="0.85"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="#111215"/>`;
}

function chromeHeader(globalSec, sceneIdx, title, subtitle, note) {
  const pills = [
    'REAL SYSTEM WALKTHROUGH',
    'STEP 1 · EN / FIL / CEB',
    'STEP 2 · PH WALLETS',
    'STEP 3 · OCR &amp; CALC',
    'STEP 4 · BUDGETS &amp; BILLS',
    'INSTALL FREE · v1.0.2',
  ];
  const progress = clamp01(globalSec / DURATION_SEC);
  return `
  <!-- Top Progress Bar -->
  <rect x="0" y="0" width="1920" height="7" fill="#1C1F27"/>
  <rect x="0" y="0" width="${(1920 * progress).toFixed(1)}" height="7" fill="url(#gold-bar)"/>

  <!-- Header Title Strip -->
  ${emblemGroup(100, 74, 52, 0.98)}
  <text x="142" y="69" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#FAF8F4">${title}</text>
  <text x="142" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="500" fill="#A4A9B6">${subtitle}</text>

  <!-- Chapter Badge -->
  <rect x="1475" y="46" width="370" height="50" rx="25" fill="#181A1F" stroke="#8C6A3E" stroke-width="1.8"/>
  <circle cx="1508" cy="71" r="6" fill="#E6C983"/>
  <text x="1526" y="78" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="1.6" fill="#E6C983">${pills[sceneIdx]}</text>

  <!-- Bottom Timeline Dots & Note -->
  <text x="76" y="1044" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="600" fill="#8F96A6">${note}</text>
  ${[0, 1, 2, 3, 4, 5]
    .map((i) => {
      const active = i === sceneIdx;
      const x = 835 + i * 50;
      const w = active ? 32 : 12;
      const fill = active ? '#E6C983' : i < sceneIdx ? '#8C6A3E' : '#2D313B';
      return `<rect x="${x}" y="1032" width="${w}" height="9" rx="4.5" fill="${fill}"/>`;
    })
    .join('\n  ')}
  <text x="1844" y="1044" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#E6C983">tigomara.pages.dev · ₱0 Free</text>`;
}

function sceneLayout(localSec, desktopKey, desktopUrl, phoneKey, opts = {}) {
  const op = sceneOpacity(localSec);
  const pd = easeOutCubic(localSec / 0.55);
  const pp = easeOutCubic((localSec - 0.14) / 0.55);
  const dOffsetY = (1 - pd) * 28;
  const pOffsetY = (1 - pp) * 34;
  return `
  <g opacity="${op.toFixed(3)}">
    ${desktopWindow(88, 178, desktopKey, desktopUrl, opts.desktopOverlay || '', dOffsetY, 1)}
    ${phoneFrame(1468, 168, phoneKey, opts.phoneOverlay || '', pOffsetY, 1)}
    <!-- Floating caption pills -->
    <g opacity="${pd.toFixed(3)}">
      <rect x="88" y="936" width="214" height="36" rx="18" fill="#181A1F" stroke="#2D313B" stroke-width="1.5"/>
      <text x="195" y="960" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#B9BEC9">DESKTOP VIEW · 1440×900</text>
    </g>
    <g opacity="${pp.toFixed(3)}">
      <rect x="1484" y="936" width="330" height="36" rx="18" fill="#181A1F" stroke="#2D313B" stroke-width="1.5"/>
      <text x="1649" y="960" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#B9BEC9">${opts.phoneCaption || 'PHONE VIEW · 390×844'}</text>
    </g>
  </g>`;
}

function buildFrameSvg(frameIdx) {
  const globalSec = frameIdx / FPS;
  const sceneIdx = Math.min(5, Math.floor(globalSec / SCENE_SEC));
  const localSec = globalSec - sceneIdx * SCENE_SEC;

  const orb1X = 320 + Math.sin(globalSec * 0.45) * 80;
  const orb1Y = 260 + Math.cos(globalSec * 0.35) * 55;
  const orb2X = 1600 + Math.cos(globalSec * 0.4) * 75;
  const orb2Y = 780 + Math.sin(globalSec * 0.3) * 50;

  let header = '';
  let content = '';

  if (sceneIdx === 0) {
    header = chromeHeader(
      globalSec,
      0,
      'Tigomara — Real System Tutorial',
      'Every Peso Has a Purpose. Exact Desktop &amp; Phone walkthrough — ₱0 Free.',
      'Actual Tigomara UI captures (illustrative demo account)'
    );
    content = sceneLayout(localSec, 'desktop-landing', '/', 'phone-dashboard-en', {
      phoneCaption: 'LIVE PHONE DASHBOARD · EN',
    });
  } else if (sceneIdx === 1) {
    const langPhase = Math.min(2, Math.floor(localSec / 1.65));
    const phoneKey =
      langPhase === 0 ? 'phone-dashboard-en' : langPhase === 1 ? 'phone-dashboard-fil' : 'phone-dashboard-ceb';
    const langLabel =
      langPhase === 0 ? 'ENGLISH ACTIVE (EN)' : langPhase === 1 ? 'FILIPINO ACTIVE (FIL)' : 'BISAYA ACTIVE (CEB)';
    const tapX = langPhase === 0 ? 255 : langPhase === 1 ? 286 : 319;
    header = chromeHeader(
      globalSec,
      1,
      'Step 1 — Switch Languages Instantly',
      'Tap EN, FIL, or CEB in the header — all menus, labels &amp; dates update live.',
      'Zero data lost · Saved offline &amp; synced across devices'
    );
    content = sceneLayout(localSec, 'desktop-dashboard', '/app/', phoneKey, {
      phoneCaption: `PHONE · ${langLabel}`,
      phoneOverlay: tapPulse(tapX, 39, localSec, 1.65, 34),
    });
  } else if (sceneIdx === 2) {
    header = chromeHeader(
      globalSec,
      2,
      'Step 2 — Track All Philippine Wallets',
      'GCash, Maya, BPI Savings, Cash &amp; Transfers — exact balance without double-counting.',
      'Illustrative demo data · Zero bank passwords, PINs, or OTPs'
    );
    content = sceneLayout(localSec, 'desktop-wallets', '/app/wallets/', 'phone-wallets', {
      phoneCaption: 'PHONE · WALLETS &amp; TRANSFERS',
      desktopOverlay: tapPulse(1005, 118, localSec, 2.0, 40),
    });
  } else if (sceneIdx === 3) {
    // Animated golden scan beam strictly over the real receipt preview inside desktop-scanner!
    const scanT = (localSec % 2.2) / 2.2;
    const beamY = 195 + easeInOutQuad(scanT) * 355;
    const scanOverlay = `
      <rect x="242" y="${(beamY - 40).toFixed(1)}" width="330" height="40" fill="url(#scan-beam)" opacity="0.9"/>
      <line x1="238" y1="${beamY.toFixed(1)}" x2="576" y2="${beamY.toFixed(1)}" stroke="#F0DCA6" stroke-width="3.5"/>`;
    header = chromeHeader(
      globalSec,
      3,
      'Step 3 — Scan Receipts (OCR) &amp; Calculate',
      'Real OCR extracts merchant, OR#, date, VAT &amp; items — review before confirming.',
      'Android: Offline ML Kit OCR · Web: Tesseract.js · Safe Calculator'
    );
    content = sceneLayout(localSec, 'desktop-scanner', '/app/scanner/', 'phone-calculator', {
      desktopOverlay: scanOverlay,
      phoneCaption: 'PHONE · CALCULATOR (₱627.00)',
    });
  } else if (sceneIdx === 4) {
    header = chromeHeader(
      globalSec,
      4,
      'Step 4 — Budgets, Goals &amp; Bill Calendar',
      'Monthly budgets (80%/100% alerts), payment reminders &amp; 30-day estimate forecast.',
      'Unpaid reminders never deduct your balance until marked paid'
    );
    content = sceneLayout(localSec, 'desktop-calendar', '/app/calendar/', 'phone-budgets', {
      phoneCaption: 'PHONE · MONTHLY BUDGETS',
    });
  } else {
    header = chromeHeader(
      globalSec,
      5,
      'Install Free on Any Device (v1.0.2)',
      'Android: Download APK (49.4 MB) · iPhone/iPad/Mac: Open in Safari → Add to Home Screen.',
      'No Play Store · No App Store · Same synced private account'
    );
    content = sceneLayout(localSec, 'desktop-download', '/#download', 'phone-download', {
      desktopOverlay: tapPulse(240, 520, localSec, 1.5, 48),
      phoneCaption: 'PHONE · DIRECT APK &amp; SAFARI PWA',
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  ${commonDefs()}
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg-grad)"/>
  <circle cx="${orb1X.toFixed(1)}" cy="${orb1Y.toFixed(1)}" r="460" fill="url(#orb-gold)"/>
  <circle cx="${orb2X.toFixed(1)}" cy="${orb2Y.toFixed(1)}" r="520" fill="url(#orb-slate)"/>
  ${header}
  ${content}
</svg>`;
}

function generateAmbientWav(filePath) {
  const sampleRate = 44100;
  const numSamples = sampleRate * DURATION_SEC;
  const buf = Buffer.alloc(44 + numSamples * 2);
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

  const chords = [
    [130.81, 196.0, 246.94, 329.63],
    [146.83, 220.0, 261.63, 349.23],
    [110.0, 164.81, 220.0, 261.63],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 392.0],
    [130.81, 196.0, 261.63, 329.63],
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const sIdx = Math.min(5, Math.floor(t / SCENE_SEC));
    const localT = t - sIdx * SCENE_SEC;
    const masterEnv = clamp01(t / 1.0) * (t > DURATION_SEC - 1.5 ? clamp01((DURATION_SEC - t) / 1.5) : 1);
    const chordEnv = clamp01(localT / 0.45) * (localT > SCENE_SEC - 0.45 ? clamp01((SCENE_SEC - localT) / 0.45) : 1);

    let pad = 0;
    for (const freq of chords[sIdx]) {
      pad += Math.sin(2 * Math.PI * freq * t) * 0.12;
      pad += Math.sin(2 * Math.PI * freq * 2 * t) * 0.025;
    }
    const chimeEnv = localT < 1.0 ? Math.exp(-localT * 4.5) : 0;
    const chime = Math.sin(2 * Math.PI * chords[sIdx][3] * 2 * localT) * chimeEnv * 0.13;
    const sample = Math.max(-0.95, Math.min(0.95, (pad * (0.35 + 0.65 * chordEnv) + chime) * masterEnv * 0.55));
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

async function main() {
  prepareImages();
  console.log('Generating ambient audio track...');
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
    '-crf', '23',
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

    if (i === 48) {
      fs.writeFileSync(OUT_POSTER, rendered.asPng());
    }

    const ok = proc.stdin.write(rendered.pixels);
    if (!ok) {
      await new Promise((res) => proc.stdin.once('drain', res));
    }

    if ((i + 1) % 120 === 0 || i === TOTAL_FRAMES - 1) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  Frame ${i + 1}/${TOTAL_FRAMES} (${elapsed}s)`);
    }
  }

  proc.stdin.end();
  await donePromise;

  try {
    fs.unlinkSync(TMP_WAV);
  } catch {
    // ignore cleanup
  }

  const stat = fs.statSync(OUT_MP4);
  const posterStat = fs.statSync(OUT_POSTER);
  console.log(`DONE: ${OUT_MP4} (${stat.size} bytes / ${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`POSTER: ${OUT_POSTER} (${(posterStat.size / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

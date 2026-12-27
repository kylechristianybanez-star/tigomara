import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'png');
fs.mkdirSync(outDir, { recursive: true });

function renderSvg(svgContent, width, height) {
  const resvg = new Resvg(svgContent, {
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Segoe UI',
    },
    background: height === 'transparent' ? undefined : undefined,
  });
  const rendered = resvg.render();
  return {
    png: rendered.asPng(),
    width: rendered.width,
    height: rendered.height,
  };
}

function wrapWithBg(svgContent, bgColor, viewW, viewH, padX = 0, padY = 0) {
  const totalW = viewW + padX * 2;
  const totalH = viewH + padY * 2;
  const inner = svgContent
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">
    <rect width="${totalW}" height="${totalH}" fill="${bgColor}"/>
    <g transform="translate(${padX},${padY})">${inner}</g>
  </svg>`;
}

// Create a minimal multi-size ICO file from PNG buffers (Vista+ PNG-in-ICO format)
function buildIco(pngEntries) {
  const count = pngEntries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  const dataChunks = [];

  for (const { size, buffer } of pngEntries) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    dataChunks.push(buffer);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...dataChunks]);
}

function writeAsset(filename, buffer) {
  const target = path.join(outDir, filename);
  fs.writeFileSync(target, buffer);
  console.log(`Generated ${filename} (${buffer.length.toLocaleString()} bytes)`);
}

const symbolSvg = fs.readFileSync(path.join(__dirname, 'logo-symbol.svg'), 'utf8');
const primaryDarkSvg = fs.readFileSync(path.join(__dirname, 'logo-primary-dark.svg'), 'utf8');
const primaryLightSvg = fs.readFileSync(path.join(__dirname, 'logo-primary-light.svg'), 'utf8');
const monoDarkSvg = fs.readFileSync(path.join(__dirname, 'logo-monochrome-dark.svg'), 'utf8');
const faviconSvg = fs.readFileSync(path.join(__dirname, 'favicon.svg'), 'utf8');
const adaptiveFgSvg = fs.readFileSync(path.join(__dirname, 'android-adaptive-foreground.svg'), 'utf8');
const adaptiveMonoSvg = fs.readFileSync(path.join(__dirname, 'android-adaptive-monochrome.svg'), 'utf8');

// Primary Logos
writeAsset('logo-primary-transparent.png', renderSvg(primaryLightSvg, 2048).png);
writeAsset('logo-primary-dark-transparent.png', renderSvg(primaryDarkSvg, 2048).png);
writeAsset('logo-light-bg.png', renderSvg(wrapWithBg(primaryLightSvg, '#FAF8F4', 1200, 320, 60, 40), 2048).png);
writeAsset('logo-dark-bg.png', renderSvg(wrapWithBg(primaryDarkSvg, '#111215', 1200, 320, 60, 40), 2048).png);
writeAsset('logo-monochrome.png', renderSvg(monoDarkSvg, 1024).png);
writeAsset('logo-symbol-transparent.png', renderSvg(symbolSvg, 1024).png);

// App Icon & Android Adaptive Icons
const solidBgSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect width="1024" height="1024" fill="#111215"/></svg>`;
writeAsset('icon.png', renderSvg(wrapWithBg(symbolSvg, '#111215', 1024, 1024, 0, 0), 1024).png);
writeAsset('android-icon-foreground.png', renderSvg(adaptiveFgSvg, 1024).png);
writeAsset('android-icon-background.png', renderSvg(solidBgSvg, 1024).png);
writeAsset('android-icon-monochrome.png', renderSvg(adaptiveMonoSvg, 1024).png);
writeAsset('splash-icon.png', renderSvg(symbolSvg, 1024).png);

// Web Favicons & PWA Icons
const fav16 = renderSvg(faviconSvg, 16).png;
const fav32 = renderSvg(faviconSvg, 32).png;
const fav48 = renderSvg(faviconSvg, 48).png;
writeAsset('favicon-16x16.png', fav16);
writeAsset('favicon-32x32.png', fav32);
writeAsset('favicon.ico', buildIco([
  { size: 16, buffer: fav16 },
  { size: 32, buffer: fav32 },
  { size: 48, buffer: fav48 },
]));
writeAsset('apple-touch-icon.png', renderSvg(wrapWithBg(symbolSvg, '#111215', 1024, 1024, 0, 0), 180).png);
writeAsset('pwa-icon-192.png', renderSvg(wrapWithBg(symbolSvg, '#111215', 1024, 1024, 0, 0), 192).png);
writeAsset('pwa-icon-512.png', renderSvg(wrapWithBg(symbolSvg, '#111215', 1024, 1024, 0, 0), 512).png);
writeAsset('pwa-icon-maskable-512.png', renderSvg(wrapWithBg(adaptiveFgSvg, '#111215', 1024, 1024, 0, 0), 512).png);

console.log('All Tigomara brand assets generated successfully.');

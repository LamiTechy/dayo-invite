import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
mkdirSync(publicDir, { recursive: true });

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grain(x, y, w, h, count, seed) {
  const rand = mulberry32(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const cx = (x + rand() * w).toFixed(1);
    const cy = (y + rand() * h).toFixed(1);
    const r = (0.6 + rand() * 1.7).toFixed(2);
    const dark = rand() > 0.45;
    const fill = dark ? "#7a7a78" : "#ffffff";
    const opacity = (dark ? 0.05 + rand() * 0.06 : 0.4 + rand() * 0.35).toFixed(3);
    out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="${opacity}"/>`;
  }
  return out;
}

function waves(yStart, yEnd, xStart, xEnd, gap) {
  let out = "";
  let y = yStart;
  while (y <= yEnd) {
    let d = `M ${xStart} ${y}`;
    let x = xStart;
    let up = true;
    while (x < xEnd) {
      const step = 24;
      d += ` q ${step / 2} ${up ? -8 : 8} ${step} 0`;
      x += step;
      up = !up;
    }
    out += `<path d="${d}" fill="none" stroke="#a3a19c" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/>`;
    y += gap;
  }
  return out;
}

function perforations(x, y, w, h, step, r, fill) {
  let out = "";
  const dots = [];
  for (let px = x + step; px < x + w - step / 2; px += step) {
    dots.push([px, y], [px, y + h]);
  }
  for (let py = y + step; py < y + h - step / 2; py += step) {
    dots.push([x, py], [x + w, py]);
  }
  for (const [cx, cy] of dots) {
    out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${fill}"/>`;
  }
  return out;
}

const paper = "#e9e8e5";
const edge = "#dcdad5";

const stampX = 935;
const stampY = 70;
const stampW = 165;
const stampH = 200;

const envelopeSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900" role="img" aria-label="A closed envelope with a postmark and a stamp">
  <defs>
    <filter id="shadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
    <clipPath id="body">
      <rect x="30" y="45" width="1140" height="810" rx="6"/>
    </clipPath>
  </defs>

  <g filter="url(#shadow)">
    <rect x="30" y="45" width="1140" height="810" rx="6" fill="${paper}" stroke="${edge}" stroke-width="2"/>
    <g clip-path="url(#body)">
      ${grain(30, 45, 1140, 810, 1400, 20261219)}

      <g>
        <rect x="${stampX}" y="${stampY}" width="${stampW}" height="${stampH}" rx="3" fill="#ffffff" stroke="#d7d5d0" stroke-width="1"/>
        <rect x="${stampX + 15}" y="${stampY + 15}" width="${stampW - 30}" height="${stampH - 30}" fill="#e5e2da"/>
        <rect x="${stampX + 22}" y="${stampY + 22}" width="${stampW - 44}" height="${stampH - 44}" fill="none" stroke="#8d8a83" stroke-width="1.5" opacity="0.65"/>
        <path d="M ${stampX + 46} ${stampY + 82} h73 v48 h-73 z" fill="none" stroke="#33312d" stroke-width="4.5"/>
        <path d="M ${stampX + 46} ${stampY + 82} L ${stampX + 82} ${stampY + 110} L ${stampX + 119} ${stampY + 82}" fill="none" stroke="#33312d" stroke-width="4.5" stroke-linejoin="round"/>
        <text x="${stampX + 82}" y="${stampY + 160}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="3.5" fill="#33312d">INVITE</text>
        ${perforations(stampX, stampY, stampW, stampH, 16, 6, paper)}
      </g>

      <g>
        <circle cx="640" cy="240" r="92" fill="none" stroke="#a3a19c" stroke-width="4" opacity="0.95"/>
        <circle cx="640" cy="240" r="76" fill="none" stroke="#a3a19c" stroke-width="1.5" opacity="0.8"/>
        <text x="640" y="222" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="2.5" fill="#96948f">RSVP</text>
        <text x="640" y="252" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" letter-spacing="1.5" fill="#96948f">POSTED</text>
        <text x="640" y="280" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="16" letter-spacing="1.5" fill="#96948f">2026</text>
        ${waves(155, 330, 735, 1175, 35)}
      </g>
    </g>
    <rect x="30" y="45" width="1140" height="810" rx="6" fill="none" stroke="${edge}" stroke-width="2"/>
  </g>
</svg>`;

const appleGlyph = `
  <g fill="#ffffff">
    <path d="M0 -7 C -3 -12, -9 -14, -13 -11 C -18 -7, -20 0, -19 7 C -18 16, -12 25, -5 25 C -2 25, -1 23, 0 23 C 1 23, 2 25, 5 25 C 12 25, 18 16, 19 7 C 20 0, 18 -7, 13 -11 C 9 -14, 3 -12, 0 -7 Z"/>
    <path d="M1 -11 C 3 -17, 8 -21, 13 -21 C 13 -16, 8 -12, 1 -11 Z"/>
  </g>
  <circle cx="18" cy="2" r="7" fill="#000000"/>`;

const playGlyph = `
  <g>
    <polygon points="4,3 13,16 4,29" fill="#00c3ff"/>
    <polygon points="4,3 19,3 13,16" fill="#ffd400"/>
    <polygon points="19,3 30,16 13,16" fill="#ff5252"/>
    <polygon points="4,29 13,16 30,16" fill="#00e676"/>
  </g>`;

function badge(labelTop, labelBottom, glyph) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="150" viewBox="0 0 480 150" role="img" aria-label="${labelTop} ${labelBottom}">
  <rect x="4" y="4" width="472" height="142" rx="34" fill="#000000" stroke="#ffffff" stroke-width="5"/>
  <g transform="translate(78,75) scale(1.9)">${glyph}</g>
  <text x="140" y="66" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#ffffff">${labelTop}</text>
  <text x="140" y="116" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="bold" fill="#ffffff">${labelBottom}</text>
</svg>`;
}

function render(svg, width, file) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { loadSystemFonts: true, defaultFontFamily: "Arial" },
  });
  const png = resvg.render().asPng();
  writeFileSync(join(publicDir, file), png);
  console.log(`${file}: ${png.length} bytes`);
}

render(envelopeSvg, 1200, "envelope.png");
render(badge("Download on the", "App Store", appleGlyph), 480, "app-store-badge.png");
render(badge("GET IT ON", "Google Play", playGlyph), 480, "google-play-badge.png");

const iconSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="Brand icon">
  <rect x="4" y="4" width="120" height="120" rx="24" fill="#ffffff"/>
  <rect x="24" y="38" width="80" height="54" rx="6" fill="none" stroke="#000000" stroke-width="7"/>
  <path d="M24 44 L64 72 L104 44" fill="none" stroke="#000000" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
</svg>`;
render(iconSvg, 128, "brand-icon.png");

for (const envFile of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(join(root, envFile));
  } catch {
    /* no such file */
  }
}

const brand = (process.env.BRAND_NAME || "Paperless Post").trim();
const splitAt = brand.lastIndexOf(" ");
const scriptText = splitAt > 0 ? brand.slice(0, splitAt) : brand;
const subText = splitAt > 0 ? brand.slice(splitAt + 1) : "";

const bird = `
  <path d="M36 8 C 50 8, 58 20, 54 32 C 62 40, 72 48, 84 54 L 104 66 L 74 62 C 60 70, 40 68, 28 58 C 14 46, 14 22, 26 13 C 29 10, 33 8, 36 8 Z" fill="#141414"/>
  <path d="M27 17 L 5 23 L 28 29 Z" fill="#141414"/>
  <path d="M42 32 C 54 37, 64 46, 70 56 C 58 56, 46 44, 42 32 Z" fill="#ffffff" opacity="0.9"/>
  <path d="M46 14 C 52 10, 60 8, 68 9 C 62 14, 54 17, 48 18 Z" fill="#141414"/>
  <circle cx="36" cy="23" r="2.6" fill="#ffffff"/>`;

const wordmarkSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="260" viewBox="0 0 960 260" role="img" aria-label="${brand}">
  <rect width="960" height="260" fill="#ffffff"/>
  <g transform="translate(690,26) scale(0.95)">${bird}</g>
  <text x="470" y="178" text-anchor="middle" font-family="Vivaldi, 'French Script', 'Segoe Script', 'Lucida Handwriting', cursive" font-size="158" fill="#141414">${escapeXml(scriptText)}</text>
  ${
    subText
      ? `<text x="648" y="234" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" letter-spacing="16" fill="#141414">${escapeXml(subText)}</text>`
      : ""
  }
</svg>`;

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

render(wordmarkSvg, 960, "wordmark.png");

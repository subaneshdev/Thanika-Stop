// Renders the poster-style Open Graph images (1200×630) for /ta and /en into public/og/.
// Text is shaped by librsvg + fontconfig, so Tamil conjuncts render correctly. Needs the
// Noto Sans Tamil Bold and Archivo Black fonts installed locally (see docs/DEPLOY.md).
import fs from "node:fs";
import sharp from "sharp";

const RED = "#c8161d",
  MAROON = "#7a0c14",
  YELLOW = "#ffc72c",
  PAPER = "#f7f4ee",
  INK = "#111111";
const copy = {
  ta: {
    title: "கொளத்தூர் குரல்",
    line: "உங்கள் குறைக்கு இங்கே ஒரு நிறுத்தம்",
    sub: "தீர்வு வரை எங்கள் பயணம்",
    cta: "புகார் பதிவு · நிலை அறிய",
  },
  en: {
    title: "Kolathur Kural",
    line: "Your stop for every problem",
    sub: "We ride with you till it's solved",
    cta: "Report · Track · Kolathur",
  },
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&apos;");

function svg(lang) {
  const c = copy[lang];
  const font = lang === "ta" ? "Noto Sans Tamil" : "Archivo Black";
  const flags = Array.from({ length: 24 }, (_, i) => {
    const x = i * 52;
    return `<path d="M${x} 0 L${x + 52} 0 L${x + 26} 34 Z" fill="${[RED, YELLOW, PAPER][i % 3]}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${MAROON}"/>
  <circle cx="1030" cy="640" r="330" fill="${RED}"/>
  <g transform="translate(0,0)">${flags}</g>
  <g transform="translate(930,150) scale(4)">
    <path d="M24 40v22M17 62h14" stroke="${PAPER}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="21" r="19" fill="${RED}" stroke="${PAPER}" stroke-width="1.5"/>
    <circle cx="24" cy="21" r="13" fill="${YELLOW}"/>
    <path d="M19 13v16M29.5 13 19.5 22.5M22.5 20l7 9" stroke="${RED}" stroke-width="3.5" fill="none"/>
  </g>
  <text x="80" y="235" font-family="${font}" font-weight="700" font-size="${lang === "ta" ? 104 : 112}" fill="${PAPER}">${esc(c.title)}</text>
  <rect x="80" y="270" width="120" height="10" fill="${YELLOW}"/>
  <text x="80" y="350" font-family="Noto Sans Tamil, Archivo Black" font-weight="700" font-size="44" fill="${PAPER}">${esc(c.line)}</text>
  <text x="80" y="408" font-family="Noto Sans Tamil, Archivo Black" font-weight="700" font-size="36" fill="${YELLOW}">${esc(c.sub)}</text>
  <rect x="80" y="470" rx="34" width="${lang === "ta" ? 400 : 470}" height="68" fill="${RED}" stroke="${YELLOW}" stroke-width="3"/>
  <text x="110" y="515" font-family="Noto Sans Tamil, Archivo Black" font-weight="700" font-size="30" fill="${PAPER}">${esc(c.cta)}</text>
  <text x="80" y="595" font-family="Archivo Black" font-size="22" letter-spacing="4" fill="${PAPER}" opacity="0.8">KOLATHUR · CHENNAI 600099</text>
  <rect x="0" y="622" width="1200" height="8" fill="${INK}"/>
</svg>`;
}

fs.mkdirSync("public/og", { recursive: true });
for (const lang of ["ta", "en"]) {
  await sharp(Buffer.from(svg(lang)))
    .png({ compressionLevel: 9, palette: true })
    .toFile(`public/og/og-${lang}.png`);
  console.log(`public/og/og-${lang}.png`);
}

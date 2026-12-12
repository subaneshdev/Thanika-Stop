#!/usr/bin/env node
/**
 * Asset pipeline (§11.4).  Usage: pnpm assets
 * - reads raw files dropped into assets-src/<name>.(png|jpg|jpeg|webp)
 * - crops the six expressions from references/thanika/head-sheet.png
 * - cut-outs: removes the background when the source isn't transparent (review copy in assets-src/_review/)
 * - writes AVIF + WebP (+ PNG fallback for cut-outs), max 2400px long edge, enforces size budgets
 * - writes public/assets-manifest.json and regenerates docs/ASSETS_TODO.md
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ASSETS } from "./asset-registry.mjs";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "assets-src");
const OUT = path.join(ROOT, "public");
const REVIEW = path.join(SRC, "_review");
const BUDGET = { cutout: 200 * 1024, photo: 300 * 1024 };
const EXTS = [".png", ".jpg", ".jpeg", ".webp"];
const warnings = [];

function findSource(name) {
  for (const ext of EXTS) {
    const p = path.join(SRC, name + ext);
    if (existsSync(p)) return p;
  }
  return null;
}

async function removeBackground(file) {
  const { removeBackground } = await import("@imgly/background-removal-node");
  const blob = await removeBackground(file, { output: { format: "image/png" } });
  return Buffer.from(await blob.arrayBuffer());
}

/** Encode with decreasing quality until the file fits the budget. */
async function encode(input, format, budget, maxEdge) {
  let q = format === "avif" ? 60 : 82;
  let buf;
  for (;;) {
    let s = sharp(input).resize({
      width: maxEdge,
      height: maxEdge,
      fit: "inside",
      withoutEnlargement: true,
    });
    s =
      format === "avif"
        ? s.avif({ quality: q, effort: 4 })
        : s.webp({ quality: q, alphaQuality: 90 });
    buf = await s.toBuffer();
    if (buf.length <= budget || q <= 35) break;
    q -= 7;
  }
  if (buf.length > budget) return { buf, over: true };
  return { buf, over: false };
}

async function processOne(asset, input, { transparent, source }) {
  const outBase = path.join(OUT, asset.name);
  await mkdir(path.dirname(outBase), { recursive: true });
  const budget = transparent ? BUDGET.cutout : BUDGET.photo;
  // Cut-outs are shown at most ~90vh; 1600px keeps them sharp and within budget.
  const maxEdge = transparent ? 1600 : 2400;

  let best = null;
  for (const edge of [maxEdge, Math.round(maxEdge * 0.75), Math.round(maxEdge * 0.6)]) {
    const webp = await encode(input, "webp", budget, edge);
    best = { webp, edge };
    if (!webp.over) break;
  }
  const avif = await encode(input, "avif", budget, best.edge);
  await writeFile(outBase + ".webp", best.webp.buf);
  await writeFile(outBase + ".avif", avif.buf);
  if (transparent) {
    const png = await sharp(input)
      .resize({ width: best.edge, height: best.edge, fit: "inside", withoutEnlargement: true })
      .png({ compressionLevel: 9, palette: true, quality: 85 })
      .toBuffer();
    await writeFile(outBase + ".png", png);
  }
  if (best.webp.over)
    warnings.push(
      `${asset.name}: ${(best.webp.buf.length / 1024) | 0}KB exceeds ${(budget / 1024) | 0}KB budget`,
    );

  const meta = await sharp(best.webp.buf).metadata();
  return {
    src: `/${asset.name}.webp`,
    width: meta.width,
    height: meta.height,
    transparent: !!transparent,
    ai_generated: !!asset.ai,
    placeholder:
      !!asset.ai && !asset.name.startsWith("hero/hero-") && !asset.name.startsWith("welcome/"),
    source: path.relative(ROOT, source),
    date: new Date().toISOString().slice(0, 10),
    ...(asset.needsConsent ? { needs_consent: true } : {}),
  };
}

async function cropSheet() {
  const sheet = path.join(ROOT, "references/thanika/head-sheet.png");
  if (!existsSync(sheet)) return {};
  const { data, info } = await sharp(sheet).greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const dark = (x, y) => data[y * w + x] < 245;
  const runs = (len, frac) => {
    const out = [];
    let start = null;
    for (let i = 0; i <= len; i++) {
      const v = i < len ? frac(i) : 0;
      if (v > 0.3 && start === null) start = i;
      if (v <= 0.3 && start !== null) {
        if (i - start > 50) out.push([start, i]);
        start = null;
      }
    }
    return out;
  };
  const cols = runs(w, (x) => {
    let n = 0,
      t = 0;
    for (let y = 0; y < h; y += 4) {
      t++;
      if (dark(x, y)) n++;
    }
    return n / t;
  });
  const rows = runs(h, (y) => {
    let n = 0,
      t = 0;
    for (let x = 0; x < w; x += 4) {
      t++;
      if (dark(x, y)) n++;
    }
    return n / t;
  });
  if (cols.length !== 3 || rows.length !== 2) {
    warnings.push(
      `head-sheet: expected a 3×2 grid, found ${cols.length}×${rows.length}; crops skipped`,
    );
    return {};
  }
  const names = [
    "face-front-neutral",
    "face-front-smile",
    "face-front-speaking",
    "face-34-left-smile",
    "face-profile-left",
    "face-34-right-smile",
  ];
  const result = {};
  let i = 0;
  for (const [y0, y1] of rows) {
    for (const [x0, x1] of cols) {
      const inset = 6;
      const buf = await sharp(sheet)
        .extract({
          left: x0 + inset,
          top: y0 + inset,
          width: x1 - x0 - inset * 2,
          height: y1 - y0 - inset * 2,
        })
        .toBuffer();
      result[`welcome/${names[i++]}`] = buf;
    }
  }
  return result;
}

async function main() {
  const manifest = {};
  const crops = await cropSheet();
  let processed = 0;

  for (const asset of ASSETS) {
    if (asset.fromSheet) {
      const buf = crops[asset.name];
      if (!buf) continue;
      manifest[asset.name] = await processOne(asset, buf, {
        transparent: false,
        source: path.join(ROOT, "references/thanika/head-sheet.png"),
      });
      processed++;
      continue;
    }
    const source = findSource(asset.name);
    if (!source) continue;
    let input = await readFile(source);
    if (asset.transparent) {
      const meta = await sharp(input).metadata();
      const hasAlpha = meta.hasAlpha && (await sharp(input).stats()).channels[3]?.min < 250;
      if (!hasAlpha) {
        const reviewPath = path.join(REVIEW, asset.name + ".png");
        if (
          existsSync(reviewPath) &&
          (await stat(reviewPath)).mtimeMs > (await stat(source)).mtimeMs
        ) {
          input = await readFile(reviewPath);
        } else {
          process.stdout.write(`  removing background: ${asset.name} … `);
          input = await removeBackground(source);
          await mkdir(path.dirname(reviewPath), { recursive: true });
          await writeFile(reviewPath, input);
          console.log("done (review copy in assets-src/_review/)");
        }
      }
    }
    manifest[asset.name] = await processOne(asset, input, {
      transparent: asset.transparent,
      source,
    });
    processed++;
  }

  await writeFile(path.join(OUT, "assets-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  await writeTodo(manifest);
  console.log(`✓ ${processed} assets processed, manifest written.`);
  for (const w of warnings) console.warn(`⚠ ${w}`);
}

async function writeTodo(manifest) {
  const rows = ASSETS.map((a) => {
    const done = manifest[a.name] ? "✅" : "⬜";
    const target = a.fromSheet ? `public/${a.name}.webp` : `assets-src/${a.name}.png|jpg`;
    const flags = [
      a.transparent ? "transparent" : "",
      a.ai ? "AI" : "real",
      a.needsConsent ? "**needs consent**" : "",
    ]
      .filter(Boolean)
      .join(", ");
    return `| ${done} | \`${target}\` | ${a.aspect ?? ""} | ${flags} | ${a.where} | ${a.prompt.replace(/\|/g, "/")} |`;
  });
  const md = `# Image to-do list

Generated by \`pnpm assets\`. Drop raw files into \`assets-src/\` using the target names, run \`pnpm assets\`,
and rows tick themselves. Real photographs always replace AI placeholders (see the shot list below).

| Done | Target | Aspect | Type | Where it appears | Google Flow prompt |
|---|---|---|---|---|---|
${rows.join("\n")}

## Rules
- Photos of MTC N. Thanika come only from \`references/thanika/\` and approved generated portraits. Never alter his face.
- Every image of him shows \`<AiLabel />\`. AI places are marked \`placeholder: true\` until a real photo replaces them.
- No recognisable faces of residents without consent, no shop names or logos, no party symbols.
- Budgets: cut-outs ≤ 200KB, photos ≤ 300KB (AVIF + WebP, max 2400px).

## Real-photo shot list (share with the office)
Landscape, phone camera on 1×, early morning or golden hour, no faces without consent:
1. Retteri lake at sunrise (wide), egrets close-up
2. Ornamental fish shops at dusk, close-ups of tanks
3. A typical Kolathur residential street with a morning kolam
4. A local bus stop with an MTC bus
5. Temple gopuram from the street (wide, no crowd faces)
6. Each civic issue type, as it actually looks in Kolathur (drains, roads, streetlights, garbage points)
7. His office exterior and the help desk
8. Before/after pairs of issues his team resolved (same angle)
`;
  await writeFile(path.join(ROOT, "docs", "ASSETS_TODO.md"), md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

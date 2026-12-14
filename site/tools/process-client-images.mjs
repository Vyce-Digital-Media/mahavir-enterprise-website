#!/usr/bin/env node
// Turns the client's photo folders into web-ready WebP files and links them to products.
//
// Usage (from site/):
//   unzip each client zip into one folder, then
//   node tools/process-client-images.mjs "<folder with the unzipped client images>"
//
// Product photos: files named "NN Name - Botanical name.jpg" inside a folder whose name
// contains the product group (Indian_Herb, Imported_Herb, Unani_Herb, Spice, Herbal_Oil,
// Natural_Mineral). Each is matched to a product in raw-materials.json by name, written to
// public/images/products/<id>-480.webp and -800.webp, and the product gets an `image` field.
//
// Section images: the known file names in SECTIONS below, written as -sm and -lg at full width.
// Run tools/remove-sparkle.py on the section PNGs first: it paints out the generator's
// sparkle mark, so nothing is cropped (a right-side crop cut off the products).
//
// Prints every product without a photo and every photo without a product. Safe to re-run.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = process.argv[2];
if (!src) { console.error('Usage: node tools/process-client-images.mjs <folder>'); process.exit(1); }

const DATA = join(root, 'src/data/products/raw-materials.json');
const OUT_P = join(root, 'public/images/products');
const OUT_S = join(root, 'public/images/sections');

const GROUP_BY_FOLDER = [
  [/Indian_Herb/i, 'Indian Herbs'], [/Imported_Herb/i, 'Imported Herbs'], [/Unani_Herb/i, 'Unani Herbs'],
  [/Spice/i, 'Spices'], [/Herbal_Oil/i, 'Herbal Oils'], [/Natural_Mineral/i, 'Natural Minerals'],
];

// Section images: client file name -> output name. Later entries win when two folders hold the same name.
const SECTIONS = {
  'botanical-raw-materials.png': 'botanical-raw-materials',
  'powders-tea-cuts-tinctures.png': 'powders-tea-cuts-tinctures',
  'health-formulations.png': 'health-formulations',
  'clinically-studied-branded-ingredients.png': 'branded-ingredients',
  'co2-extracts-oleoresins.png': 'co2-extracts-oleoresins',
  'rnd-custom-formulations.png': 'rnd-card',
  'rnd-custom-formulation-technical-support.png': 'rnd-technical-support',
  // 14 Dec round: misty forest (replaces forest-area.jpeg), hero collage, sustainability and R&D photos.
  'download 6.jpg': 'forest-area',
  'Mahavir_Herb_Collage_Arch.jpeg': 'hero-collage',
  'Medicinal_Food_Forest_With_Sign_Graded 1.jpg': 'forest-path',
  'PHOTO-2026-12-14-15-28-37.jpg': 'people-harvest',
  'Mahavir_Botanical_RnD_Lab_Realistic_B.jpg': 'rnd-lab',
};
// Two different debittered images share a file name: the wide one is used, the square spare is skipped.
const DEBITTERED = 'debittered-phytochemicals.png';

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const loose = (s) => norm(s.replace(/\([^)]*\)/g, ''));
// Spelling differences between the client's file names and the site's product names.
const ALIASES = { khasvado: 'khusvado' };

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === '__MACOSX') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p)); else out.push(p);
  }
  return out;
}

const products = JSON.parse(await readFile(DATA, 'utf8'));
const files = await walk(src);
await mkdir(OUT_P, { recursive: true });
await mkdir(OUT_S, { recursive: true });

const unused = [];
const seen = new Set();
let done = 0;
for (const f of files) {
  const name = basename(f);
  if (!/\.(jpe?g|png)$/i.test(name)) continue;

  if (SECTIONS[name] || name === DEBITTERED) {
    const img = sharp(f);
    const { width, height } = await img.metadata();
    let out = SECTIONS[name];
    if (name === DEBITTERED) {
      if (width === height) { console.log(`skipped  ${name} (square spare, not used)`); continue; }
      out = 'debittered-phytochemicals';
    }
    const w = width, h = height;
    // Two sizes per image: -sm (640 wide) and -lg (up to 1200 wide).
    for (const [suffix, tw] of [['sm', 640], ['lg', Math.min(1200, w)]]) {
      await sharp(f).extract({ left: 0, top: 0, width: w, height: h }).resize({ width: tw })
        .webp({ quality: 74 }).toFile(join(OUT_S, `${out}-${suffix}.webp`));
    }
    console.log(`section  ${name} -> ${out} (${w}x${h})`);
    continue;
  }

  const m = name.match(/^\d+\s+(.+)\s+-\s+(.+?)\.(jpe?g|png)$/i);
  const group = GROUP_BY_FOLDER.find(([re]) => re.test(f))?.[1];
  if (!m || !group) { unused.push(f); continue; }
  const fileName = m[1].replace(/\s+Extract$/i, '').replace(/\s+-\s+/g, ' / ');
  const key = ALIASES[norm(fileName)] ?? norm(fileName);
  const inGroup = products.filter((p) => p.group === group);
  const p = inGroup.find((x) => norm(x.name) === key) ?? inGroup.find((x) => loose(x.name) === loose(fileName));
  if (!p) { unused.push(f); continue; }
  if (seen.has(p.id)) { console.warn(`duplicate photo for ${p.id}: ${name}`); continue; }
  seen.add(p.id);
  for (const tw of [480, 800]) {
    await sharp(f).resize({ width: tw, height: Math.round(tw * 3 / 4), fit: 'cover' })
      .webp({ quality: 72 }).toFile(join(OUT_P, `${p.id}-${tw}.webp`));
  }
  p.image = `/images/products/${p.id}`;
  done++;
}

await writeFile(DATA, JSON.stringify(products, null, 1) + '\n');
const missing = products.filter((p) => !p.image);
console.log(`\n${done} product photos written. ${missing.length} products without a photo.`);
for (const p of missing) console.log(`  missing: ${p.group} / ${p.name}`);
for (const f of unused) console.log(`  unmatched file: ${f}`);

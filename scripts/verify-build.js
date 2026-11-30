/**
 * verify-build.js
 * Final pre-deploy checklist:
 *   - all required files present
 *   - image paths in JSON resolve to real files (or are legitimately null)
 *   - clear summary of what's still missing before deploy
 *
 * Run via: npm run verify
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
let ok = true;
let warnCount = 0;

function fail(msg) { console.error('  ✗ ' + msg); ok = false; }
function warn(msg) { console.warn ('  ⚠ ' + msg); warnCount++; }
function pass(msg) { console.log  ('  ✓ ' + msg); }

/* ── 1. Required files ────────────────────────────────────── */
const requiredFiles = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'netlify.toml',
  'package.json',
  'tailwind.config.js',
  'postcss.config.js',
  'css/tailwind.css',
  'css/style.css',        /* must be built first */
  'js/renderer.js',
  'js/script.js',
  'js/data.js',           /* must be built first */
  'data/site.json',
  'data/menu.json',
  'assets/icons/favicon.svg',
  'assets/icons/site.webmanifest',
];

console.log('\n── Required files ──\n');
requiredFiles.forEach((f) => {
  fs.existsSync(path.join(ROOT, f)) ? pass(f) : fail('Missing: ' + f);
});

/* ── 2. Load data ────────────────────────────────────────── */
let site, menu;
try {
  site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));
  menu = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu.json'), 'utf8'));
} catch (e) {
  fail('Could not parse JSON: ' + e.message);
  console.error('\n❌  Verification failed.\n');
  process.exit(1);
}

/* ── 3. Check images ─────────────────────────────────────── */
/* Returns true if file exists, warns if not, null-safe */
function checkImage(name, image) {
  if (image === null || image === undefined || image === '') {
    warn(name + ' → no image (emoji placeholder will show)');
    return false;
  }
  const full = path.join(ROOT, image);
  if (fs.existsSync(full)) {
    pass(name + ' → ' + image);
    return true;
  }
  warn(name + ' → ' + image + ' [file not found]');
  return false;
}

console.log('\n── Hero image ──\n');
checkImage('Hero', site.hero.image);

console.log('\n── About image ──\n');
checkImage('About', site.sections.about.image);

console.log('\n── Gallery images ──\n');
site.gallery.forEach((g) => checkImage(g.alt, g.src));

console.log('\n── Menu item images ──\n');
menu.items.forEach((i) => checkImage(i.name, i.image));

/* ── 4. Contact info status ───────────────────────────────── */
console.log('\n── Contact info (from site.json) ──\n');
const c = site.contact;
['phone', 'whatsapp', 'address', 'openingHours', 'mapsEmbedUrl'].forEach((k) => {
  const v = c[k];
  if (v) pass(k + ' is set');
  else  warn(k + ' is null — placeholder shows on site');
});

/* ── 5. Summary ──────────────────────────────────────────── */
console.log('\n' + '─'.repeat(50));

if (!ok) {
  console.error('❌  VERIFICATION FAILED — fix errors marked ✗ above.\n');
  process.exit(1);
}

if (warnCount === 0) {
  console.log('✅  Build fully verified — everything ready. Deploy to Netlify.\n');
} else {
  console.log('✅  Build verified. ' + warnCount + ' warning(s) — site will still work.\n');
}

console.log('Before going live:\n');
console.log('  1. Replace YOUR_DOMAIN in sitemap.xml + seo.canonical in site.json');
console.log('  2. Add photos for items showing emoji placeholders');
console.log('  3. Fill contact.phone / contact.whatsapp in data/site.json');
console.log('  4. Run: npm run build\n');
process.exit(0);

/**
 * validate-json.js
 * Parses both data JSON files and reports structural problems.
 * Run via: npm run check:json
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
let ok     = true;

function fail(msg) {
  console.error('  ✗', msg);
  ok = false;
}

function pass(msg) {
  console.log('  ✓', msg);
}

/* ── Load files ──────────────────────────────────────────── */
function loadJson(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) { fail(`Missing file: ${relPath}`); return null; }
  try {
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    pass(`Parsed ${relPath}`);
    return data;
  } catch (e) {
    fail(`JSON syntax error in ${relPath}: ${e.message}`);
    return null;
  }
}

/* ── Validate site.json ──────────────────────────────────── */
function validateSite(site) {
  const required = [
    ['brand.name',         site?.brand?.name],
    ['brand.fullName',     site?.brand?.fullName],
    ['seo.title',          site?.seo?.title],
    ['seo.description',    site?.seo?.description],
    ['hero.headline',      site?.hero?.headline],
    ['hero.primaryCta',    site?.hero?.primaryCta],
    ['sections.popular',   site?.sections?.popular],
    ['sections.menu',      site?.sections?.menu],
    ['sections.about',     site?.sections?.about],
    ['nav',                site?.nav],
    ['gallery',            site?.gallery],
    ['contact',            site?.contact],
  ];
  required.forEach(([key, val]) => {
    if (val === undefined || val === null) {
      fail(`site.json missing required key: ${key}`);
    }
  });
  if (site?.nav && !Array.isArray(site.nav)) fail('site.json: nav must be array');
  if (site?.gallery && !Array.isArray(site.gallery)) fail('site.json: gallery must be array');
  pass('site.json structure OK');
}

/* ── Validate menu.json ──────────────────────────────────── */
function validateMenu(menu) {
  if (!Array.isArray(menu?.categories)) { fail('menu.json: categories must be array'); return; }
  if (!Array.isArray(menu?.items))      { fail('menu.json: items must be array'); return; }

  const catIds = new Set(menu.categories.map((c) => c.id));
  let itemErrors = 0;

  menu.items.forEach((item, i) => {
    const prefix = `menu.json item[${i}] "${item.name}"`;
    if (!item.id)       { fail(`${prefix}: missing id`);        itemErrors++; }
    if (!item.name)     { fail(`${prefix}: missing name`);      itemErrors++; }
    if (!item.category) { fail(`${prefix}: missing category`);  itemErrors++; }
    if (!catIds.has(item.category)) {
      fail(`${prefix}: category "${item.category}" not in categories list`);
      itemErrors++;
    }
    /* image may be null — renderer uses emoji fallback */
    if (item.image === undefined) { fail(`${prefix}: "image" key missing (use null if no photo yet)`); itemErrors++; }
  });

  if (itemErrors === 0) pass(`menu.json — all ${menu.items.length} items valid`);
  pass(`menu.json — ${menu.categories.length} categories, ${menu.items.length} items`);
}

/* ── Run ─────────────────────────────────────────────────── */
console.log('\nValidating JSON data files...\n');
const site = loadJson('data/site.json');
const menu = loadJson('data/menu.json');
if (site) validateSite(site);
if (menu) validateMenu(menu);

console.log('');
if (ok) {
  console.log('✅  All JSON checks passed.\n');
  process.exit(0);
} else {
  console.error('❌  JSON validation failed — fix the errors above.\n');
  process.exit(1);
}

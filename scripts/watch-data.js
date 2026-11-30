/**
 * watch-data.js
 * Watches data/*.json and rebuilds js/data.js on change.
 * Run via: npm run watch:data
 */

'use strict';

const fs   = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT  = path.join(__dirname, '..');
const files = [
  path.join(ROOT, 'data/site.json'),
  path.join(ROOT, 'data/menu.json'),
];

console.log('Watching data/*.json for changes…');

files.forEach((f) => {
  fs.watchFile(f, { interval: 500 }, () => {
    console.log(`\nChange detected: ${path.basename(f)}`);
    try {
      execSync('node scripts/build-data.js', { cwd: ROOT, stdio: 'inherit' });
    } catch (e) {
      console.error('Rebuild failed (likely invalid JSON).');
    }
  });
});

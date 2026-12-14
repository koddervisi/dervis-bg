import assert from 'node:assert/strict';
import {
  buildExportFilename,
  computeCoverRect,
  formatResolutionBadge,
  sanitizeFilenameStem,
} from './exportHelpers.ts';

// Turkish transliteration & filename sanitization
assert.equal(sanitizeFilenameStem('Ürün Fotoğrafı (Şubat).JPG'), 'urun-fotografi-subat');
assert.equal(sanitizeFilenameStem('   ...png'), 'gorsel');
assert.equal(buildExportFilename('Çiçek Portre.jpeg', 'png'), 'dervis-bg-cicek-portre-hd.png');
assert.equal(buildExportFilename('Stüdyo Kupa.png', 'jpeg'), 'dervis-bg-studyo-kupa-hd.jpg');
assert.equal(buildExportFilename('Saat.webp', 'webp'), 'dervis-bg-saat-hd.webp');

// Resolution badge tiers
assert.equal(formatResolutionBadge(2400, 3200), '2400 × 3200 px · Tam HD · 0 Filigran');
assert.equal(formatResolutionBadge(3840, 2160), '3840 × 2160 px · 4K UHD · 0 Filigran');
assert.equal(formatResolutionBadge(800, 600), '800 × 600 px · HD · 0 Filigran');

// Cover crop math preserves aspect ratio and covers target + overscan
const wideOnSquare = computeCoverRect(2000, 1000, 1000, 1000, 20);
assert.equal(wideOnSquare.height, 1040);
assert.equal(wideOnSquare.width, 2080);
assert.equal(wideOnSquare.x, -540);
assert.equal(wideOnSquare.y, -20);

console.log('exportHelpers.test.ts: all assertions passed');

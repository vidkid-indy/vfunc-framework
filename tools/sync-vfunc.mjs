// SPDX-License-Identifier: Apache-2.0
//
// Copies the vendored vfunc layer 1-3 dist files from a local vfunc repository into frontend/vendor/vfunc/.
// Usage: node tools/sync-vfunc.mjs <path-to-vfunc-repo>

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../', import.meta.url));
const targetDir = join(REPO, 'frontend', 'vendor', 'vfunc');

const FILES = [
  ['LICENSE', 'LICENSE'],
  ['layer1/css/vfunc.tokens.css', 'vfunc.tokens.css'],
  ['layer1/dist/vfunc.js', 'vfunc.js'],
  ['layer2/dist/vfunc-ui.css', 'vfunc-ui.css'],
  ['layer2/dist/vfunc-ui.js', 'vfunc-ui.js'],
  ['layer2/dist/vfunc-ui-data.js', 'vfunc-ui-data.js'],
  ['layer2/dist/vfunc-ui.locale.ko.js', 'vfunc-ui.locale.ko.js'],
  ['layer2/dist/vfunc-editor-sun.js', 'vfunc-editor-sun.js'],
  ['layer3/dist/vfunc-class.css', 'vfunc-class.css'],
  ['layer3/dist/vfunc-class.js', 'vfunc-class.js'],
  ['layer3/dist/vfunc-class-auth.js', 'vfunc-class-auth.js'],
  ['layer3/dist/vfunc-class-data.js', 'vfunc-class-data.js'],
  ['layer3/dist/vfunc-class.locale.ko.js', 'vfunc-class.locale.ko.js'],
  ['layer3/dist/vfunc-class-thirdparty.js', 'vfunc-class-thirdparty.js']
];

const sourceArg = process.argv[2];
if (!sourceArg) {
  console.error('Usage: node tools/sync-vfunc.mjs <path-to-vfunc-repo>');
  process.exit(1);
}

const sourceRoot = resolve(sourceArg);
mkdirSync(targetDir, { recursive: true });

for (const [srcRel, dstName] of FILES) {
  const src = join(sourceRoot, srcRel);
  if (!existsSync(src)) {
    console.error('Missing source file: ' + src);
    process.exit(1);
  }
  copyFileSync(src, join(targetDir, dstName));
  console.log('Copied ' + dstName);
}

console.log('Synced ' + FILES.length + ' files into frontend/vendor/vfunc/.');

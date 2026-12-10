// SPDX-License-Identifier: Apache-2.0
//
// Cross-platform runner for running all frontend E2E tests against the real backend (VF_BACKEND=1).

import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const e2eDir = join(REPO, 'frontend', 'test', 'e2e');
const files = readdirSync(e2eDir)
  .filter((name) => name.endsWith('.e2e.js'))
  .sort()
  .map((name) => join(e2eDir, name));

const result = spawnSync(
  process.execPath,
  ['--test', '--test-concurrency=1', ...files],
  {
    cwd: REPO,
    env: Object.assign({}, process.env, { VF_BACKEND: '1' }),
    stdio: 'inherit'
  }
);

process.exit(result.status ?? 1);

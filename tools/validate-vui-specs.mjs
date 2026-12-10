// SPDX-License-Identifier: Apache-2.0
//
// Validates docs/vui-specs/SCR_*.json against SCHEMA.md, Rule 17/21/26 (no legacy vf.ui.*, no CSS
// class selectors, referential integrity), and cross-checks:
//   - frontend/js/api/routes.js   (method + path)
//   - backend/.../api/Calls.java  (method + path + access)
//   - frontend/js/app/programs.js (menu_registration.program_id)
// Supports mock-first workflows via meta.status and backend_apis[].status:
//   PLANNED      spec-only (routes.js & Calls.java optional)
//   MOCK_ONLY    front-end mock-first (must match routes.js; Calls.java optional)
//   IMPLEMENTED  full-stack (default; must match both routes.js and Calls.java)
//
// Usage: node tools/validate-vui-specs.mjs

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = fileURLToPath(new URL('../', import.meta.url));
const SPECS_DIR = join(REPO, 'docs', 'vui-specs');
const ROUTES_FILE = join(REPO, 'frontend', 'js', 'api', 'routes.js');
const PROGRAMS_FILE = join(REPO, 'frontend', 'js', 'app', 'programs.js');
const CALLS_FILE = join(REPO, 'backend', 'src', 'main', 'java', 'vfunc', 'simplebackend', 'api', 'Calls.java');

export const ALLOWED_TEMPLATES = new Set([
  'VDashboardForm',
  'VSearchGridForm',
  'VSearchGridGridForm',
  'VSearchGridChartForm',
  'VSearchBodyForm',
  'VTreeMasterForm',
  'VMultiBodyForm',
  'VSingleBodyForm',
  'VLoginForm',
  'CUSTOM'
]);

export const ALLOWED_ACCESS = new Set(['PUBLIC', 'USER', 'ADMIN_OR_DEV', 'ADMIN']);
export const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
export const ALLOWED_STATUS = new Set(['PLANNED', 'MOCK_ONLY', 'IMPLEMENTED']);
const CLASS_SELECTOR_RE = /(?:^|[\s>+~,(])\.[a-zA-Z_-][\w-]*/;

export function parseCallsJava(source) {
  const map = new Map();
  const re = /new\s+Call\(\s*"([^"]+)"\s*,\s*HttpMethod\.([A-Z]+)\s*,\s*"([^"]+)"\s*,\s*Access\.([A-Z_]+)\s*\)/g;
  let m;
  while ((m = re.exec(source))) {
    map.set(m[1], { method: m[2], path: m[3], access: m[4] });
  }
  return map;
}

export async function loadProjectContext() {
  let routes = null;
  if (existsSync(ROUTES_FILE)) {
    const mod = await import(pathToFileURL(ROUTES_FILE).href);
    routes = mod.routes || mod.ROUTES || null;
  }
  let programs = null;
  if (existsSync(PROGRAMS_FILE)) {
    const mod = await import(pathToFileURL(PROGRAMS_FILE).href);
    programs = Array.isArray(mod.PROGRAMS) ? new Set(mod.PROGRAMS) : null;
  }
  let calls = null;
  if (existsSync(CALLS_FILE)) {
    calls = parseCallsJava(readFileSync(CALLS_FILE, 'utf8'));
  }
  return { routes, programs, calls };
}

export function validateSpec(file, spec, ctx = {}) {
  const errors = [];
  const notes = [];
  const stats = { PLANNED: 0, MOCK_ONLY: 0, IMPLEMENTED: 0 };
  const prefix = file + ': ';

  for (const key of ['screen_id', 'screen_code', 'screen_name']) {
    if (typeof spec[key] !== 'string' || !spec[key].trim()) {
      errors.push(prefix + 'missing or empty string field "' + key + '"');
    }
  }
  if (spec.screen_id && file !== spec.screen_id + '.json') {
    errors.push(prefix + 'filename must match screen_id ("' + spec.screen_id + '.json")');
  }

  let screenStatus = 'IMPLEMENTED';
  if (!spec.meta || typeof spec.meta !== 'object') {
    errors.push(prefix + 'missing "meta" object');
  } else if (spec.meta.status !== undefined) {
    if (!ALLOWED_STATUS.has(spec.meta.status)) {
      errors.push(prefix + 'invalid meta.status "' + spec.meta.status + '"');
    } else {
      screenStatus = spec.meta.status;
    }
  }

  if (!spec.layout || typeof spec.layout !== 'object') {
    errors.push(prefix + 'missing "layout" object');
  } else if (!ALLOWED_TEMPLATES.has(spec.layout.base_template)) {
    errors.push(prefix + 'unsupported layout.base_template "' + spec.layout.base_template + '"');
  }

  if (!Array.isArray(spec.roles_permitted) || spec.roles_permitted.length === 0) {
    errors.push(prefix + '"roles_permitted" must be a non-empty array');
  }

  if (spec.menu_registration !== null && typeof spec.menu_registration !== 'object') {
    errors.push(prefix + '"menu_registration" must be an object or null');
  } else if (spec.menu_registration && ctx.programs && screenStatus !== 'PLANNED') {
    const pid = spec.menu_registration.program_id;
    if (typeof pid !== 'string' || !ctx.programs.has(pid)) {
      errors.push(prefix + 'menu_registration.program_id "' + pid + '" is not registered in frontend/js/app/programs.js');
    }
  }

  for (const arrKey of ['backend_apis', 'ui_elements', 'validation_rules', 'functional_event_rules', 'test_scenarios']) {
    if (!Array.isArray(spec[arrKey])) {
      errors.push(prefix + '"' + arrKey + '" must be an array');
    }
  }

  const apiIds = new Set();
  if (Array.isArray(spec.backend_apis)) {
    for (const api of spec.backend_apis) {
      if (!api.api_id || typeof api.api_id !== 'string') {
        errors.push(prefix + 'backend_apis entry missing string "api_id"');
      } else if (apiIds.has(api.api_id)) {
        errors.push(prefix + 'duplicate api_id "' + api.api_id + '"');
      } else {
        apiIds.add(api.api_id);
      }

      if (!ALLOWED_METHODS.has(api.method)) {
        errors.push(prefix + 'api ' + api.api_id + ' has invalid method "' + api.method + '"');
      }
      if (!ALLOWED_ACCESS.has(api.access)) {
        errors.push(prefix + 'api ' + api.api_id + ' has invalid access "' + api.access + '"');
      }
      if (!api.route_key || typeof api.route_key !== 'string') {
        errors.push(prefix + 'api ' + api.api_id + ' missing "route_key"');
      }

      const apiStatus = api.status || screenStatus || 'IMPLEMENTED';
      if (!ALLOWED_STATUS.has(apiStatus)) {
        errors.push(prefix + 'api ' + api.api_id + ' has invalid status "' + apiStatus + '"');
        continue;
      }
      stats[apiStatus] += 1;

      if (apiStatus === 'PLANNED') {
        notes.push(prefix + 'api ' + api.api_id + ' (' + api.route_key + ') is PLANNED');
        continue;
      }

      // Both MOCK_ONLY and IMPLEMENTED must exist and match frontend/js/api/routes.js
      if (ctx.routes && api.route_key) {
        const entry = ctx.routes[api.route_key];
        if (!entry) {
          errors.push(prefix + 'api ' + api.api_id + ' route_key "' + api.route_key + '" not found in frontend/js/api/routes.js');
        } else {
          const [rMethod, rPath] = entry;
          const expectedPath = '/api' + rPath;
          if (rMethod !== api.method || expectedPath !== api.url) {
            errors.push(
              prefix + 'api ' + api.api_id + ' (' + api.method + ' ' + api.url + ') does not match routes.js["' +
              api.route_key + '"] (' + rMethod + ' ' + expectedPath + ')'
            );
          }
        }
      }

      // Calls.java check: required for IMPLEMENTED; optional (validated if present) for MOCK_ONLY
      if (ctx.calls && api.route_key) {
        const call = ctx.calls.get(api.route_key);
        if (!call) {
          if (apiStatus === 'IMPLEMENTED') {
            errors.push(prefix + 'api ' + api.api_id + ' route_key "' + api.route_key + '" not found in backend Calls.java');
          } else {
            notes.push(prefix + 'api ' + api.api_id + ' (' + api.route_key + ') is MOCK_ONLY (not yet in Calls.java)');
          }
        } else {
          if (call.method !== api.method || call.path !== api.url || call.access !== api.access) {
            errors.push(
              prefix + 'api ' + api.api_id + ' (' + api.method + ' ' + api.url + ' [' + api.access + ']) does not match Calls.java ("' +
              api.route_key + '": ' + call.method + ' ' + call.path + ' [' + call.access + '])'
            );
          }
        }
      }
    }
  }

  if (Array.isArray(spec.ui_elements)) {
    for (const el of spec.ui_elements) {
      if (typeof el.component_type === 'string' && el.component_type.startsWith('vf.ui.')) {
        errors.push(prefix + 'element ' + el.element_id + ' uses legacy component_type "' + el.component_type + '" (use real vf.* layer2/3 names)');
      }
    }
  }

  const badges = new Set();
  if (Array.isArray(spec.functional_event_rules)) {
    for (const rule of spec.functional_event_rules) {
      if (rule.badge_no) badges.add(rule.badge_no);
      if (typeof rule.trigger_element === 'string' && CLASS_SELECTOR_RE.test(rule.trigger_element)) {
        errors.push(prefix + 'event ' + rule.event_name + ' uses a CSS class selector in trigger_element ("' + rule.trigger_element + '")');
      }
      if (rule.target_api_id && !apiIds.has(rule.target_api_id)) {
        errors.push(prefix + 'event ' + rule.event_name + ' references unknown target_api_id "' + rule.target_api_id + '"');
      }
      if (Array.isArray(rule.target_api_ids)) {
        for (const id of rule.target_api_ids) {
          if (!apiIds.has(id)) {
            errors.push(prefix + 'event ' + rule.event_name + ' references unknown target_api_id "' + id + '"');
          }
        }
      }
    }
  }

  if (Array.isArray(spec.test_scenarios)) {
    for (const ts of spec.test_scenarios) {
      for (const b of ts.covers_badges || []) {
        if (!badges.has(b)) {
          errors.push(prefix + 'scenario ' + ts.scenario_id + ' covers unknown badge "' + b + '"');
        }
      }
      for (const step of ts.steps || []) {
        if (typeof step.selector === 'string' && CLASS_SELECTOR_RE.test(step.selector)) {
          errors.push(prefix + 'scenario ' + ts.scenario_id + ' uses a CSS class selector ("' + step.selector + '")');
        }
      }
    }
  }

  return { errors, notes, stats };
}

async function main() {
  const files = existsSync(SPECS_DIR)
    ? readdirSync(SPECS_DIR).filter((f) => /^SCR_.*\.json$/.test(f)).sort()
    : [];

  const ctx = await loadProjectContext();
  const allErrors = [];
  const allNotes = [];
  const totalStats = { PLANNED: 0, MOCK_ONLY: 0, IMPLEMENTED: 0 };

  for (const file of files) {
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(join(SPECS_DIR, file), 'utf8'));
    } catch (err) {
      allErrors.push(file + ': invalid JSON (' + err.message + ')');
      continue;
    }
    const res = validateSpec(file, parsed, ctx);
    allErrors.push(...res.errors);
    allNotes.push(...res.notes);
    totalStats.PLANNED += res.stats.PLANNED;
    totalStats.MOCK_ONLY += res.stats.MOCK_ONLY;
    totalStats.IMPLEMENTED += res.stats.IMPLEMENTED;
  }

  for (const n of allNotes) console.log('note  ' + n);

  if (allErrors.length > 0) {
    for (const e of allErrors) console.error('ERROR ' + e);
    process.exit(1);
  }

  const totalApis = totalStats.IMPLEMENTED + totalStats.MOCK_ONLY + totalStats.PLANNED;
  console.log(
    'vui-specs OK (' + files.length + ' spec file' + (files.length === 1 ? '' : 's') +
    ', ' + totalApis + ' APIs: ' + totalStats.IMPLEMENTED + ' IMPLEMENTED, ' +
    totalStats.MOCK_ONLY + ' MOCK_ONLY, ' + totalStats.PLANNED + ' PLANNED).'
  );
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isCli) {
  await main();
}

// SPDX-License-Identifier: Apache-2.0
//
// Validates docs/vui-specs/SCR_*.json against SCHEMA.md, Rule 17/21 (no legacy vf.ui.*, no CSS class
// selectors), and cross-checks route_key + method + url against frontend/js/api/routes.js.
//
// Usage: node tools/validate-vui-specs.mjs

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = fileURLToPath(new URL('../', import.meta.url));
const SPECS_DIR = join(REPO, 'docs', 'vui-specs');
const ROUTES_FILE = join(REPO, 'frontend', 'js', 'api', 'routes.js');

const ALLOWED_TEMPLATES = new Set([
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

const ALLOWED_ACCESS = new Set(['PUBLIC', 'USER', 'ADMIN_OR_DEV', 'ADMIN']);
const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
const CLASS_SELECTOR_RE = /(?:^|[\s>+~,(])\.[a-zA-Z_-][\w-]*/;

async function loadRoutes() {
  if (!existsSync(ROUTES_FILE)) return null;
  const mod = await import(pathToFileURL(ROUTES_FILE).href);
  return mod.ROUTES || null;
}

function validateSpec(file, spec, routes) {
  const errors = [];
  const prefix = file + ': ';

  const requiredStrings = ['screen_id', 'screen_code', 'screen_name'];
  for (const key of requiredStrings) {
    if (typeof spec[key] !== 'string' || !spec[key].trim()) {
      errors.push(prefix + 'missing or empty string field "' + key + '"');
    }
  }
  if (spec.screen_id && file !== spec.screen_id + '.json') {
    errors.push(prefix + 'filename must match screen_id ("' + spec.screen_id + '.json")');
  }

  if (!spec.meta || typeof spec.meta !== 'object') {
    errors.push(prefix + 'missing "meta" object');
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
  }

  for (const arrKey of ['backend_apis', 'ui_elements', 'validation_rules', 'functional_event_rules', 'test_scenarios']) {
    if (!Array.isArray(spec[arrKey])) {
      errors.push(prefix + '"' + arrKey + '" must be an array');
    }
  }

  if (Array.isArray(spec.backend_apis)) {
    for (const api of spec.backend_apis) {
      if (!ALLOWED_METHODS.has(api.method)) {
        errors.push(prefix + 'api ' + api.api_id + ' has invalid method "' + api.method + '"');
      }
      if (!ALLOWED_ACCESS.has(api.access)) {
        errors.push(prefix + 'api ' + api.api_id + ' has invalid access "' + api.access + '"');
      }
      if (routes && api.route_key && routes[api.route_key]) {
        const [rMethod, rPath] = routes[api.route_key];
        const expectedPath = '/api' + rPath;
        if (rMethod !== api.method || expectedPath !== api.url) {
          errors.push(
            prefix + 'api ' + api.api_id + ' (' + api.method + ' ' + api.url + ') does not match routes.js["' +
            api.route_key + '"] (' + rMethod + ' ' + expectedPath + ')'
          );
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

  if (Array.isArray(spec.functional_event_rules)) {
    for (const rule of spec.functional_event_rules) {
      if (typeof rule.trigger_element === 'string' && CLASS_SELECTOR_RE.test(rule.trigger_element)) {
        errors.push(prefix + 'event ' + rule.event_name + ' uses a CSS class selector in trigger_element ("' + rule.trigger_element + '")');
      }
    }
  }

  if (Array.isArray(spec.test_scenarios)) {
    for (const ts of spec.test_scenarios) {
      for (const step of ts.steps || []) {
        if (typeof step.selector === 'string' && CLASS_SELECTOR_RE.test(step.selector)) {
          errors.push(prefix + 'scenario ' + ts.scenario_id + ' uses a CSS class selector ("' + step.selector + '")');
        }
      }
    }
  }

  return errors;
}

const files = existsSync(SPECS_DIR)
  ? readdirSync(SPECS_DIR).filter((f) => /^SCR_.*\.json$/.test(f)).sort()
  : [];

const routes = await loadRoutes();
const allErrors = [];

for (const file of files) {
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(join(SPECS_DIR, file), 'utf8'));
  } catch (err) {
    allErrors.push(file + ': invalid JSON (' + err.message + ')');
    continue;
  }
  allErrors.push(...validateSpec(file, parsed, routes));
}

if (allErrors.length > 0) {
  for (const e of allErrors) console.error('ERROR ' + e);
  process.exit(1);
}

console.log('vui-specs OK (' + files.length + ' spec file' + (files.length === 1 ? '' : 's') + ' checked).');

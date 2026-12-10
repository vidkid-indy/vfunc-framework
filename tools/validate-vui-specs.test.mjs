// SPDX-License-Identifier: Apache-2.0
//
// Unit tests for tools/validate-vui-specs.mjs (schema, Rule 17/21/26, 3-way contract, mock-first lifecycle).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCallsJava, validateSpec } from './validate-vui-specs.mjs';

const CTX = {
  routes: {
    'users.search': ['GET', '/users'],
    'users.draft': ['POST', '/users/draft']
  },
  programs: new Set(['UserManageForm']),
  calls: parseCallsJava(`
    new Call("users.search", HttpMethod.GET, "/api/users", Access.ADMIN),
  `)
};

function baseSpec(overrides = {}) {
  return Object.assign({
    screen_id: 'SCR_ADM_02',
    screen_code: 'ADM_USR_01',
    screen_name: '사용자 관리',
    meta: { module: 'ADMIN', author: 'team', version: '1.0', updated_at: '2026-12-10', status: 'IMPLEMENTED' },
    layout: { base_template: 'VSearchGridForm', search_bar: true, master_content: 'GRID', detail_content: null, orientation: null },
    roles_permitted: ['R_ADMIN'],
    menu_registration: { menu_id: 'M_USERS', parent_menu_id: 'M_ADMIN', menu_name: '사용자 관리', program_id: 'UserManageForm', sort_order: 2, role_grants: [] },
    backend_apis: [
      { api_id: 'API_USR_01', route_key: 'users.search', name: 'Search users', method: 'GET', url: '/api/users', access: 'ADMIN', status: 'IMPLEMENTED', related_table: 'tb_users', request_fields: [], response_fields: [] }
    ],
    ui_elements: [
      { element_no: 1, element_id: 'EL_01', name: 'Grid', component_type: 'vf.VGrid' }
    ],
    validation_rules: [],
    functional_event_rules: [
      { badge_no: '①', event_name: 'ON_SEARCH', trigger_element: '[data-action="search"]', action_type: 'API_CALL', target_api_id: 'API_USR_01' }
    ],
    test_scenarios: [
      { scenario_id: 'TS_01', name: 'Search', covers_badges: ['①'], steps: [{ action: 'CLICK', selector: '[data-action="search"]' }] }
    ]
  }, overrides);
}

test('valid IMPLEMENTED spec passes 3-way check', () => {
  const res = validateSpec('SCR_ADM_02.json', baseSpec(), CTX);
  assert.deepEqual(res.errors, []);
  assert.equal(res.stats.IMPLEMENTED, 1);
});

test('MOCK_ONLY API passes when present in routes.js even if missing in Calls.java', () => {
  const spec = baseSpec({
    backend_apis: [
      { api_id: 'API_USR_02', route_key: 'users.draft', name: 'Draft', method: 'POST', url: '/api/users/draft', access: 'ADMIN', status: 'MOCK_ONLY', related_table: 'tb_users', request_fields: [], response_fields: [] }
    ],
    functional_event_rules: [
      { badge_no: '①', event_name: 'ON_DRAFT', trigger_element: '[data-action="draft"]', action_type: 'API_CALL', target_api_id: 'API_USR_02' }
    ]
  });
  const res = validateSpec('SCR_ADM_02.json', spec, CTX);
  assert.deepEqual(res.errors, []);
  assert.equal(res.stats.MOCK_ONLY, 1);
  assert.equal(res.notes.length, 1);
});

test('PLANNED API passes without being in routes.js or Calls.java', () => {
  const spec = baseSpec({
    meta: { module: 'ADMIN', author: 'team', version: '1.0', updated_at: '2026-12-10', status: 'PLANNED' },
    menu_registration: { menu_id: 'M_NEW', parent_menu_id: 'M_ADMIN', menu_name: '신규', program_id: 'FutureForm', sort_order: 9, role_grants: [] },
    backend_apis: [
      { api_id: 'API_NEW_01', route_key: 'future.list', name: 'Future', method: 'GET', url: '/api/future', access: 'ADMIN', status: 'PLANNED', related_table: 'tb_future', request_fields: [], response_fields: [] }
    ],
    functional_event_rules: [
      { badge_no: '①', event_name: 'ON_LOAD', trigger_element: '[data-ref="grid"]', action_type: 'API_CALL', target_api_id: 'API_NEW_01' }
    ]
  });
  const res = validateSpec('SCR_ADM_02.json', spec, CTX);
  assert.deepEqual(res.errors, []);
  assert.equal(res.stats.PLANNED, 1);
});

test('rejects access mismatch against Calls.java, legacy vf.ui.*, CSS class selectors, and broken refs', () => {
  const spec = baseSpec({
    menu_registration: { menu_id: 'M_X', parent_menu_id: 'M_ADMIN', menu_name: 'X', program_id: 'UnknownForm', sort_order: 1, role_grants: [] },
    backend_apis: [
      { api_id: 'API_USR_01', route_key: 'users.search', name: 'Search', method: 'GET', url: '/api/users', access: 'USER', status: 'IMPLEMENTED', related_table: 'tb_users', request_fields: [], response_fields: [] }
    ],
    ui_elements: [
      { element_no: 1, element_id: 'EL_01', name: 'Old', component_type: 'vf.ui.vsTable' }
    ],
    functional_event_rules: [
      { badge_no: '①', event_name: 'ON_BAD', trigger_element: '.btn-save', action_type: 'API_CALL', target_api_id: 'API_MISSING' }
    ],
    test_scenarios: [
      { scenario_id: 'TS_01', name: 'Bad', covers_badges: ['⑨'], steps: [{ action: 'CLICK', selector: '.vf-grid-row' }] }
    ]
  });
  const res = validateSpec('SCR_ADM_02.json', spec, CTX);
  assert.ok(res.errors.some((e) => e.includes('programs.js')));
  assert.ok(res.errors.some((e) => e.includes('Calls.java')));
  assert.ok(res.errors.some((e) => e.includes('vf.ui.vsTable')));
  assert.ok(res.errors.some((e) => e.includes('.btn-save')));
  assert.ok(res.errors.some((e) => e.includes('API_MISSING')));
  assert.ok(res.errors.some((e) => e.includes('unknown badge')));
  assert.ok(res.errors.some((e) => e.includes('.vf-grid-row')));
});

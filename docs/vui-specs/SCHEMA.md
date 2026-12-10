# VUI-Spec Schema (`SCR_*.json`)

Every screen specification file under `docs/vui-specs/` is named `SCR_<MODULE>_<NN>.json` (for example `SCR_ADM_02.json`) and follows this JSON structure.

## Top-Level Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `screen_id` | string | Yes | Unique screen identifier (`SCR_<MODULE>_<NN>`), matches filename |
| `screen_code` | string | Yes | Business code (e.g. `ADM_USR_01`) |
| `screen_name` | string | Yes | Display name of the screen |
| `meta` | object | Yes | `{ module, author, version, updated_at, status? }` (`status`: `"PLANNED"` \| `"MOCK_ONLY"` \| `"IMPLEMENTED"`, default `"IMPLEMENTED"`) |
| `layout` | object | Yes | `{ base_template, search_bar, master_content, detail_content, orientation }` |
| `roles_permitted` | string[] | Yes | Allowed roles (e.g. `["R_ADMIN"]`, `["PUBLIC"]`) |
| `menu_registration` | object\|null | Yes | Menu metadata (`menu_id`, `parent_menu_id`, `menu_name`, `program_id`, `sort_order`, `role_grants`) or `null` for non-menu screens |
| `backend_apis` | array | Yes | List of API definitions consumed by this screen |
| `ui_elements` | array | Yes | Ordered UI blocks (`element_no`, `element_id`, `name`, `component_type`, …) |
| `validation_rules` | array | Yes | Client/server validation rules (`field`, `condition`, `message`) |
| `functional_event_rules` | array | Yes | Event rules with `badge_no` (`①`, `②`, …), `event_name`, `trigger_element`, `action_type`, `target_api_id` / `target_modal_id` |
| `test_scenarios` | array | Yes | E2E scenarios (`scenario_id`, `name`, `covers_badges`, `steps`) |

## Allowed `layout.base_template` Values (`vfunc-class` 0.8.0+)

- `VDashboardForm`
- `VSearchGridForm`
- `VSearchGridGridForm`
- `VSearchGridChartForm`
- `VSearchBodyForm`
- `VTreeMasterForm`
- `VMultiBodyForm`
- `VSingleBodyForm`
- `VLoginForm`
- `CUSTOM` (only when no standard layer3 template fits; document the reason in `notes`)

## `backend_apis[]` Entry

```json
{
  "api_id": "API_USR_001",
  "route_key": "users.search",
  "name": "Search users",
  "method": "GET",
  "url": "/api/users",
  "access": "ADMIN",
  "status": "IMPLEMENTED",
  "related_table": "tb_users",
  "request_fields": [
    { "name": "keyword", "type": "string", "required": false, "source": "QUERY" }
  ],
  "response_fields": [
    { "name": "user_id", "type": "string", "source_column": "tb_users.user_id" }
  ]
}
```

- `access` must be one of `PUBLIC`, `USER`, `ADMIN_OR_DEV`, `ADMIN` (matching `backend/.../api/Calls.java`).
- `route_key` matches the dot-separated key in `frontend/js/api/routes.js` (e.g. `users.search`).
- `status` (optional, default `"IMPLEMENTED"`):
  - `"PLANNED"`: spec-only design; `routes.js` and `Calls.java` presence is not required yet.
  - `"MOCK_ONLY"`: front-end mock-first stage; must exist and match in `frontend/js/api/routes.js`, while `Calls.java` is optional (if already present in `Calls.java`, method/url/access are still checked).
  - `"IMPLEMENTED"`: full-stack complete; must exist and match in both `frontend/js/api/routes.js` and `backend/.../api/Calls.java`.

## Referential Integrity & Rules (Rules 17, 21, 26)

- `menu_registration.program_id` (when `meta.status !== "PLANNED"`) must exist in `PROGRAMS` (`frontend/js/app/programs.js`).
- `functional_event_rules[].target_api_id` (and `target_api_ids[]`) must reference an `api_id` declared in `backend_apis[]`.
- `test_scenarios[].covers_badges[]` must reference a `badge_no` declared in `functional_event_rules[]`.
- Use real `vfunc` layer2/layer3 names (`vf.VGrid`, `vf.VToolbar`, `vf.VModal`, `vf.VRecordForm`, `vf.VTransfer`, `vf.VAccordion`, `vf.VEditorSun`, `vf.vsInput`, `vf.vsSelect`, `vf.vsButton`, etc.). Do **not** use legacy `vf.ui.*` names.
- In `functional_event_rules` and `test_scenarios`, selectors must use `data-action`, `data-ref`, `id`, or ARIA roles (`[data-action="save"]`, `[data-ref="grid"]`, `[role="dialog"]`). CSS class selectors (`.btn-...`, `.vf-...`) are rejected by `tools/validate-vui-specs.mjs`.

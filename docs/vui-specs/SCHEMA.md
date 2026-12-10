# VUI-Spec Schema (`SCR_*.json`)

Every screen specification file under `docs/vui-specs/` is named `SCR_<MODULE>_<NN>.json` (for example `SCR_USR_01.json`) and follows this JSON structure.

## Top-Level Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `screen_id` | string | Yes | Unique screen identifier (`SCR_<MODULE>_<NN>`), matches filename |
| `screen_code` | string | Yes | Business code (e.g. `USR_MNG_01`) |
| `screen_name` | string | Yes | Display name of the screen |
| `meta` | object | Yes | `{ module, author, version, updated_at }` |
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
  "route_key": "users.list",
  "name": "Search users",
  "method": "GET",
  "url": "/api/users",
  "access": "ADMIN",
  "related_table": "tb_users",
  "request_fields": [
    { "name": "keyword", "type": "string", "required": false, "source": "QUERY" }
  ],
  "response_fields": [
    { "name": "userId", "type": "string", "source_column": "tb_users.user_id" }
  ]
}
```

- `access` must be one of `PUBLIC`, `USER`, `ADMIN_OR_DEV`, `ADMIN` (matching `backend/.../api/Calls.java`).
- `route_key` matches the dot-separated key in `frontend/js/api/routes.js` (e.g. `users.list`).

## Component & Selector Rules (Rules 17 & 21)

- Use real `vfunc` layer2/layer3 names (`vf.VGrid`, `vf.VToolbar`, `vf.VModal`, `vf.VRecordForm`, `vf.VTransfer`, `vf.VAccordion`, `vf.VEditorSun`, `vf.vsInput`, `vf.vsSelect`, `vf.vsButton`, etc.). Do **not** use legacy `vf.ui.*` names.
- In `functional_event_rules` and `test_scenarios`, selectors must use `data-action`, `data-ref`, `id`, or ARIA roles (`[data-action="save"]`, `[data-ref="grid"]`, `[role="dialog"]`). CSS class selectors (`.btn-...`, `.vf-...`) are rejected by `tools/validate-vui-specs.mjs`.

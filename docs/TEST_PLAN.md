# Test Plan

## Scope and honesty about what "testing" means right now

Sections 1-10 verify the architecture layer (data model, security,
navigation, declarative automation) — that hasn't changed. **Section 11 is
new**: the 16 Script Includes/Business Rules/Client Scripts now have real
logic (see `docs/ARCHITECTURE.md`), and `npm run build` type-checks clean,
but **none of it has been exercised against a live instance** — I don't
have browser/API access to your PDI, so nothing below has actually been
run. Treat every test in this document, including Section 11, as unrun
until you run it yourself.

Where a test hits the Table API, the `curl` command is ready to paste;
where it's a form interaction, steps are written for Classic UI (UI16).

The one piece of automation still genuinely unimplemented is the 4 Flow
Designer flows (still log-only) — see `docs/FUTURE_IMPROVEMENTS.md`. A
**Phase 3 Test Plan** section at the bottom tracks what to add once those
are wired — don't skip writing those tests just because they
can't be written yet.

---

## 1. Deployment & navigation

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-NAV-01 | App deploys cleanly | `npm run build` then `npm run deploy` | Both commands exit 0; no duplicate `$id` or schema-conflict errors |
| TC-NAV-02 | Application Menu appears | Open Application Navigator, search "Enterprise ITSM Banking" | Menu appears with all 18 modules, in the exact order listed in `docs/ARCHITECTURE.md` |
| TC-NAV-03 | Separators render correctly | Expand the menu | "Service Catalog", "Reports", "Administration" appear as non-clickable section separators, not links |
| TC-NAV-04 | Module role-scoping hides items | Log in as a user with only `x_1980074_enterpri.itil_user` | "Catalog Categories", "Catalog Items", "SLA Management", "Assignment Groups", "Notifications", "Dashboard", "Administration" are **not** visible (they require catalog_admin/manager/admin) |
| TC-NAV-05 | Classic UI renders (not Next Experience) | Open any module from the menu | List/form opens in Classic UI (UI16) chrome, not a Next Experience workspace |

## 2. Table schema & relationships

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-TAB-01 | All 13 custom tables exist | `sys_db_object` list, filter `name STARTSWITH x_1980074_enterpri_` | 13 rows (employee, dept, asgn_grp, category, cat_item, incident, problem, change, svc_req, kb, approval, sla, notif) |
| TC-TAB-02 | Task-extending tables inherit correctly | Open Incident form | `number`, `state`, `priority`, `assigned_to`, `short_description` fields present and functional (inherited from `task`) |
| TC-TAB-03 | Auto-numbering works | Create a new Incident / Change / Problem / Service Request and save | Number field auto-populates as `INC00010xx` / `CHG00010xx` / `PRB00010xx` / `REQ00010xx` respectively |
| TC-TAB-04 | Self-referencing hierarchy: Department | Create Dept A, then Dept B with `parent_dept = Dept A` | Reference saves correctly; Dept A does not require a parent |
| TC-TAB-05 | Self-referencing hierarchy: Catalog Category | Same pattern on `x_1980074_enterpri_category.parent` | Same as TC-TAB-04 |
| TC-TAB-06 | Cross-table reference: Catalog Item → Category | Create a Catalog Item, set `category` | Reference resolves and displays the category name, not a raw sys_id |
| TC-TAB-07 | Cross-table reference: Service Request → Catalog Item | Create a Service Request, set `catalog_item` | Reference resolves correctly |
| TC-TAB-08 | Known gap: `assignment_group` not linked to custom table | Open Incident form, check `assignment_group` reference qualifier | It resolves against native `sys_user_group`, **not** `x_1980074_enterpri_asgn_grp` — this is the documented gap in `docs/ER-DIAGRAM.md`/`docs/FUTURE_IMPROVEMENTS.md`, confirm it still reproduces before Phase 2 fixes it |

## 3. Security — roles & ACLs

Create (or reuse) one test user per role before running this section:
`test.itil`, `test.manager`, `test.catalogadmin`, `test.approver`,
`test.knowledgeadmin`, `test.readonly`, `test.admin`.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-SEC-01 | itil_user can create/read/write Incident | Log in as `test.itil`, create + edit an incident | Succeeds |
| TC-SEC-02 | itil_user cannot delete Incident | As `test.itil`, attempt to delete an incident record | Blocked — delete ACL is `admin`-only |
| TC-SEC-03 | readonly cannot write anywhere | As `test.readonly`, open any table this app defines and attempt an edit | Every write/create is blocked; read succeeds everywhere `readonly` is listed |
| TC-SEC-04 | catalog_admin required for Catalog Item write | As `test.itil` (not catalog_admin), attempt to edit a Catalog Item | Blocked. As `test.catalogadmin`, same edit succeeds |
| TC-SEC-05 | approver required for Approval write | As `test.itil`, attempt to edit an Approval record's `status` | Blocked. As `test.approver`, succeeds |
| TC-SEC-06 | manager inherits itil_user/catalog_admin/approver/knowledge_admin | As `test.manager` (no other roles granted), verify access to Incident (itil_user-scoped), Catalog Item (catalog_admin-scoped), Approval (approver-scoped), Knowledge Article (knowledge_admin-scoped) | All succeed — confirms `manager` role containment is deployed correctly |
| TC-SEC-07 | admin inherits everything | As `test.admin`, delete a record on every one of the 13 tables | All succeed |
| TC-SEC-08 | Table API respects the same ACLs | `curl` the Incident Table API as `test.readonly` attempting a POST | `curl -X POST ".../api/now/table/x_1980074_enterpri_incident" -u test.readonly:<pw> -H "Content-Type: application/json" -d '{"short_description":"test"}'` → request is rejected (403 / ACL failure), proving ACLs are enforced identically via REST, not just the UI |

## 4. Security — Data Policies (server-side enforcement)

These are the highest-value tests in this plan: they prove enforcement
survives going around the UI, which is the entire point of using Data
Policy instead of only UI Policy (see `docs/SECURITY.md`).

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-DP-01 | Incident resolution required (form) | Open an incident, set State = Resolved, leave `resolution_code`/`resolution_notes` blank, click Save | Save is blocked; both fields flagged mandatory |
| TC-DP-02 | Incident resolution required (API) | `curl -X PATCH ".../api/now/table/x_1980074_enterpri_incident/<sys_id>" -d '{"state":"6"}'` with no resolution fields set | Request fails with a mandatory-field error — proves the rule holds even bypassing the form entirely |
| TC-DP-03 | Incident closed protection | Set an incident's State = Closed, then attempt to edit `resolution_notes` (form and API) | Field is read-only in both cases |
| TC-DP-04 | Change planning required | Create a Change with `type = normal`, leave `backout_plan`/`implementation_plan`/`impact_assessment` blank, attempt save | Blocked, all three mandatory |
| TC-DP-05 | Change planning NOT required for Standard | Create a Change with `type = standard`, leave the same three fields blank | Save succeeds — proves the condition (`type=normal^ORtype=emergency`) correctly excludes Standard |
| TC-DP-06 | Change emergency governance | Create a Change with `type = emergency`, leave `risk`/`cab_required` unset | Blocked, both mandatory |
| TC-DP-07 | Service Request delivery required | Create a Service Request, set `catalog_item`, leave `delivery_address` blank | Blocked |
| TC-DP-08 | Service Request delivery NOT required without catalog item | Create a Service Request with `catalog_item` empty | `delivery_address` is optional — save succeeds |
| TC-DP-09 | Approval rejection justification | Set an Approval's `status = rejected` with `comments` blank | Blocked |
| TC-DP-10 | Employee terminated lockdown | Set an Employee's `status = terminated`, then attempt to change `manager` or `department` | Both fields read-only |
| TC-DP-11 | Mandatory/read-only never combined | Review each rule in `data-policies.now.ts` | No field/condition pair sets both `mandatory: true` and `readOnly: true` (build-time error if violated — confirm the app still builds) |

## 5. UI Policies (client-side experience layer)

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-UIP-01 | Show Resolution Fields | Open an incident, change State to Resolved | `resolution_code`/`resolution_notes`/`resolved_by` become visible without a page reload |
| TC-UIP-02 | Reverse if false | Change State back to In Progress | Fields hide again (`reverseIfFalse: true`) |
| TC-UIP-03 | Hide Backout Plan for Standard | Open a Change, set Type = Standard | `backout_plan` field hides |
| TC-UIP-04 | CAB Required for Emergency | Set Type = Emergency | `cab_required` becomes visible and mandatory on the client side |
| TC-UIP-05 | Show Delivery Fields | On a Service Request, select a Catalog Item | `delivery_address` becomes visible |

## 6. User Criteria

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-UC-01 | Records exist and are active | `user_criteria` list, filter `name` for the 7 role-based entries | All 7 present, `active = true` |
| TC-UC-02 | Admin bypass (documented platform behavior) | Log in as `test.admin`; note User Criteria cannot restrict admins by platform design | Not independently testable as a restriction — informational only, confirm you understand this before relying on User Criteria for admin-facing content later |
| TC-UC-03 | Not yet wired to a consumer | Check that no Catalog Item/Knowledge Article currently references these criteria | Expected — these are prepared for Phase 2 (Service Portal / catalog visibility), not yet consumed. Not a defect. |

## 7. Flow Designer

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-FLOW-01 | Incident Assignment Flow triggers | Create a new Incident | Flow Designer execution log shows the flow ran and the "Log incident assignment" action fired |
| TC-FLOW-02 | Approval Workflow Flow triggers | Create a new Service Request | Flow execution log shows the flow ran |
| TC-FLOW-03 | SLA Breach Notification Flow triggers | Update an existing Incident | Flow execution log shows the flow ran (fires on every update — expected until Phase 2 adds a real breach condition) |
| TC-FLOW-04 | Change CAB Approval Flow — condition-gated trigger | Update a Change with `cab_required = true` | Flow runs. Update a different Change with `cab_required = false` | Flow does **not** run — confirms the trigger condition (`cab_required=true`) is filtering correctly, not just logging on every update |

## 8. Email Notifications

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-NOTIF-01 | Incident Created notification configured | Create an incident with `assigned_to` set | Notification record exists in `sys_email` (or the instance's outbound email log) addressed to the assigned user |
| TC-NOTIF-02 | SLA Breach Warning importance flag | Inspect `notif_sla_breach_warning` record | `importance = high` is set |
| TC-NOTIF-03 | Change Approved notification | Update a Change's `state` (any update, since no scoped condition beyond `onRecordUpdate` exists yet) | Notification fires — expected broad trigger until Phase 2 narrows the condition to "just approved" |

## 9. Table API

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-API-01 | List endpoint, bounded query | `curl ".../api/now/table/x_1980074_enterpri_incident?sysparm_limit=5&sysparm_fields=number,state"` | Returns ≤5 records, only the two requested fields |
| TC-API-02 | Get by sys_id | `curl ".../api/now/table/x_1980074_enterpri_incident/<sys_id>"` | Returns the single record |
| TC-API-03 | Create via POST | See example in `docs/API.md` | Record created, subject to the same ACLs/Data Policies as the form |
| TC-API-04 | All 13 tables reachable | Repeat TC-API-01 against each table in `docs/API.md`'s endpoint table | Every endpoint responds (200), none return "web service access not allowed" |

## 10. Negative / security regression

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-NEG-01 | Cross-role privilege escalation attempt | As `test.itil`, attempt to grant yourself the `manager` role via the Table API against `sys_user_has_role` | Blocked by platform ACLs (out of this app's scope, but confirms the app hasn't accidentally loosened a platform ACL) |
| TC-NEG-02 | Data Policy cannot be skipped by `sysparm_input_display_value` tricks | Repeat TC-DP-02 with `sysparm_input_display_value=true` | Still blocked |
| TC-NEG-03 | Unauthenticated access | `curl` any Table API endpoint above with no credentials | 401 Unauthorized |

## 11. Business logic (Script Includes & Business Rules) — implemented, unrun

Setup required first: create at least one `sys_user_group` named identically
to an existing `x_1980074_enterpri_asgn_grp` record (e.g. both "Network
Support") — routing logic resolves groups by matching name (see
`docs/FUTURE_IMPROVEMENTS.md`), and will no-op with a `gs.warn()` in the
system log without a match.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| TC-BIZ-01 | Incident defaults applied on insert | Create an incident with only `short_description` and `category=security` set, save | `impact`/`urgency` default to `3`; `priority` computed from the impact/urgency matrix; `state` defaults to `1`; `assignment_group` populated from a `type=security` Assignment Group, if a name-matching `sys_user_group` exists |
| TC-BIZ-02 | Priority matrix respects explicit input | Create an incident with `impact=1`, `urgency=1` set explicitly, no `priority` | `priority` computed as `1` (top-left of the matrix) |
| TC-BIZ-03 | Escalation raises severity and reroutes | Call `IncidentProcessor.escalateIncident(sysId)` (background script or future UI Action) on an incident with `impact=2`/`urgency=2` | `impact`/`urgency` drop by one step, `priority` set to `1`, a work note is added; if the current group has an `escalation_group` configured, `assignment_group` updates to the resolved escalation group |
| TC-BIZ-04 | Resolve rejects an invalid resolution code | Call `IncidentProcessor.resolveIncident(sysId, 'not_a_real_code', 'notes')` | Returns `false`; `gs.warn()` logged; record unchanged |
| TC-BIZ-05 | Resolve happy path | Call `resolveIncident(sysId, 'solved', 'Fixed via restart')` | `state=6`, `resolved_by`/`resolved_at` set, satisfies `dp_incident_resolution_required` in the same write |
| TC-BIZ-06 | Reopen clears resolution fields | Call `IncidentProcessor.reopenIncident(sysId, 'Issue recurred')` on a Resolved incident | `state=2`, `resolution_code`/`resolution_notes`/`resolved_at` cleared, work note logged with the reason |
| TC-BIZ-07 | SLA breach warning fires on priority change | Change an incident's `priority` on a record whose elapsed resolution time already exceeds 80% of the matching SLA's `resolution_time` | `calculate-sla.ts` fires; `NotificationHelper.sendSLABreachWarning` sends an email (check `sys_email`) to `assigned_to`, importance=high |
| TC-BIZ-08 | SLA breach warning does NOT fire below threshold | Change priority on a fresh incident (elapsed time near zero) | No email sent |
| TC-BIZ-09 | Change cascade cancels approvals on close | Create a Change with a pending approval (via `ApprovalEngine.createApproval`), then set the Change's `state` to `7` (Closed) | `cascade-change-state.ts` fires; the pending approval's `status` becomes `cancelled` |
| TC-BIZ-10 | Auto-close stamps resolved_at | Set an incident's `state` to `6` | `resolved_at` populated automatically by `auto-close-incidents.ts` |
| TC-BIZ-11 | Auto-close closes after grace period | Set `resolved_at` to more than 3 days in the past on a `state=6` incident, then save any other field to trigger the rule again | `state` becomes `7` |
| TC-BIZ-12 | Approval required derived from catalog item | Create a Service Request against a Catalog Item with `approval_required=true` | `approval_status` set to `pending` by `validate-approval.ts` (before insert) |
| TC-BIZ-13 | Approval not required | Same, but `approval_required=false` (or no catalog item selected) | `approval_status` set to `not_required` |
| TC-BIZ-14 | Multi-level approval chain | Call `ApprovalEngine.createApproval()` twice against the same `document_id` | Second record gets `level=2` automatically (count-based increment) |
| TC-BIZ-15 | Approval response rolls up to Service Request | `processApprovalResponse(approvalSysId, 'approved')` on the only/last pending approval for a Service Request's `document_id` | The Service Request's `approval_status` becomes `approved` |
| TC-BIZ-16 | Rejected approval cancels the rest and rolls up | `processApprovalResponse(approvalSysId, 'rejected')` with other approvals still pending on the same document | All other pending approvals for that document become `cancelled`; Service Request `approval_status` becomes `rejected` |
| TC-BIZ-17 | Approval escalation reassigns to manager | Call `ApprovalEngine.escalateApproval(approvalSysId)` where the current approver has a `manager` set on `sys_user` | `approver` updates to the manager, `due_date` extended, `comments` appended (not overwritten) |
| TC-BIZ-18 | KB version increments on content change | Edit an existing Knowledge Article's `content` field and save | `version` increments by 1 (or initializes to `1` if previously blank) |
| TC-BIZ-19 | KB version does NOT increment on unrelated edit | Edit only `category` on a Knowledge Article | `version` unchanged |
| TC-BIZ-20 | Notification Registry gates sends | Set the `incident_updated` entry in `x_1980074_enterpri_notif` to `active=false`, then call `NotificationHelper.sendIncidentNotification()` | Returns `false`, no email sent — confirms the registry is a real switch |
| TC-BIZ-21 | Client-side change validation blocks submit | On a Change form with `type=emergency`, leave `risk` blank or `cab_required` unchecked, click Submit | `change-validation.js` blocks submission with an in-context error message (same rule as `dp_change_emergency_governance`, enforced twice — client for UX, server for real) |
| TC-BIZ-22 | Incident onload hides resolution fields on new record | Open the "New Incident" form | `resolution_code`/`resolution_notes`/`resolved_by`/`resolved_at` hidden; `impact`/`urgency` default to `3` in the UI before save |
| TC-BIZ-23 | Priority change client warning | Set an incident's `priority` to `1` via the form | A warning field message appears next to Priority |

---

## Phase 3 test plan (add to, don't replace, this document)

Once the Flow Designer flows are wired to call real Script Include actions
(see `docs/FUTURE_IMPROVEMENTS.md`), add test cases here in the same table
format. Minimum coverage per flow before considering it "done":

- **Trigger correctness** — the flow fires only under its intended
  condition (already partially covered by TC-FLOW-04 in Section 7)
- **Action correctness** — the flow's action actually produces the
  expected side effect (e.g. Approval Workflow Flow should result in a real
  `x_1980074_enterpri_approval` record, not just a log line)
- **Idempotency** — re-triggering the flow (e.g. a second unrelated update)
  doesn't create duplicate approvals/notifications

Consider wiring the Section 11 cases into ServiceNow's **Automated Test
Framework** via the Fluent `Test` API now that there's real logic to assert
against — that wasn't worth doing against stubs, but is worth doing now.

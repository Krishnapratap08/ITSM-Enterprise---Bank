# Future Improvements

## Phase 2 — implement the stubbed logic

Every file below has a header comment (purpose, security note, performance
note) written specifically for its own implementation — start there, not
from scratch:

- **Script Includes** (`src/server/script-includes/`): `ITSMUtils`,
  `IncidentProcessor`, `ApprovalEngine`, `CatalogFulfillment`,
  `NotificationHelper`, `SLACalculator`
- **Business Rules** (`src/server/business-rules/`): `set-incident-defaults`,
  `calculate-sla`, `cascade-change-state`, `auto-close-incidents`,
  `validate-approval`, `update-kb-version`
- **Client Scripts** (`src/client/`): `incident-onload`, `priority-change`,
  `change-validation`, `request-category-filter`
- **Flow Designer flows** (`src/fluent/flows/flows.now.ts`): all four flows
  currently only log a message on trigger — replace the `action.core.log`
  step with real actions (create approval, notify, check SLA breach, route
  incident) once the Script Includes above exist to call into.

## Architecture decisions that need to be made before certain stubs can be implemented

1. **`assignment_group` integration** (see `docs/ER-DIAGRAM.md` for detail).
   `IncidentProcessor.assignToGroup()` can't be written correctly until one
   of these is chosen:
   - **Option A**: keep `x_1980074_enterpri_asgn_grp` as a banking-specific
     directory table (manager, type, escalation chain) and *mirror*
     relevant groups into native `sys_user_group` so the inherited
     `task.assignment_group` field can reference them normally.
   - **Option B**: override `assignment_group` on the task-extending tables
     to reference `x_1980074_enterpri_asgn_grp` directly instead of
     `sys_user_group`, accepting that OOB group-based features (e.g. group
     approval, native group membership UI) then need this custom table
     instead of the native one.
   Recommendation: Option A, since it keeps compatibility with any native
   ServiceNow group-aware feature the bank may want later, at the cost of a
   small sync job.

2. **`APPROVAL.document_id` resolution.** Formalize which table each
   `request_type` maps to and centralize the "resolve `document_id` to an
   actual record" logic in one place (`ApprovalEngine`) rather than letting
   each caller re-derive it.

3. **`PROBLEM.related_incidents`.** Currently a free-text `StringColumn`.
   Replace with a proper many-to-many relationship
   (`x_1980074_enterpri_problem_m2m_incident`) so related incidents are
   queryable/reportable instead of parsed out of a string.

## Capabilities the current architecture is prepared for but does not build

These were explicitly out of scope for the architecture-only build (see
`docs/BUILD_PROMPT.md`) — the tables, ACLs, and stub registrations exist so
none of these require a schema change to add, only logic:

- **Multi-level approval workflows** — `x_1980074_enterpri_approval.level`
  and `ApprovalEngine.getApprovalChain()`/`escalateApproval()` are already
  modeled for sequential levels; only the orchestration logic is missing.
- **Dynamic routing** — `x_1980074_enterpri_asgn_grp.escalation_group` and
  `x_1980074_enterpri_cat_item.fulfillment_group` already model where work
  should route to; `IncidentProcessor.assignToGroup()` and
  `CatalogFulfillment.createFulfillmentTask()` are the implementation
  points (pending the architecture decision above).
- **Incident lifecycle** — state-driven Data Policies
  (`dp_incident_resolution_required`, `dp_incident_closed_protection`) and
  UI Policy (`uip_show_resolution_fields`) already encode the state
  contract; `IncidentProcessor` implements the transitions.
- **Service Request lifecycle** — `approval_status` choice and
  `dp_svc_req_delivery_required` are in place; `CatalogFulfillment`
  implements fulfillment.
- **SLA tracking** — `x_1980074_enterpri_sla` (target_type × priority ×
  response/resolution/escalation durations) is fully modeled;
  `SLACalculator` and the `flow_sla_breach_notification` flow are the
  implementation points.
- **Email notifications** — 5 `EmailNotification` templates exist
  (`notifications.now.ts`); `NotificationHelper` is for the cases that need
  programmatic control beyond a standard triggered email.
- **Service Portal integration** — deliberately not built (this app is
  Classic UI only per the build prompt). If a self-service portal is
  wanted later, the User Criteria records in `user-criteria.now.ts` are
  already positioned to control catalog/knowledge visibility for it.
- **REST API integration** — the platform Table API is already live on
  every table (`allowWebServiceAccess: true`, documented in `docs/API.md`);
  a Scripted REST API (`RestApi` in Fluent) would only be needed for a
  use case the generic Table API can't express in one call.
- **Reporting/Dashboard** — the *modules* exist (`mod_reports_sep`,
  `mod_dashboard`) as navigation entries pointing at native Performance
  Analytics; actual reports/dashboards are a content task, not a schema
  task, and were out of scope for this build.

## Smaller follow-ups noticed while building the security layer

- Consider field-level ACLs if a genuinely sensitive field (e.g. a bank
  account or SSN-equivalent) is ever added — table-level ACLs are
  sufficient for the current schema (see the checklist in
  `docs/SECURITY.md`).
- Add `sys_db_index` entries for the fields listed in
  `docs/PERFORMANCE.md` once real query volume exists to justify them —
  Fluent has no declarative index API yet, so this remains a manual step.
- Revisit `docs/SECURITY.md`'s PII/encryption recommendations before this
  app ever holds real (non-synthetic) employee data.

# Future Improvements

## Status: Phase 2 (business logic) and Flow Designer wiring both implemented

All 16 previously-stubbed files have working logic, and all 4 Flow
Designer flows now perform real actions (record lookups, conditional
branching, email notifications, work-note updates) instead of only
logging — see `docs/ARCHITECTURE.md` for the summary, each file's own
header comment for implementation specifics, and `flows.now.ts`'s own
top-of-file comment for why it carries `@ts-nocheck` (a documented,
deliberate tooling workaround, not an unexplained shortcut — the SDK
generates a weaker index-signature type for `params.trigger.current` on
custom tables than on native ones, which conflicts with a separate strict
TypeScript setting; every field/action name in that file was cross-checked
against ServiceNow's own official `sdk-examples` repository rather than
guessed, specifically because that file can't lean on the type checker).
`npm run build` passes clean.

## What's genuinely still a placeholder or requires manual setup

- **Flow routing depends on `sys_user_group` names matching
  `x_1980074_enterpri_asgn_grp` names.** Same dependency as the Script
  Include routing logic (see item 1 below) — the flows' `lookUpRecord`
  steps resolve managers/approvers through this same name-matched bridge,
  so it needs to exist before a flow's email notification will actually
  find a recipient.
- **Change CAB Approval Flow requires a `sys_user_group` named "CAB"** to
  exist (`conditions: 'name=CAB^active=true'` in `flows.now.ts`) — if none
  exists, the `lookUpRecord` step simply finds nothing and the subsequent
  `sendEmail` has no address to send to. Create one before demoing this
  flow specifically.
- **`ApprovalEngine.createApproval()` still has no automatic caller.** The
  Approval Workflow Flow now notifies the fulfillment group's manager by
  email when a service request needs approval, but it does not (yet)
  create the actual `x_1980074_enterpri_approval` record via
  `action.core.createRecord` — that action's exact Fluent parameter shape
  wasn't verified with the same confidence as `lookUpRecord`/`updateRecord`/
  `sendEmail` (which all have confirmed working examples), so it was left
  out rather than guessed. `ApprovalEngine.createApproval()` itself is
  fully implemented and correct — it just needs a caller, either a
  verified `createRecord` flow step or a direct call from wherever service
  requests are actually approved in your process.

## Architecture decisions that were made (not left open) during implementation

1. **`assignment_group` integration — resolved via name-matching (Option A
   from the original analysis).** `ITSMUtils.resolveNativeGroupSysId()`
   resolves a `x_1980074_enterpri_asgn_grp` sys_id to the `sys_user_group`
   record with the same `name`, and every method that routes work
   (`IncidentProcessor.assignToGroup()`, `.escalateIncident()`,
   `CatalogFulfillment.createFulfillmentTask()`, `set-incident-defaults.ts`'s
   category-based default) goes through it. **This requires group names to
   be kept in sync between the two tables** — if no matching
   `sys_user_group` exists, the resolver logs a `gs.warn()` and the caller
   no-ops rather than assigning to nothing silently. When setting up a PDI
   for a demo, create at least one `sys_user_group` whose name matches a
   `x_1980074_enterpri_asgn_grp` record (e.g. both named "Network
   Support") so routing has something to resolve against.

2. **`CatalogFulfillment` fulfillment tracking — no dedicated task table.**
   `fulfillRequest()`/`createFulfillmentTask()`/`closeFulfilledRequest()`
   all operate directly on the Service Request's own inherited `state`/
   `work_notes` fields rather than spawning child task records, since the
   schema has no dedicated fulfillment-task table (a deliberate scope
   decision to avoid adding a new table under deadline pressure — see
   `docs/TEST_PLAN.md` for how to verify this still gives you a coherent
   fulfillment status via `checkFulfillmentStatus()`). If multiple parallel
   fulfillment steps per request are ever needed, add a proper child table
   (e.g. `x_1980074_enterpri_fulfillment_task`) rather than overloading
   the Service Request record further.

3. **`SLACalculator` measures elapsed wall-clock time, not
   business-hours-aware duration.** `calculateResponseTime()`/
   `calculateResolutionTime()` use raw `GlideDateTime` millisecond
   subtraction. `ITSMUtils.isBusinessHours()` exists and works
   independently, but SLA math doesn't yet factor it in — a Friday-evening
   incident currently accrues weekend time toward its SLA. Wiring
   `isBusinessHours()` (or a proper `GlideSchedule`) into the SLA
   calculation is the natural next increment, not a rewrite.

4. **`APPROVAL.document_id` resolution** is centralized in `ApprovalEngine`
   as originally planned — `processApprovalResponse()` resolves it against
   `x_1980074_enterpri_svc_req` specifically (the only request type with an
   `approval_status` field to roll up to). Extending the same rollup to
   Change/Incident/Problem approvals means adding an equivalent field or
   status convention on those tables first — there isn't one today, so
   `_updateServiceRequestApprovalStatus()` is a no-op for other
   `request_type` values by design, not by omission.

5. **`PROBLEM.related_incidents`** is still a free-text `StringColumn`, not
   implemented against in this pass. Replace with a proper many-to-many
   relationship (`x_1980074_enterpri_problem_m2m_incident`) if
   queryable/reportable related-incident data is needed.

## Capabilities the architecture supports end-to-end today

- **Multi-level approval workflows** — `ApprovalEngine.createApproval()`
  auto-increments `level` per document; `getApprovalChain()`,
  `processApprovalResponse()`, `escalateApproval()` (reassigns to the
  approver's manager on overdue), and `cancelPendingApprovals()` (bulk
  `updateMultiple()`) are all implemented and build-verified.
- **Dynamic routing** — `IncidentProcessor.assignToGroup()`/
  `.escalateIncident()` and `CatalogFulfillment.createFulfillmentTask()`
  route through the resolved native group; `set-incident-defaults.ts`
  applies a category → group-type default automatically on insert.
- **Incident lifecycle** — `IncidentProcessor.createIncident()`/
  `.resolveIncident()`/`.reopenIncident()`/`.escalateIncident()` implement
  the full transition set, backed by the existing Data Policies/UI
  Policies for field-level enforcement.
- **Service Request lifecycle** — `validate-approval.ts` +
  `CatalogFulfillment` cover submission-time approval gating through
  fulfillment and close.
- **SLA tracking** — `SLACalculator` computes response/resolution time and
  breach percentage against `x_1980074_enterpri_sla`; `calculate-sla.ts`
  fires a real breach warning at an 80% threshold on priority change (see
  item 3 above for the business-hours caveat).
- **Email notifications** — `NotificationHelper` sends real email via
  `GlideEmailOutbound`, gated by the Notification Registry's `active` flag
  per event type (so the registry table is a genuine on/off switch, not
  inert metadata) — plus the 5 declarative `EmailNotification` templates
  for standard record-triggered mail.
- **Flow Designer orchestration** — all 4 flows perform real actions:
  Incident Assignment Flow confirms routing and emails the receiving
  group's manager; Approval Workflow Flow (now condition-gated on
  `approval_status=pending`) resolves the fulfillment group's manager
  through 3 chained lookups and emails them; SLA Breach Notification Flow
  (narrowed to active, Critical-priority incidents) emails the assignee;
  Change CAB Approval Flow emails a "CAB" group and stamps work notes. See
  `flows.now.ts`'s header comment for a documented `@ts-nocheck` tooling
  workaround used to write it.
- **Service Portal integration** — still deliberately not built (Classic
  UI only per the build prompt); the User Criteria records remain
  positioned for it.
- **REST API integration** — the platform Table API remains live on every
  table; still no Scripted REST API, since no use case has needed one yet.
- **Reporting/Dashboard** — still navigation-only, pointing at native
  Performance Analytics; unchanged from the architecture-only phase.

## Smaller follow-ups

- Consider field-level ACLs if a genuinely sensitive field (e.g. a bank
  account or SSN-equivalent) is ever added (see `docs/SECURITY.md`).
- Add `sys_db_index` entries for the fields listed in `docs/PERFORMANCE.md`
  once real query volume exists to justify them.
- Revisit `docs/SECURITY.md`'s PII/encryption recommendations before this
  app ever holds real (non-synthetic) employee data.
- `ITSMUtils.generateTicketNumber()` uses a date+random suffix, not a
  guaranteed-unique sequence — fine for the approval-batch-ID use case it
  was written for, but don't repurpose it anywhere uniqueness must be
  strictly guaranteed without a collision check.

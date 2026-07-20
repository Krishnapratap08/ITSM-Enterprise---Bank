# Future Improvements

## Status: Phase 2 (business logic) implemented

All 16 previously-stubbed files now have working logic — see
`docs/ARCHITECTURE.md` "What's implemented vs. what's still a placeholder"
for the summary, and each file's own header comment for the specifics of
its implementation. `npm run build` passes clean type-checking against the
real `@servicenow/glide` SDK types.

## What's genuinely still a placeholder

- **Flow Designer flows** (`src/fluent/flows/flows.now.ts`): all four flows
  still only run a `action.core.log` step on trigger. They are **not**
  dead — Business Rules already cover the core reactive logic they were
  meant to trigger (e.g. `calculate-sla.ts` already sends the SLA breach
  warning that `flow_sla_breach_notification` was going to own) — but the
  flows themselves haven't been wired to call the Script Includes.
  Rewiring them requires a Flow Designer "Script" action step referencing
  a Script Include method, whose exact Fluent authoring pattern wasn't
  verified against the SDK docs before this session's deadline (unlike
  `DataPolicy`/`UserCriteria`, which were checked against the official
  reference before writing code — see `docs/BUILD_PROMPT.md`'s discipline
  around that). Verify the exact `wfa.action` script-step API before
  changing these, rather than guessing under time pressure.
- **`ApprovalEngine.createApproval()` has no automatic caller yet.**
  `validate-approval.ts` intentionally stops at setting `approval_status`
  (see its header comment for why — `before insert` doesn't guarantee a
  committed `sys_id` to safely create a related approval record against).
  The natural caller is the Approval Workflow Flow above, once it's wired.
  Until then, `ApprovalEngine.createApproval()` is fully working but has to
  be invoked manually (e.g. from a script background job, or once the Flow
  is wired).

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

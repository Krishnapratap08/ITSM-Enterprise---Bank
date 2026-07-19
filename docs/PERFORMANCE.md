# Performance

No business logic exists yet (see `docs/ARCHITECTURE.md` for why), so this
document is the performance contract for Phase 2, not a report on running
code. Every stub file already carries an inline comment with the specific
pattern for that method; this document is the schema-wide reference those
comments point back to.

## GlideRecord rules that apply across this schema

**Use `GlideRecord.get(sysId)` for single-record lookups.** Every method
that receives a `*SysId` parameter (`escalateIncident(incidentSysId)`,
`resolveIncident(incidentSysId, ...)`, etc.) should use `get()`, not
`addQuery('sys_id', sysId).query()` — `get()` is the direct-by-key path.

**Use `GlideAggregate`, not `GlideRecord.getRowCount()`, for counts.**
`getRowCount()` still executes the full query and discards the rows.
`ITSMUtils.getActiveIncidentCount()` and `CatalogFulfillment
.checkFulfillmentStatus()` are the two stub methods this applies to
directly today.

**Filter with `addQuery`/`addEncodedQuery`, never in application code.**
Never `while (gr.next())` over an unfiltered result set and check a
condition in JavaScript — push the condition into the query. In particular,
never concatenate a caller-supplied sys_id into an encoded query string
(`addEncodedQuery('assignment_group=' + input)`); use
`addQuery('assignment_group', input)`, which parameterizes the value and
closes the encoded-query-injection path.

**`setLimit()` on every query that isn't bounded to one record.**
`ApprovalEngine.getApprovalChain()` returns a small, naturally-bounded set
(approval levels per document) but should still cap it defensively.
Anything that could plausibly return an unbounded set as the data set grows
(e.g. a future "all overdue approvals" sweep) must paginate rather than load
everything into memory in one query.

**Bulk-update, don't query-then-loop-then-update.** `ApprovalEngine
.cancelPendingApprovals()` and `IncidentProcessor.assignToGroup()`-style
cascades (`cascadeChangeState`) should use `GlideRecord.updateMultiple()`
when every matched record receives the same field change, instead of
`while (gr.next()) { gr.update(); }`.

**Guard `after`/`before update` Business Rules with a field-change check.**
`calculateSla`, `cascadeChangeState`, and `autoCloseIncidents` all run on
*every* update to their table. Each must start with
`current.<field>.changes()` (or compare `current.<field>` to
`previous.<field>`) so they do no work — no queries, no logic — on unrelated
field edits. This is as much a correctness issue as a performance one: an
unguarded `after update` rule that recalculates SLA on every save will also
misfire on saves that had nothing to do with priority.

## Where the data model already accounts for scale

- **`escalation_group`** on Assignment Group and **`parent_dept`** /
  **`parent`** on Department/Catalog Category are self-referencing single
  hops (not a recursive closure table) — a "roll up to top-level" traversal
  should walk the reference chain with a bounded max-depth guard, not
  assume the hierarchy is shallow.
- **`x_1980074_enterpri_sla`** is a small, mostly-static configuration
  table (target_type × priority). `SLACalculator` should resolve the
  matching SLA definition once per calculation call and should not
  re-query it inside a loop over incidents — cache the result within a
  single transaction if the same lookup would otherwise repeat.
- **Scheduled sweeps** (auto-close resolved incidents past a grace period,
  overdue-approval escalation) belong in a Scheduled Script querying with
  an indexed condition (`state`, `resolved_at`) and `setLimit()` per batch,
  not in a per-record Business Rule — see the note in
  `auto-close-incidents.ts`.

## Recommended indexes (add via `sys_db_index` when Phase 2 logic lands)

Fluent does not currently expose a declarative index API, so these are
tracked here rather than guessed at in source:

| Table | Suggested index | Why |
|---|---|---|
| Incident | `state`, `priority` | `dp_incident_resolution_required`/`dp_incident_closed_protection` conditions and SLA breach sweeps both filter on these |
| Incident | `assignment_group` | `getActiveIncidentCount()` filters on this |
| Change Request | `type`, `state` | `dp_change_planning_required`/`dp_change_emergency_governance` conditions |
| Service Request | `approval_status` | fulfillment eligibility checks |
| Approval | `document_id`, `status` | `getApprovalChain()` / `cancelPendingApprovals()` both filter on `document_id` |
| Approval | `due_date` | overdue-approval escalation sweep |
| Employee | `department`, `status` | directory lookups and the terminated-lockdown policy |

## Client-side performance

- `onLoad`/`onChange` Client Scripts must not make synchronous `GlideAjax`
  calls — none of the four Client Script stubs need server data to do their
  stated job (form defaults, priority-driven field updates, submit-time
  validation, catalog filtering), so none of them should introduce one.
- Prefer a **reference qualifier** on `Service Request.catalog_item`-driven
  fields over a `GlideAjax` round trip in `request-category-filter.js` —
  reference qualifiers are evaluated without an extra client/server call.

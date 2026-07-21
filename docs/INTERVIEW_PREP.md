# Interview Prep — Questions This Project Will Draw

Organized so you can defend design decisions, not just recite definitions.
Every answer below references an actual file/decision in this repo — if an
interviewer asks a follow-up, you should be able to open the file and point
at the line. That's the difference between "I read about ACLs" and "I built
ACLs and can show you the matrix."

---

## 1. The opening question — be ready for this one specifically

### "Walk me through this project."

A 60-90 second answer, in this shape:
1. **What it is**: a scoped ServiceNow application for banking ITSM —
   Incident/Problem/Change/Service Request/Knowledge/Approval/SLA — built
   entirely as source code with the ServiceNow SDK (Fluent), not clicked
   together in Studio.
2. **What's real today**: the full data model (13 tables), the full
   security model (7-role hierarchy, 52 ACLs, Data Policies, User
   Criteria), navigation (18 modules), and every automation artifact
   *registered* (Business Rules, Client Scripts, Script Includes, UI
   Policies, Flows, Notifications) — deployable and testable right now.
3. **What's intentionally not built yet**: the actual method bodies
   (business logic). Say this proactively, don't wait to be caught — "I
   split architecture from behavior on purpose so the data/security model
   could be reviewed and tested independently before logic gets layered on
   top."
4. **One concrete thing you're proud of**: e.g. "the Data Policies —
   they're not just UI Policies with a different name, they enforce
   governance rules like 'a rejected approval needs a justification' even
   if someone hits the Table API directly."

Have this memorized. It previews every follow-up question below.

---

## 2. ServiceNow fundamentals

**Q: What's the difference between a UI Policy and a Data Policy?**
A UI Policy runs client-side, in the form — it's fast, gives immediate
feedback, but can be bypassed entirely by anyone using the Table API, an
import set, or a script. A Data Policy runs server-side and enforces
regardless of interface. This project pairs them deliberately: e.g.
`uip_show_resolution_fields` gives the UX (fields appear when State =
Resolved), and `dp_incident_resolution_required` guarantees the same rule
holds even via `PATCH /api/now/table/x_1980074_enterpri_incident/...`. See
`docs/SECURITY.md`.

**Q: Why extend `task` instead of building Incident/Problem/Change from
scratch?**
`task` already provides `number`, `state`, `priority`, `assigned_to`,
`assignment_group`, `short_description` and their associated
behaviors/reporting compatibility. Extending it means less duplicated
schema, consistency with OOB ITSM conventions, and forward compatibility
with anything platform-native that expects a task-derived record (SLA
engine, Performance Analytics, etc.).

**Q: What's the difference between a Script Include and a Business Rule?**
A Script Include is a reusable class, invoked on demand (`new
IncidentProcessor()`), with no automatic trigger. A Business Rule is
trigger-bound to a table event (before/after insert/update/delete) and
runs automatically. In this project, Business Rules are the automatic
triggers (e.g. `calculate-sla.ts` on incident update), and they're meant to
call into Script Includes (e.g. `SLACalculator`) rather than duplicate
logic inline — keeps trigger wiring and business logic separately testable.

**Q: What does `accessibleFrom: 'package_private'` mean on a Script
Include, and why does every Script Include in this app use it?**
It restricts the Script Include to server-side scripts within this
application's scope — it is not client-callable and not accessible from
other application scopes. Every Script Include here is `package_private`
because none of them are designed to validate/sanitize client input yet;
exposing one as `client_callable` without that work done first would be a
real vulnerability (see the security note in `incident-processor.js`'s
header comment on `createIncident`).

**Q: What is Fluent, and why build this with the SDK instead of Studio?**
Fluent is ServiceNow's TypeScript/JavaScript domain-specific language for
defining application metadata as code — tables, ACLs, roles, Business
Rules, etc. are all typed functions that compile to platform records. Using
it instead of Studio means the application is fully version-controlled,
diffable in code review, and repeatably deployable (`now-sdk build` /
`now-sdk install`) rather than existing only as instance state that has to
be manually reproduced or exported.

---

## 3. Security — expect this to be the deepest line of questioning

**Q: Walk me through your ACL strategy.**
Every one of the 13 custom tables has all four operation ACLs (read,
write, create, delete) explicitly defined — nothing relies on ACL
fallthrough behavior. The pattern: `delete` is always `admin`-only;
`read` is generally the domain role plus `readonly`; `write`/`create` is
scoped to whichever role should be producing that kind of data (e.g.
`catalog_admin` owns Catalog Item, not `itil_user`). `adminOverrides: true`
everywhere so admins are never accidentally locked out during
troubleshooting.

**Q: How does your role hierarchy work, and why is `readonly` not part of
it?**
`admin` contains `manager`; `manager` contains `itil_user`,
`catalog_admin`, `approver`, `knowledge_admin` — so a manager inherits
operational access across every domain. `readonly` is deliberately
**outside** that chain: it's a minimum-privilege role for auditors/
reporting users, and putting it under `manager` would mean granting
`manager` accidentally implies read-only semantics somewhere, which isn't
the intent. Keeping it separate keeps the hierarchy's meaning
unambiguous.

**Q: What's a User Criteria, and why doesn't it show up as an access
control in your ACL matrix?**
User Criteria defines *audience* (who a piece of catalog/knowledge content
is for), not *access* (what a role can do to a record). They're evaluated
by the platform for content visibility, and critically, **admins bypass
User Criteria evaluation entirely** — so they can never be used as a real
security boundary. If someone asks "could I use User Criteria instead of
ACLs to lock something down," the answer is no — that's exactly the trap.
ACLs are the enforcement layer; User Criteria is targeting.

**Q: If someone bypasses the UI Policy and posts directly to the Table
API, what stops them from creating an invalid record?**
The Data Policies. Walk through one concretely: `dp_change_planning_required`
enforces `implementation_plan`/`backout_plan`/`impact_assessment` as
mandatory for `type=normal` or `type=emergency` changes, checked
server-side on every write regardless of origin. This is the answer to
give if asked "how would you actually verify that" — point at
`docs/TEST_PLAN.md` TC-DP-02, which is exactly this scenario tested via
curl.

**Q: What would you do if this table needed to store a real sensitive
field, like an account number?**
Table-level ACLs aren't enough at that point — I'd add a field-level ACL
scoped tighter than the table's general read/write, consider
column-level encryption or tokenization depending on the bank's actual
compliance requirements, and revisit whether that field belongs in this
table at all versus a separate, more tightly-scoped table. This is flagged
as a known open item in `docs/SECURITY.md`'s checklist — good to mention
you *identified* the gap rather than claiming the app already handles PII
perfectly, since it currently doesn't store any and that's an honest,
correct answer.

---

## 4. Performance

**Q: `GlideRecord.getRowCount()` vs `GlideAggregate` — when do you use
which, and why does it matter?**
`getRowCount()` still executes the full query and materializes the result
set just to discard it and return a count — it doesn't avoid the cost of
the query. `GlideAggregate` with `addAggregate('COUNT')` asks the database
to do the counting, without pulling rows back to the application layer at
all. In this project, `ITSMUtils.getActiveIncidentCount()`'s header comment
calls this out explicitly as the intended implementation.

**Q: How do you avoid an encoded-query-injection-style bug in a Script
Include that takes a caller-supplied sys_id?**
Never string-concatenate untrusted input into `addEncodedQuery()`. Use
`addQuery(field, value)` instead, which parameterizes the value rather than
building a raw query string. This is called out directly in
`docs/PERFORMANCE.md` and in the header comment of
`getActiveIncidentCount()`.

**Q: Why guard `after update` Business Rules with a field-change check?**
Two reasons, not one: correctness (an unguarded rule recalculating SLA on
every save will misfire on saves unrelated to priority) and performance
(every guarded rule that runs unconditionally is doing real query work on
every single update to a potentially high-volume table). `current.priority
.changes()` in `calculate-sla.ts`'s header comment is the pattern.

**Q: How would you paginate a large result set from the Table API?**
`sysparm_limit` and `sysparm_offset` (or the `Link` header ServiceNow
returns for pagination), plus `sysparm_fields` to avoid pulling the whole
record when only a few fields are needed. `docs/API.md`'s example queries
demonstrate `sysparm_limit`/`sysparm_fields` explicitly for this reason.

---

## 5. Project-specific "gotcha" questions — these test whether you actually
built this or are reciting documentation

**Q: I see `assignment_group` on your Incident table — does it reference
your custom Assignment Group table?**
No, and this is worth knowing cold: it's inherited from the base `task`
table and references native `sys_user_group`, while
`x_1980074_enterpri_asgn_grp` (the custom table with `manager`, `type`,
`escalation_group`) is currently only referenced by `Catalog Item
.fulfillment_group`. It's a documented open decision (`docs/
FUTURE_IMPROVEMENTS.md`), not an oversight — two resolution paths are
written down: mirror custom groups into `sys_user_group`, or override
`assignment_group` to point at the custom table directly, trading off
native group-aware feature compatibility either way. Being able to explain
*why* you haven't decided yet, with the actual tradeoff, is a stronger
answer than pretending it's finished.

**Q: `Approval.document_id` is a string, not a reference field — why?**
Because an Approval can point at an Incident, a Change, a Service Request,
or a Problem depending on `request_type`, and Fluent/ServiceNow doesn't
have a generic polymorphic reference column type. This is the standard
pattern for "one record needs to reference one of several possible
tables" — the tradeoff is the platform can't validate or dot-walk it like
a real reference, so resolving `document_id` against the correct table is
explicitly the responsibility of `ApprovalEngine` (see its header
comments), not something the schema enforces for you.

**Q: Walk me through one piece of business logic end to end.**
Good one to have ready cold: incident resolution. `IncidentProcessor
.resolveIncident(sysId, resolutionCode, resolutionNotes)` first validates
`resolutionCode` against the table's actual choice list before writing
anything (never trust caller input verbatim), then sets `resolution_code`,
`resolution_notes`, `resolved_by = gs.getUserID()`, `resolved_at`, and
`state = '6'` in one `update()`. That single write has to satisfy
`dp_incident_resolution_required` (the Data Policy requiring those exact
fields be non-empty at `state=6`) — so the Script Include and the Data
Policy are two independent layers agreeing on the same contract, and if
someone bypassed the Script Include and hand-wrote a GlideRecord update
with a blank `resolution_notes`, the Data Policy would still block it.

**Q: `Approval.document_id` is a string, and the schema has no dedicated
fulfillment-task table — how did the logic handle that?**
Two different calls, both intentional. `ApprovalEngine
._updateServiceRequestApprovalStatus()` resolves `document_id` against
`x_1980074_enterpri_svc_req` specifically — Service Request is the only
table with an `approval_status` field to roll an outcome up to, so it's a
no-op (not an error) for other `request_type` values, by design.
`CatalogFulfillment` never spawns a child task record — it tracks progress
directly on the Service Request's own `state`/`work_notes`, since adding a
new table for task-level granularity wasn't justified by anything in scope
yet. Both are documented as scope decisions in
`docs/FUTURE_IMPROVEMENTS.md`, not silently glossed over.

**Q: How did you resolve the `assignment_group` gap you flagged earlier?**
`ITSMUtils.resolveNativeGroupSysId()` — it takes the custom Assignment
Group's sys_id, looks up its `name`, and finds the `sys_user_group` with
the same name. Every routing method goes through it rather than each
reimplementing the lookup. The tradeoff, stated plainly if asked: it
requires group names to stay in sync between the two tables, and if no
match exists it logs a warning and no-ops rather than silently assigning
nothing — a deliberate "fail loud, not silent" choice. It's a pragmatic
bridge, not a schema redesign, because changing what table a reference
field points to isn't something you do with live data without a migration
plan.

**Q: Why does `NotificationHelper` check the Notification Registry table
before sending?**
Because otherwise that table would just be inert configuration nobody
reads — `x_1980074_enterpri_notif.active` is a genuine kill switch: every
send method calls a private `_isEventEnabled(eventType)` first, and if a
matching registry entry exists and is inactive, the send is skipped. An
event type with no registry entry at all still sends — the registry is
opt-out, not opt-in, so an unconfigured event type doesn't silently go dark.

**Q: Are your Script Includes tested?**
Honestly: build-verified, not runtime-tested. `npm run build` type-checks
every file against the real `@servicenow/glide` SDK types (catches
wrong field names, wrong method signatures, bad generics), but nothing has
been exercised against a live PDI yet — see `docs/TEST_PLAN.md` Section 11
for the specific test cases, explicitly marked unrun. That's an honest
answer an interviewer will respect more than claiming full coverage.

**Q: I see `@ts-nocheck` at the top of `flows.now.ts` — why did you disable
type checking there?**
Good question to have a real answer for, because the reflexive answer
("I gave up") is wrong and the honest one is more interesting. Building
that file's Flow Designer actions, I hit a genuine conflict between two
independent checkers: a strict TypeScript setting
(`noPropertyAccessFromIndexSignature`, TS4111) that requires bracket
notation for a custom table's trigger-record fields, and the SDK's own
Fluent transform (a separate AST-parsing pass, TS212) that requires
literal dot notation to correctly serialize a Flow Designer data pill —
mutually exclusive requirements for the exact same expression. I tried
per-line `@ts-expect-error` suppression first; it was inconsistent (some
lines needed it, some didn't, and suppressing didn't stop the error from
resurfacing one level up at the enclosing action call) — so I traced it
back to root cause, confirmed with a quick experiment that `@ts-nocheck`
was the reliable fix, and — critically — compensated for losing the type
checker's safety net by cross-checking every action/field name in that
file against ServiceNow's own official `sdk-examples` repository instead
of trusting inference. The comment block at the top of the file documents
all of this. That's the actual engineering process worth describing: don't
just make an error go away, understand why two tools disagree, pick the
deliberate tradeoff, and leave a trail so the next person (or you, in six
months) isn't confused by an unexplained pragma.

**Q: Why does Employee Management require `manager` role to write, but
Incident Management only requires `itil_user`?**
Blast radius. Incident is the day-to-day working table for the role this
whole app exists for — restricting write there would make the app
unusable for its primary users. Employee/Department data (org structure,
reporting lines, cost centers) has a narrower set of people who should be
allowed to change it, and getting it wrong has bigger downstream
consequences (wrong manager on record affects approval routing, reporting,
etc.) — hence `manager`-scoped write, `admin`-only delete.

---

## 6. Behavioral / design-decision questions

**Q: What was the hardest decision in this project?**
Good honest answer: deciding *not* to guess the `sys_data_policy2`/
`user_criteria` schema and Fluent API shape from memory, and instead
verifying the actual field names and typed API against ServiceNow's SDK
documentation before writing code — because shipping a Data Policy with a
wrong field name would silently fail to enforce the exact governance rule
it exists for, in a banking context where that's not a cosmetic bug.

**Q: What would you do differently if you started over?**
Decide the `assignment_group` integration approach (section 5, above)
*before* modeling the custom Assignment Group table, so the table's
purpose wouldn't have needed retrofitting. Small, honest, shows you can
self-critique specifics rather than giving a generic "I'd add more
tests" non-answer.

**Q: How do you decide what belongs in a Business Rule vs. a Data Policy
vs. a Script Include?**
Rule of thumb used throughout this project: Data Policy for pure
mandatory/read-only field enforcement with no visibility/messaging/
scripted-comparison needs; UI Policy for anything about visibility or
client-side messages; Business Rule for auto-populate, cross-field
validation, or reacting to a table event; Script Include for reusable
logic that's *called*, not triggered — especially anything more than one
Business Rule or Client Script needs to share (e.g. SLA calculation logic
lives in `SLACalculator`, not duplicated across `calculate-sla.ts` and
anywhere else that needs it).

---

## 7. Questions worth asking the interviewer back

Asking these signals you think about tradeoffs, not just syntax:

- "Does your team build ServiceNow apps with the SDK/Fluent, or primarily
  in Studio? I structured this project around source-controlled Fluent
  specifically to practice the workflow I assumed was closer to how a team
  ships changes safely — curious how close that assumption is to your
  actual process."
- "For a banking ITSM context, how does your team typically decide between
  enforcing a rule with a Data Policy vs. a scripted Business Rule
  validation — is there a house convention, or is it case-by-case?"
- "When you inherit a partially-built scoped app like this one, what's the
  first thing you check before trusting the security model?"

---

## 8. If they ask you to do something live

Likely live-coding prompts, given this repo, and where to point them:

- *"Add a Data Policy that makes `X` mandatory when `Y`."* — Open
  `data-policies.now.ts`, follow the exact pattern already there (unique
  `$id` per policy and per rule, `conditions` as an encoded query using
  stored values not labels).
- *"Find the ACL for table X and explain why it's scoped that way."* —
  `acls.now.ts`, cross-reference the table in `docs/SECURITY.md`'s matrix
  for the "why."
- *"Optimize this GlideRecord loop."* — Reference the exact patterns in
  `docs/PERFORMANCE.md` (GlideAggregate, `addQuery` over string-built
  encoded queries, `setLimit`, `updateMultiple`).
- *"What's wrong with this Script Include?"* — Likely testing whether you
  spot a missing `accessibleFrom` restriction, an unguarded `after update`
  rule, or a trust-the-client-input mistake — all three are things this
  project's stub comments explicitly warn against, so you'll recognize the
  shape of the bug fast.

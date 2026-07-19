# Master Build Prompt — Enterprise ITSM & Service Catalog for Banking

This is the refined, single-prompt specification used to generate the scoped
application architecture in this repository via the ServiceNow SDK / Fluent
build agent. It supersedes the original draft prompt: it is scoped precisely
(architecture only, no business logic), makes every non-negotiable explicit
(PDI target, release, UI mode), and folds in security, performance, and
documentation requirements as first-class deliverables rather than
afterthoughts.

Keep this file. When Phase 2 (business logic) starts, a similarly-scoped
prompt — pointing at the specific stub file(s), quoting the file path/line —
is what should be handed to the build agent next, not a repeat of this one.

---

## Prompt

> Create a new **scoped application** for the ServiceNow SDK / Fluent build
> agent, targeting a **Personal Developer Instance (PDI)** on the
> **Australian region**, running the **latest general-availability platform
> release**, with the user's workspace set to **Classic UI (UI16)** — not
> the Next Experience / Polaris workspace. All generated forms, lists, and
> modules must render correctly in Classic UI; do not generate Service
> Portal widgets, UI Builder pages, or Next Experience-only components.
>
> **Application**
> - Name: `Enterprise ITSM & Service Catalog for Banking`
> - Scope: a single new application scope (do not reuse `global`)
> - Naming convention: `snake_case` table/field names, `PascalCase` for
>   Script Includes, human-readable labels on every field
>
> **Scope of this build — architecture only**
> Generate the complete application *structure*: tables, relationships,
> roles, ACLs, User Criteria, Data Policies, navigation/menus, forms, list
> layouts, and placeholder automation artifacts (Business Rules, Client
> Scripts, Script Includes, UI Policies, Flow Designer flows, Email
> Notifications). **Do not implement business logic.** Every scripted
> artifact must be a real, correctly-registered platform record with a
> descriptive stub body (e.g. `// TODO: <precise description of the intended
> behavior>`) — not a script that silently does nothing without saying so.
> Do not generate demo/seed data records.
>
> **Modules** (in this order, under one Application Menu)
> Employee Management, Department Management, Service Catalog (separator),
> Catalog Categories, Catalog Items, Variable Sets, Record Producers,
> Incident Management, Problem Management, Change Management, Knowledge
> Base, Approval Management, SLA Management, Assignment Groups,
> Notifications, Reports (separator), Dashboard, Administration (separator).
>
> **Tables** (extend `task` for the four request-lifecycle tables so
> `number`, `state`, `priority`, `assigned_to`, `assignment_group`, and
> `short_description` are inherited, not re-declared):
> Employee, Department, Assignment Group, Catalog Category, Catalog Item,
> Incident, Problem, Change Request, Knowledge Article, Approval, SLA
> Definition, Service Request, Notification Registry — with explicit
> `ReferenceColumn`s wherever one table logically points at another
> (Employee→Department, Catalog Item→Category, Catalog Item→Assignment
> Group, Service Request→Catalog Item, Approval→document, etc.), auto-number
> prefixes on the task-extending tables (INC/PRB/CHG/REQ), and
> `allowWebServiceAccess: true` on every custom table so the Table API is
> available for future REST integration without a later migration.
>
> **Roles** — a hierarchy, not a flat list: `itil_user`, `catalog_admin`,
> `approver`, `knowledge_admin`, `readonly` as base roles; `manager`
> contains all of them; `admin` (`scopedAdmin: true`) contains `manager`.
>
> **Security — explicit, not implied**
> - **ACLs**: generate `read`/`write`/`create`/`delete` record ACLs for
>   *every* custom table, mapped to the roles above by least privilege
>   (e.g. delete restricted to `admin`; write scoped to the role that owns
>   that data domain), with `adminOverrides: true`.
> - **Roles**: as above — document the containment hierarchy, don't just
>   list names.
> - **User Criteria**: define reusable, role-based audience records (one
>   per role) so Service Catalog/Knowledge visibility rules can be attached
>   later without designing the audience model from scratch. Every record
>   must set `active: true` explicitly — an omitted `active` is silently
>   skipped by the platform.
> - **Data Security**: for every governance-sensitive field transition
>   (e.g. "resolution notes required once Resolved," "backout plan required
>   for non-Standard changes," "reporting fields locked once an employee is
>   Terminated"), generate a **Data Policy** (`sys_data_policy2`), not only
>   a UI Policy. UI Policies are UX; Data Policies are the server-side
>   guarantee that holds even when a record is written via the Table API,
>   an import set, or an integration. Never set `mandatory` and `readOnly`
>   on the same field/condition.
>
> **Performance — bake guidance into the stubs, don't defer it**
> Every generated Script Include/Business Rule stub must carry a comment
> describing the efficient implementation path for that specific method:
> which index-friendly `addQuery`/`addEncodedQuery` to use, `GlideAggregate`
> vs. `GlideRecord.getRowCount()`, `setLimit()`/pagination for any query that
> isn't bounded to a single record, `GlideRecord.get()` for single-record
> lookups by sys_id, bulk `updateMultiple()` instead of query-then-loop, and
> an explicit guard (e.g. `current.field.changes()`) on every `after`/
> `before update` rule so it doesn't do work on unrelated field changes.
>
> **Forms, lists, menus**
> Professional default list layouts (number/short_description/state/
> priority/assigned_to-equivalent columns) and forms grouped logically per
> table. Application Menu with ordered modules and role-scoped module
> visibility, matching the module list above exactly.
>
> **Prepare for, but do not build, these Phase 2 capabilities:**
> multi-level approval workflows, dynamic routing, incident/service-request
> lifecycle logic, SLA tracking calculations, email notification content
> logic, Service Portal integration, REST API integration beyond the
> Table API already exposed, and reporting/dashboards.
>
> **Deliverables beyond the ServiceNow artifacts**
> A GitHub-ready documentation set: `README.md` (features, install,
> screenshots section), `docs/ARCHITECTURE.md` (component diagram),
> `docs/ER-DIAGRAM.md` (entity-relationship diagram matching the actual
> schema), `docs/SECURITY.md` (ACL matrix, role hierarchy, User Criteria,
> Data Policy rationale), `docs/PERFORMANCE.md` (query patterns specific to
> this schema), `docs/API.md` (exposed Table API endpoints), `docs/
> INSTALLATION.md` (PDI setup through `now-sdk build`/`deploy`), and
> `docs/FUTURE_IMPROVEMENTS.md` (the Phase 2 list above, expanded).

---

## How to use this with a build/review agent later

Once Phase 2 starts, use narrow, file-scoped prompts rather than a repeat of
the master prompt above — the master prompt already built the structure;
Phase 2 prompts should target one stub at a time, e.g.:

- *"Review `src/server/script-includes/sla-calculator.js` for performance —
  am I doing any GlideRecord query that should be a GlideAggregate?"*
- *"Check `src/server/business-rules/set-incident-defaults.ts` for security
  issues — does it trust any client-supplied field it shouldn't?"*
- *"Optimize `src/server/script-includes/approval-engine.js`
  `cancelPendingApprovals` — is there an unnecessary query-then-loop here?"*
- *"Are there any scoped-app problems in `src/fluent/security/acls.now.ts` —
  missing delete ACLs, roles with more access than the domain needs?"*
- *"Suggest ServiceNow best practices for implementing `IncidentProcessor
  .escalateIncident` given the existing `x_1980074_enterpri_sla` schema."*

This keeps each review focused and reviewable, and keeps the "why" (this
document) separate from the "current state" (the code itself).

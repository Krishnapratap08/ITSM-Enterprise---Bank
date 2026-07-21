# Enterprise ITSM & Service Catalog for Banking

A scoped ServiceNow application — built entirely as **source code** with the
ServiceNow SDK / **Fluent** — implementing the core data model, security
model, navigation, and automation scaffolding for a banking-sector ITSM and
Service Catalog platform: Incident, Problem, Change, Service Request,
Knowledge, Approval, and SLA management, on **Classic UI (UI16)**.

> **Project status: architecture and business logic implemented end to
> end, build-verified.** Every table, relationship, role, ACL, User
> Criteria, Data Policy, menu, form, Script Include, Business Rule, Client
> Script, UI Policy, and Flow Designer flow is built and functional —
> `npm run build` passes clean type checking against the real ServiceNow
> SDK types. The 4 flows now perform real actions (record lookups, email
> notifications, work-note updates) instead of only logging — see
> [`docs/FUTURE_IMPROVEMENTS.md`](docs/FUTURE_IMPROVEMENTS.md) for the
> remaining setup step (one name-matched `sys_user_group`) and smaller
> follow-ups.

## Why this project exists

This is a from-scratch, source-controlled ServiceNow scoped application
built to demonstrate real platform architecture skills — data modeling,
least-privilege security design (ACLs *and* server-side Data Policies, not
just UI Policies), and a build pipeline with no manual Studio configuration
— rather than a tutorial CRUD app. See [`docs/BUILD_PROMPT.md`](docs/BUILD_PROMPT.md)
for the full specification this was built against.

## Features

- **13 custom tables** modeling a banking ITSM domain: Employee, Department,
  Assignment Group, Catalog Category, Catalog Item, Incident, Problem,
  Change Request, Service Request, Knowledge Article, Approval, SLA
  Definition, Notification Registry — full relationship graph in
  [`docs/ER-DIAGRAM.md`](docs/ER-DIAGRAM.md).
- **18-module Application Menu**, ordered and role-scoped, covering the
  full lifecycle from Employee Management through Administration.
- **Least-privilege security model**: a 7-role hierarchy, a 52-record ACL
  matrix (every table × every CRUD operation), role-based User Criteria for
  future catalog/knowledge visibility, and 7 server-side Data Policies that
  enforce banking governance rules (e.g. "a rejected approval must carry a
  justification," "resolution fields lock once an incident is Closed")
  regardless of which interface writes the record. Full breakdown in
  [`docs/SECURITY.md`](docs/SECURITY.md).
- **Working automation, not just scaffolding**: 6 Script Includes (incident
  lifecycle, multi-level approvals, SLA breach calculation, catalog
  fulfillment, notifications, shared utilities), 6 Business Rules (defaults,
  SLA-triggered warnings, cascading change state, auto-close, approval
  gating, KB versioning), and 4 Client Scripts are implemented with real
  GlideRecord logic — not placeholders. 4 UI Policies and 5 Email
  Notification templates are declaratively complete. The 4 Flow Designer
  flows perform real record lookups, conditional branching, and email
  notifications (incident routing confirmation, approval requests, Critical
  SLA reminders, CAB notification) — see `docs/FUTURE_IMPROVEMENTS.md` for
  the one setup step they depend on.
- **Table API-ready**: every custom table has `allowWebServiceAccess: true`
  out of the box — see [`docs/API.md`](docs/API.md).
- **Performance-conscious by design**: every stub documents the
  GlideRecord/GlideAggregate pattern to use before any logic is written —
  see [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md).

## Architecture

```mermaid
flowchart LR
    Repo["Fluent source\n(this repository)"] -- "now-sdk build" --> Transform["Platform metadata"]
    Transform -- "now-sdk install" --> PDI[("PDI — Australia region\nClassic UI16")]
    PDI --> App["x_1980074_enterpri\nEnterprise ITSM & Service Catalog for Banking"]
```

Full diagrams (source-to-platform pipeline, layered architecture, module
inventory table) in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Screenshots

Not yet captured — see [`docs/screenshots/README.md`](docs/screenshots/README.md)
for the exact shot list to add once deployed to your own PDI.

| | | |
|---|---|---|
| _Application Menu_ | _Incident form (Resolved state)_ | _Data Policy_ |
| `docs/screenshots/01-app-menu.png` | `docs/screenshots/03-incident-form.png` | `docs/screenshots/07-data-policy.png` |

## Project structure

```
src/
  fluent/
    tables/           13 table definitions
    security/         acls.now.ts, roles (roles.now.ts), user-criteria.now.ts, data-policies.now.ts
    navigation/        app-menu.now.ts (18 modules)
    business-rules/     business-rules.now.ts (registrations)
    client-scripts/     client-scripts.now.ts (registrations)
    script-includes/    script-includes.now.ts (registrations)
    ui-policies/         ui-policies.now.ts
    notifications/        notifications.now.ts
    flows/                 flows.now.ts
    generated/               keys.ts (SDK-managed — do not hand-edit)
  server/
    business-rules/     TypeScript bodies (stubs, documented)
    script-includes/     JavaScript bodies (stubs, documented)
  client/                 Client Script bodies (stubs, documented)
docs/                      this documentation set
```

## Installation

Quick start:

```bash
npm install
npx now-sdk auth        # OAuth against your PDI — see docs/INSTALLATION.md
npm run build
npm run deploy
```

Full guide, including switching your PDI to Classic UI16 and
troubleshooting: [`docs/INSTALLATION.md`](docs/INSTALLATION.md).

## Documentation

| Doc | Covers |
|---|---|
| [`docs/BUILD_PROMPT.md`](docs/BUILD_PROMPT.md) | The full specification this application was built against |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Build pipeline, layered architecture, module inventory |
| [`docs/ER-DIAGRAM.md`](docs/ER-DIAGRAM.md) | Entity-relationship diagram and known relationship gaps |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Role hierarchy, ACL matrix, User Criteria, Data Policies |
| [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) | Query patterns and recommended indexes, keyed to this schema |
| [`docs/API.md`](docs/API.md) | Table API endpoints and example requests |
| [`docs/INSTALLATION.md`](docs/INSTALLATION.md) | PDI setup through deploy, and troubleshooting |
| [`docs/FUTURE_IMPROVEMENTS.md`](docs/FUTURE_IMPROVEMENTS.md) | What Phase 2 implements, and the architecture decisions it depends on |
| [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) | Manual/API test cases verifying navigation, ACLs, Data Policies, UI Policies, Flows, and the Table API |
| [`docs/INTERVIEW_PREP.md`](docs/INTERVIEW_PREP.md) | Interview questions this project is likely to draw, with answers grounded in the actual code |

## Tech stack

- [ServiceNow SDK](https://github.com/ServiceNow/sdk) 4.8.1 / Fluent
  (`@servicenow/sdk`, `@servicenow/glide`)
- TypeScript (Business Rules, type-checked against `#now:*` generated types)
- JavaScript (Script Includes, Client Scripts — platform-native ES5/Rhino
  compatible)
- Target platform: ServiceNow PDI, Classic UI (UI16)

## License

`UNLICENSED` — see `package.json`. This is a personal portfolio project;
not intended for reuse as a production banking application without a
security/compliance review well beyond what's documented here.

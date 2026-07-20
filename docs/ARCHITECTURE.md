# Architecture

## Source-to-platform pipeline

This application is built with the **ServiceNow SDK (Fluent)** — the entire
scoped app is defined as TypeScript/JavaScript source in this repository and
compiled into ServiceNow platform records (`sys_db_object`, `sys_dictionary`,
`sys_security_acl`, `sys_script`, ...) at build time. There is no manual
Studio configuration to keep in sync; the repository *is* the source of
truth, and `src/fluent/generated/keys.ts` is the SDK's own record of which
source key maps to which deployed `sys_id`.

```mermaid
flowchart LR
    subgraph Repo["This repository (source of truth)"]
        direction TB
        Tables["src/fluent/tables/*.now.ts\n13 custom tables"]
        Security["src/fluent/security/*.now.ts\nACLs · Roles · User Criteria · Data Policies"]
        Nav["src/fluent/navigation/app-menu.now.ts\n18 modules"]
        Automation["src/fluent/business-rules · client-scripts ·\nscript-includes · ui-policies · flows · notifications"]
        Server["src/server/*\nScript Include & Business Rule bodies (stubs)"]
        Client["src/client/*\nClient Script bodies (stubs)"]
    end

    Automation -- "Now.include(...)" --> Server
    Automation -- "Now.include(...)" --> Client

    Repo -- "npm run build\n(now-sdk build)" --> Transform["Transform\n(TS/JS -> platform metadata)"]
    Transform -- "npm run deploy\n(now-sdk install)" --> PDI[("Personal Developer Instance\n(Australia region, Classic UI16)")]

    PDI --> App["Scoped App\nx_1980074_enterpri\nEnterprise ITSM & Service Catalog for Banking"]
```

## Layered structure inside the scoped app

```mermaid
flowchart TB
    subgraph Presentation["Presentation layer"]
        Menu["Application Menu (18 modules)"]
        Forms["Forms & list layouts (Classic UI)"]
    end

    subgraph Security["Security layer"]
        Roles["Roles: itil_user, catalog_admin, approver,\nknowledge_admin, readonly -> manager -> admin"]
        ACLs["Record ACLs: read/write/create/delete\nper table, mapped to roles"]
        UC["User Criteria: role-based audience\nrecords for future catalog/KB visibility"]
        DP["Data Policies: server-side mandatory/\nread-only rules (audit-grade enforcement)"]
    end

    subgraph Data["Data layer"]
        Core["Employee, Department, Assignment Group"]
        Catalog["Catalog Category, Catalog Item"]
        ITSM["Incident, Problem, Change (extend task)"]
        Fulfillment["Service Request (extends task)"]
        Knowledge["Knowledge Article"]
        Governance["Approval, SLA Definition,\nNotification Registry"]
    end

    subgraph Automation["Automation layer (stubs — Phase 2 fills these in)"]
        BR["6 Business Rules"]
        CS["4 Client Scripts"]
        SI["6 Script Includes"]
        UIP["4 UI Policies"]
        Flows["4 Flow Designer flows"]
        Notif["5 Email Notifications"]
    end

    Presentation --> Security
    Security --> Data
    Data --> Automation
```

## What's implemented vs. what's still a placeholder

Every table, ACL, role, User Criteria, Data Policy, menu, form, Business
Rule, Client Script, UI Policy, Flow trigger, and Email Notification is
built and deployable. As of the current build, the six Script Includes, six
Business Rules, and four Client Scripts also carry **working logic** —
incident defaults and escalation, multi-level approval creation/response/
cancellation, SLA breach percentage calculation and warning, catalog
fulfillment routing, GlideEmailOutbound-based notifications, and KB
versioning — not just registrations. `npm run build` type-checks the whole
tree against the real `@servicenow/glide` types on every change.

**Still a placeholder, deliberately**: the four Flow Designer flows
(`flows.now.ts`) each only log a message on trigger. Wiring a Flow Designer
"Script" step to call into the Script Includes above is the one piece of
automation left — see `docs/FUTURE_IMPROVEMENTS.md` for why that's a
separate step from everything else (Flow Designer script-step authoring
via Fluent has different constraints than a Business Rule) rather than an
oversight.

This still keeps architecture and behavior separable in review: the
platform-level structure (tables, security, navigation) can be evaluated
independently of whether a given method's logic is exactly right, and each
implemented method's header comment still documents the security/
performance reasoning behind its specific approach.

## Module inventory

| # | Module | Table / Target | Roles |
|---|--------|-----------------|-------|
| 1 | Employee Management | `x_1980074_enterpri_employee` | itil_user |
| 2 | Department Management | `x_1980074_enterpri_dept` | itil_user |
| 3 | Service Catalog *(separator)* | — | itil_user |
| 4 | Catalog Categories | `x_1980074_enterpri_category` | catalog_admin |
| 5 | Catalog Items | `x_1980074_enterpri_cat_item` | catalog_admin |
| 6 | Variable Sets | native `item_option_new_set_list.do` | catalog_admin |
| 7 | Record Producers | native `sc_cat_item_producer_list.do` | catalog_admin |
| 8 | Incident Management | `x_1980074_enterpri_incident` | itil_user |
| 9 | Problem Management | `x_1980074_enterpri_problem` | itil_user |
| 10 | Change Management | `x_1980074_enterpri_change` | itil_user |
| 11 | Knowledge Base | `x_1980074_enterpri_kb` | itil_user |
| 12 | Approval Management | `x_1980074_enterpri_approval` | approver |
| 13 | SLA Management | `x_1980074_enterpri_sla` | manager |
| 14 | Assignment Groups | `x_1980074_enterpri_asgn_grp` | manager |
| 15 | Notifications | `x_1980074_enterpri_notif` | admin |
| 16 | Reports *(separator)* | — | manager |
| 17 | Dashboard | native `$pa_dashboard.do` | manager |
| 18 | Administration *(separator)* | — | admin |

See `docs/ER-DIAGRAM.md` for table relationships and
`docs/SECURITY.md` for the full ACL/role/User Criteria/Data Policy matrix.

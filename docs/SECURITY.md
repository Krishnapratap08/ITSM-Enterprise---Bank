# Security

Four layers, each doing a distinct job: **Roles** (who someone is),
**ACLs** (what a role can do to a record), **User Criteria** (who a piece of
content is *for*, independent of CRUD), and **Data Policies** (which field
states are enforced server-side, regardless of interface).

## Role hierarchy

```
x_1980074_enterpri.admin           (scopedAdmin: true)
  └─ x_1980074_enterpri.manager
       ├─ x_1980074_enterpri.itil_user
       ├─ x_1980074_enterpri.catalog_admin
       ├─ x_1980074_enterpri.approver
       └─ x_1980074_enterpri.knowledge_admin
x_1980074_enterpri.readonly          (not contained by manager — deliberately separate, read-only audience)
```

`manager` contains the four operational roles, so anyone with `manager`
inherits `itil_user`/`catalog_admin`/`approver`/`knowledge_admin` access.
`admin` contains `manager`. `readonly` is intentionally **not** part of the
hierarchy — it is a separate, minimal-privilege role for auditors/reporting
users who should never inherit write access by virtue of a role grant.

Source: `src/fluent/roles/roles.now.ts`

## ACL matrix

Every custom table has explicit `read`, `write`, `create`, `delete` record
ACLs (`adminOverrides: true` on all of them, so `admin` is never locked out).
Pattern: **delete is always `admin`-only**; `read` is generally open to the
role that owns the domain plus `readonly`; `write`/`create` is scoped to the
role that should be producing that data.

| Table | Read | Write | Create | Delete |
|---|---|---|---|---|
| Employee | itil_user, readonly | manager | manager | admin |
| Department | itil_user, readonly | manager | manager | admin |
| Catalog Category | itil_user, readonly | catalog_admin | catalog_admin | admin |
| Catalog Item | itil_user, readonly | catalog_admin | catalog_admin | admin |
| Incident | itil_user, readonly | itil_user | itil_user | admin |
| Problem | itil_user, readonly | itil_user | itil_user | admin |
| Change Request | itil_user, readonly | itil_user | itil_user | admin |
| Knowledge Article | itil_user, readonly | knowledge_admin | knowledge_admin | admin |
| Approval | approver, itil_user, readonly | approver | approver, manager | admin |
| SLA Definition | itil_user, readonly | manager | manager | admin |
| Assignment Group | itil_user, readonly | manager | manager | admin |
| Service Request | itil_user, readonly | itil_user | itil_user | admin |
| Notification Registry | itil_user, readonly | manager | manager | admin |

Source: `src/fluent/security/acls.now.ts` (52 ACL records — 13 tables × 4 operations).

**Why `itil_user` can write incidents/problems/changes/service requests
directly**: these are the day-to-day working tables for the role the whole
app is built around. Everything with a narrower blast radius (catalog
definitions, SLA thresholds, assignment group membership, notification
config) is deliberately scoped to `manager`/`catalog_admin`/`knowledge_admin`
instead, so a frontline ITIL user can't silently redefine what an SLA means
or which group fields route to.

## User Criteria

`src/fluent/security/user-criteria.now.ts` defines one field-driven
(non-scripted) User Criteria record per role: `uc_itil_users`,
`uc_catalog_admins`, `uc_approvers`, `uc_knowledge_admins`, `uc_managers`,
`uc_readonly`, `uc_admins`. These are audience definitions, not access
control — the platform bypasses User Criteria entirely for `admin` users, so
they cannot be used to *restrict* an admin. They exist so Phase 2 can attach
`availableFor`/`notAvailableFor` (Catalog Items) or
`can_read_user_criteria`/`cannot_read_user_criteria` (Knowledge Articles)
without first having to design the audience model.

Two rules worth keeping in mind before extending these:
- Always set `active: true` explicitly — an omitted `active` evaluates to
  `null` and is silently skipped during evaluation.
- Scripted (`advanced: true`) User Criteria re-evaluate on every access
  check with no caching — prefer field-based criteria (role/group/
  department) over a script unless the condition genuinely can't be
  expressed declaratively.

## Data Policies (server-side data security)

A UI Policy can be bypassed by anyone posting directly to the Table API, an
import set, or a scripted integration. For a banking ITSM application,
several fields need to be enforced *regardless of interface* — that is what
`src/fluent/security/data-policies.now.ts` does:

| Policy | Table | Condition | Enforces |
|---|---|---|---|
| `dp_incident_resolution_required` | Incident | `state=6` (Resolved) | `resolution_code`, `resolution_notes` mandatory |
| `dp_incident_closed_protection` | Incident | `state=7` (Closed) | `resolution_code`, `resolution_notes`, `resolved_by` read-only |
| `dp_change_planning_required` | Change | `type=normal OR type=emergency` | `implementation_plan`, `backout_plan`, `impact_assessment` mandatory |
| `dp_change_emergency_governance` | Change | `type=emergency` | `risk`, `cab_required` mandatory |
| `dp_svc_req_delivery_required` | Service Request | `catalog_item` is not empty | `delivery_address` mandatory |
| `dp_approval_rejection_justification` | Approval | `status=rejected` | `comments` mandatory |
| `dp_employee_terminated_lockdown` | Employee | `status=terminated` | `manager`, `department` read-only |

Each of these pairs with a matching UI Policy (`src/fluent/ui-policies/ui-policies.now.ts`)
that gives the *same* rule a good client-side experience (visible/mandatory
before the user even submits) — the Data Policy is what makes the rule
actually hold.

## Data security beyond Data Policies (recommendations, not yet implemented)

These are documented here deliberately rather than guessed at in code,
since the correct choice depends on decisions the SDK can't make (real PII
classification, the bank's actual encryption/DLP tooling):

- **PII fields** on `Employee` (`email`, `phone`, `hire_date`) and
  `Department` (`cost_center`) should be reviewed against the bank's data
  classification policy before go-live; consider column-level encryption
  or a dedicated PII-restricted ACL role if this app will hold real
  employee data rather than synthetic test data.
- **Non-production clones of this PDI** should use ServiceNow's Test Data
  Anonymization or a scoped export excluding the Employee table, so a
  refresh from a production-adjacent source never leaks real PII into a
  lower environment.
- **`sys_email` / notification content**: once `NotificationHelper` is
  implemented, review whether any notification body includes fields that
  shouldn't leave the instance in an email (e.g. do not put
  `resolution_notes` verbatim in an external-facing email without a
  content review).
- **Audit**: `sys_audit` should be enabled on Approval, Change Request, and
  Employee at minimum, given the Data Policies above exist specifically to
  protect an audit trail.

## Least-privilege checklist for reviewers

- [x] Every custom table has all four CRUD ACLs defined — none default to
      "no ACL = anyone with table access" (see `acls.now.ts`).
- [x] `delete` is `admin`-only on every table.
- [x] No role grants itself broader access than its stated domain.
- [x] `readonly` role cannot write anywhere.
- [x] Data Policies never combine `mandatory: true` and `readOnly: true` on
      the same field/condition.
- [ ] Field-level ACLs (beyond table-level) — not yet needed since no field
      currently requires narrower access than its table, but revisit if a
      banking-sensitive field (e.g. an account number) is added later.

# Entity-Relationship Diagram

Scope: `x_1980074_enterpri`. All custom tables carry the scope prefix
`x_1980074_enterpri_*`; `sys_user` and `sys_user_group` are native platform
tables shown for context, not part of this application's scope.

## Diagram

```mermaid
erDiagram
    DEPARTMENT ||--o{ EMPLOYEE : "employs"
    DEPARTMENT ||--o{ DEPARTMENT : "parent_dept (self)"
    SYS_USER ||--o{ DEPARTMENT : "head"
    SYS_USER ||--o{ EMPLOYEE : "manager"

    ASSIGNMENT_GROUP ||--o{ ASSIGNMENT_GROUP : "escalation_group (self)"
    SYS_USER ||--o{ ASSIGNMENT_GROUP : "manager"
    ASSIGNMENT_GROUP ||--o{ CATALOG_ITEM : "fulfillment_group"

    CATALOG_CATEGORY ||--o{ CATALOG_CATEGORY : "parent (self)"
    CATALOG_CATEGORY ||--o{ CATALOG_ITEM : "category"
    CATALOG_ITEM ||--o{ SERVICE_REQUEST : "catalog_item"
    SYS_USER ||--o{ SERVICE_REQUEST : "requested_for"

    SYS_USER ||--o{ INCIDENT : "caller"
    SYS_USER ||--o{ INCIDENT : "resolved_by"
    SYS_USER ||--o{ KNOWLEDGE_ARTICLE : "author"
    SYS_USER ||--o{ APPROVAL : "approver"

    TASK ||--|| INCIDENT : "extends"
    TASK ||--|| PROBLEM : "extends"
    TASK ||--|| CHANGE_REQUEST : "extends"
    TASK ||--|| SERVICE_REQUEST : "extends"
    SYS_USER_GROUP ||--o{ TASK : "assignment_group (inherited, native)"
    SYS_USER ||--o{ TASK : "assigned_to (inherited, native)"

    DEPARTMENT {
        string name
        string code
        reference head "sys_user"
        reference parent_dept "self"
        string cost_center
        choice status
    }
    EMPLOYEE {
        string employee_id
        string first_name
        string last_name
        email email
        reference department "department"
        reference manager "sys_user"
        date hire_date
        choice status
    }
    ASSIGNMENT_GROUP {
        string name
        reference manager "sys_user"
        choice type
        boolean active
        reference escalation_group "self"
    }
    CATALOG_CATEGORY {
        string name
        reference parent "self"
        integer order
        choice status
    }
    CATALOG_ITEM {
        string name
        reference category "catalog_category"
        decimal price
        integer delivery_time
        boolean approval_required
        reference fulfillment_group "assignment_group"
    }
    TASK {
        string number "inherited"
        string short_description "inherited"
        choice state "inherited"
        choice priority "inherited"
        reference assigned_to "inherited, sys_user"
        reference assignment_group "inherited, sys_user_group"
    }
    INCIDENT {
        reference caller "sys_user"
        choice category
        choice impact
        choice urgency
        choice resolution_code
        reference resolved_by "sys_user"
        datetime resolved_at
    }
    PROBLEM {
        choice category
        multilinetext root_cause
        boolean known_error
        string related_incidents "not enforced FK, see note"
    }
    CHANGE_REQUEST {
        choice type
        choice risk
        boolean cab_required
        datetime planned_start
        datetime planned_end
    }
    SERVICE_REQUEST {
        reference catalog_item "catalog_item"
        reference requested_for "sys_user"
        integer quantity
        choice approval_status
    }
    KNOWLEDGE_ARTICLE {
        string title
        html content
        reference author "sys_user"
        choice status
        string version
    }
    APPROVAL {
        choice request_type
        string document_id "polymorphic, not enforced FK, see note"
        reference approver "sys_user"
        choice status
        integer level
    }
    SLA_DEFINITION {
        string name
        choice target_type "not enforced FK, see note"
        choice priority
        duration response_time
        duration resolution_time
    }
    NOTIFICATION_REGISTRY {
        string name
        choice event_type
        choice channel
        boolean active
    }
```

## Notes on relationships that are *not* enforced foreign keys

Mermaid draws every edge above the same way, but three of them are weaker
than a real `ReferenceColumn` and are worth calling out explicitly rather
than glossing over:

1. **`APPROVAL.document_id`** is a `StringColumn`, not a reference — it
   holds the sys_id of whichever record (`x_1980074_enterpri_incident`,
   `..._change`, `..._svc_req`, etc.) the approval is for, selected by
   `request_type`. ServiceNow has no generic polymorphic-reference column
   type in Fluent, so this is the standard pattern for a table that can
   point at more than one target table — but it means the platform cannot
   validate or dot-walk it the way it would a real reference. Phase 2
   logic (`ApprovalEngine`) is responsible for resolving `document_id`
   against the correct table based on `request_type`.

2. **`SLA_DEFINITION.target_type`** is a `ChoiceColumn`
   (incident/problem/change/service_request), not a reference to those
   tables — an SLA definition is matched to a task record by
   `SLACalculator` at runtime (target_type + priority), not by a stored
   join.

3. **`PROBLEM.related_incidents`** is a `StringColumn`, a placeholder for
   what should eventually be either a comma-separated list of incident
   numbers or, better, a proper many-to-many relationship table
   (`problem_m2m_incident`). Flagged in `docs/FUTURE_IMPROVEMENTS.md`.

## Architectural note: `assignment_group` bridged by name-matching

`x_1980074_enterpri_asgn_grp` (the custom Assignment Group table, with its
own `manager`, `type`, and `escalation_group` fields) is still **not** a
direct foreign key of the `assignment_group` field that `incident`/
`problem`/`change`/`service_request` inherit from `task` — that inherited
field still references the native `sys_user_group` table, and there's no
way to change what table a reference field points to without breaking
compatibility with native group-aware platform features.

This is now bridged at runtime rather than left as an open gap:
`ITSMUtils.resolveNativeGroupSysId()` resolves a
`x_1980074_enterpri_asgn_grp` sys_id to the `sys_user_group` record with
the matching `name`, and every routing method
(`IncidentProcessor.assignToGroup()`/`.escalateIncident()`,
`CatalogFulfillment.createFulfillmentTask()`, the category-based default in
`set-incident-defaults.ts`) goes through it. **This requires group names to
stay in sync between the two tables** — if a `x_1980074_enterpri_asgn_grp`
record has no `sys_user_group` counterpart with the same name, the resolver
logs a warning and the caller no-ops rather than silently assigning
nothing. See `docs/FUTURE_IMPROVEMENTS.md` for the full rationale.

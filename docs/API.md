# API Documentation

## What's exposed today: the platform Table API

Every custom table in this application sets `allowWebServiceAccess: true`
(see any file in `src/fluent/tables/`), which means each one is already
reachable through ServiceNow's native **Table API** — no custom REST layer
was built, because none was needed for CRUD access, and building one now
would just be a thinner, worse-documented copy of the platform's own API.

Base pattern for every table:

```
GET    /api/now/table/{table_name}            list records
GET    /api/now/table/{table_name}/{sys_id}   get one record
POST   /api/now/table/{table_name}            create a record
PATCH  /api/now/table/{table_name}/{sys_id}   update a record
DELETE /api/now/table/{table_name}/{sys_id}   delete a record
```

Authentication: Basic Auth or OAuth against the PDI, same as any other
Table API call. Every request is still subject to the ACLs in
`src/fluent/security/acls.now.ts` and the Data Policies in
`src/fluent/security/data-policies.now.ts` — the Table API does **not**
bypass either, which is precisely why the Data Policies exist (see
`docs/SECURITY.md`).

## Endpoint reference

| Table | Endpoint | Notes |
|---|---|---|
| Employee | `/api/now/table/x_1980074_enterpri_employee` | `employee_read`/`write`/`create`/`delete` ACLs apply |
| Department | `/api/now/table/x_1980074_enterpri_dept` | |
| Assignment Group | `/api/now/table/x_1980074_enterpri_asgn_grp` | |
| Catalog Category | `/api/now/table/x_1980074_enterpri_category` | |
| Catalog Item | `/api/now/table/x_1980074_enterpri_cat_item` | |
| Incident | `/api/now/table/x_1980074_enterpri_incident` | `dp_incident_resolution_required`/`dp_incident_closed_protection` enforced regardless of caller |
| Problem | `/api/now/table/x_1980074_enterpri_problem` | |
| Change Request | `/api/now/table/x_1980074_enterpri_change` | `dp_change_planning_required`/`dp_change_emergency_governance` enforced |
| Service Request | `/api/now/table/x_1980074_enterpri_svc_req` | `dp_svc_req_delivery_required` enforced |
| Knowledge Article | `/api/now/table/x_1980074_enterpri_kb` | |
| Approval | `/api/now/table/x_1980074_enterpri_approval` | `dp_approval_rejection_justification` enforced |
| SLA Definition | `/api/now/table/x_1980074_enterpri_sla` | |
| Notification Registry | `/api/now/table/x_1980074_enterpri_notif` | |

## Example requests

```bash
# List open incidents (encoded query, not client-side filtering)
curl "https://<instance>.service-now.com/api/now/table/x_1980074_enterpri_incident?sysparm_query=state!=7&sysparm_limit=50&sysparm_fields=number,short_description,priority,state" \
  -H "Accept: application/json" \
  -u "<username>:<password>"

# Create a service request
curl -X POST "https://<instance>.service-now.com/api/now/table/x_1980074_enterpri_svc_req" \
  -H "Content-Type: application/json" -H "Accept: application/json" \
  -u "<username>:<password>" \
  -d '{"catalog_item":"<cat_item_sys_id>","requested_for":"<sys_user_sys_id>","quantity":"1"}'
```

Always pass `sysparm_limit` and `sysparm_fields` explicitly — an
unbounded, all-fields query against a task-derived table is the single most
common Table API performance mistake (see `docs/PERFORMANCE.md`).

## What's intentionally not built yet

- **Scripted REST APIs** (`RestApi` in Fluent) for use cases the generic
  Table API doesn't cover well — e.g. a single "submit service request +
  create approval chain" endpoint that wraps multiple table writes in one
  call. Tracked in `docs/FUTURE_IMPROVEMENTS.md`; not built now because
  there is no business logic yet for it to orchestrate.
- **Outbound REST Messages** (`RestMessage` in Fluent) to external banking
  systems — no integration target has been specified yet.
- **API-key/OAuth inbound scoping** beyond the platform default — revisit
  once real integrations are defined, so scoping decisions are made against
  actual callers rather than guessed.

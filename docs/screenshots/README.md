# Screenshots

This folder is a placeholder — screenshots have to be captured from your
own deployed PDI (Claude Code has no browser access to your instance), but
the shot list below is the one worth capturing for a portfolio: it
demonstrates the architecture end-to-end, not just "a form exists."

After deploying (`docs/INSTALLATION.md`), capture these, save as PNG in this
folder, and reference them from the root `README.md`'s Screenshots section
using the exact filenames below:

| Filename | What to capture |
|---|---|
| `01-app-menu.png` | The Application Navigator showing all 18 modules under "Enterprise ITSM Banking", expanded |
| `02-incident-list.png` | Incident list view with the default columns |
| `03-incident-form.png` | An open incident form with State = Resolved, showing `resolution_code`/`resolution_notes` made visible+mandatory by `uip_show_resolution_fields` |
| `04-change-form.png` | A Change Request form with Type = Emergency, showing `cab_required` and the backout/implementation plan fields |
| `05-acl-list.png` | `sys_security_acl` list filtered to this app's scope, showing the 52-record ACL matrix |
| `06-roles.png` | `sys_user_role` list filtered to `x_1980074_enterpri.*`, showing the role hierarchy |
| `07-data-policy.png` | One Data Policy record open (e.g. `dp_incident_resolution_required`) showing its field rules |
| `08-flow-designer.png` | One Flow Designer flow open (e.g. Incident Assignment Flow) showing the trigger + log action |
| `09-catalog-item.png` | A Catalog Item form/list | 
| `10-table-api.png` | A successful Table API GET request (e.g. in Postman/curl) against `/api/now/table/x_1980074_enterpri_incident` |

Keep filenames stable once referenced from `README.md` — if you recapture a
screenshot after a later change, overwrite the same filename rather than
renaming it, so the README doesn't need an edit every time.

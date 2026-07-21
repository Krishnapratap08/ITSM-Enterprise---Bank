# Installation Guide

## Prerequisites

- Node.js 18+ and npm
- A ServiceNow **Personal Developer Instance (PDI)** — request one at
  [developer.servicenow.com](https://developer.servicenow.com) if you don't
  have one. Select an **Australia**-region instance if regional data
  residency matters for your use case; the application itself is
  region-agnostic (a scoped app built with Fluent has no region-specific
  code path).
- Admin credentials for that PDI.

> Never commit real credentials to this repository. Copy `.env.example` to
> `.env` and fill in your own values — `.env` is already git-ignored.

## 1. Switch the PDI to Classic UI (UI16)

New PDIs default to the Next Experience (Polaris) workspace. This
application is built for Classic UI — Fluent doesn't generate Next
Experience/UI Builder pages, and its forms/lists are meant to be used in
Classic:

1. Log in to your PDI.
2. Open the user profile menu (top right) and look for **"Switch to
   previous UI"** / **UI16** — the exact wording depends on your platform
   release.
3. If that option isn't visible in the user menu, navigate to
   **System Properties** and search for the Next Experience / UI16 toggle
   property, or open a Classic UI list directly via
   `https://<instance>.service-now.com/incident_list.do` to confirm Classic
   rendering still works for your instance.

## 2. Install dependencies

```bash
npm install
```

## 3. Authenticate the ServiceNow SDK against your PDI

```bash
npx now-sdk auth
```

This opens an OAuth flow in your browser against the instance URL you
provide — it does not use a stored username/password. If your organization
requires non-interactive auth (e.g. CI), consult the
[ServiceNow SDK auth guide](https://servicenow.github.io/sdk/) for the
token-based flow; do not hardcode credentials into any script in this repo.

## 4. Build

```bash
npm run build
```

Runs `now-sdk build` — transforms every `*.now.ts` file under `src/fluent`
into platform metadata and validates the app against the target instance's
schema (table/field name collisions, ACL role references, etc.) without
deploying anything yet.

## 5. Deploy to your PDI

```bash
npm run deploy
```

Runs `now-sdk install` — installs/updates the scoped application
(`x_1980074_enterpri` — *Enterprise ITSM & Service Catalog for Banking*) on
the authenticated instance. Re-running this after further source changes
performs an incremental update; `src/fluent/generated/keys.ts` is how the
SDK keeps each source-level `$id` mapped to a stable platform `sys_id`
across repeated deploys — don't hand-edit that file.

## 6. Verify in the instance

1. Open the **Application Navigator** (Classic UI, left-hand filter
   navigator) and search for **"Enterprise ITSM Banking"**.
2. Confirm all 18 modules listed in `docs/ARCHITECTURE.md` appear, ordered
   correctly, with separators where expected.
3. Open **Incident Management** → create a test incident → confirm the
   `Show Resolution Fields` UI Policy fires when you set State to Resolved,
   and that `resolution_code`/`resolution_notes` become mandatory.
4. Assign the `x_1980074_enterpri.itil_user` role to your own user (or a
   test user) via **User Administration → Users** and confirm you can read
   Incident/Problem/Change/Service Request but cannot delete them (delete
   is `admin`-only — see `docs/SECURITY.md`).
5. **Business logic and Flow Designer both require one setup step before
   they'll do anything visible**: create a `sys_user_group` record with
   the exact same `name` as at least one `x_1980074_enterpri_asgn_grp`
   record, and give it a `manager` with a valid `email`. Routing logic
   (default assignment on incident creation, escalation, fulfillment
   routing) *and* the Flow Designer flows' email notifications both
   resolve groups by this same name match — without a matching pair, the
   Script Includes log a `gs.warn()` and no-op, and the flows' lookups
   simply find nothing (no error, no email), so this is easy to miss if
   skipped. Also create a `sys_user_group` named exactly **"CAB"** with a
   valid `email` — the Change CAB Approval Flow depends on it specifically.
6. Create a new incident with `category = security` and no `assignment_group`
   set — confirm `impact`/`urgency`/`priority`/`state` default correctly
   and, if step 5 was done, `assignment_group` populates automatically.
   This exercises `set-incident-defaults.ts`, the first real business logic
   in the request path — a good "does the deploy actually work" smoke test
   before a full walkthrough. Full functional coverage is in
   `docs/TEST_PLAN.md` Section 11.

## 7. Regenerate types after schema changes

```bash
npm run types
```

Runs `now-sdk dependencies` to refresh the generated `#now:*` type imports
used by `src/server/business-rules/*.ts` (`GlideRecord<'table_name'>`
typing) — run this any time a table's schema changes so TypeScript stays
accurate.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `now-sdk build` fails with a duplicate `$id` error | Two records reused the same `Now.ID['key']` string — keys must be unique across the whole app |
| Deploy succeeds but a module doesn't appear in the navigator | Confirm your logged-in user has one of the roles listed in `app-menu.now.ts` for that module |
| A Data Policy rule doesn't seem to fire | Confirm the `conditions` encoded query uses the field's **stored** choice value, not its display label (e.g. `state=6`, not `state=Resolved`) |
| OAuth login fails | Confirm the instance URL includes `https://` and has no trailing slash; regenerate the OAuth entry if the PDI was recently reset |

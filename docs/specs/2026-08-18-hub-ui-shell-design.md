# Hub UI Shell — Design

**Date:** 2026-08-18 · **Issue:** #44 · **Status:** consensus round 3 (rounds 1–2 findings addressed)

## Goal

Build the Hub's user interface first, with fixture data and stubbed actions, so the intended UX and information architecture can be validated before any backend wiring. No real auth, no vendor calls, no writes.

The Hub is the consolidation target for auth-gate + Haverford Dev API + gateway surfaces. Mental model (cross-model consensus, 2026-08-18): **one front door, one registry, one owner per credential — the owner handles everything about its system, webhooks included.**

## Naming

- Business name: **Hub** (`hub.haverford.au` eventually). "Gateway" is retired as a product name.
- Repo: `leebaroneau/template-hub` (renamed from template-gateway).
- Plain language: *Access is people, Agents is machines, Sites are where connections live.*

## Stack

Mirror `Haverford-Brands/sales.koenigmachinery.com.au`:

- React 18 + **React Router 7 framework mode** with `@react-router/fs-routes` file routing
- Vite build; plain CSS design system (`app/styles/`) in the Koenig sales design language, neutral Haverford accent (`--color-accent`, deep navy; single-variable swap). No Tailwind, no component library, no Hydrogen.
- Framework mode is retained deliberately (Codex round-1 LOW suggested SPA): it is the intended long-term application foundation and matches Koenig sales exactly, so patterns transfer.
- **Designated future component library: Base UI** (verified 2026-08-18: v1.0 stable Dec 2025, full-time MUI engineering, shadcn/ui's default since Jul 2026). Adopt its headless primitives when real interactivity lands (wizard, dialogs, menus) — never hand-roll focus traps/keyboard nav. Nothing in the fixture shell needs it yet. TanStack Table is the designated pick if tables grow sorting/filtering against real data. Codex consensus (AGREE, 2026-08-18) conditions: wrap primitives behind product-level modules (`ConfirmDialog`, `ConnectionWizard`) rather than spreading Base UI interfaces through routes; run an RR7 production-SSR hydration test before first adoption; import per-primitive; native HTML for ordinary controls; don't mix with React Aria primitive-by-primitive.

## Build & dev integration (round-1 HIGH findings)

The existing Express app keeps working unchanged; the UI is added with the **canonical React Router custom-server pattern** ([reactrouter.com custom server template](https://reactrouter.com/start/framework/custom-server)) — no invented mechanisms.

- **Two builds, both kept**: `tsc` → `dist/` (server, unchanged) and `react-router build` → `build/` (UI client+server bundles). `npm run build` runs both. Dockerfile copies `dist/`, `build/`, and `package.json`; `npm start` stays `node dist/index.js`.
- **Production**: `src/index.ts` mounts `createRequestHandler({ build: await import(BUILD_PATH) })` from `@react-router/express`, plus `express.static("build/client")` with the template's caching headers. `BUILD_PATH` is a **non-literal variable** (as in the official template's `server.js`) so `tsc` never tries to typecheck the generated, declaration-less build output.
- **Development**: the dev script becomes `NODE_ENV=development tsx watch src/index.ts` — npm does not set `NODE_ENV` on its own, and the mode gate depends on it (matches the official template's dev script). In development, `src/index.ts` creates Vite in middleware mode and loads `virtual:react-router/server-build` via `ssrLoadModule` — the upstream custom-server recipe. One process, one port.
- **Test mode (UI handler injection seam)**: `createApp(config, options)` gains `options.uiRequestHandler?` — an injected Express handler mounted at the catch-all position. Production/dev wire the real React Router handler; under Vitest (`NODE_ENV=test`) no real UI is loaded. Server-boundary tests inject a marker stub handler to prove mount ordering (reserved paths bypass it; non-reserved paths reach it); HTML rendering itself is covered by the jsdom/SSR smoke suite, so `npm test` needs no UI build prerequisite.
- **Typecheck**: new `tsconfig.app.json` covering `app/**/*` (with `react-router typegen` for route types); `npm run typecheck` checks both projects. Root tsconfig stays server-only so `dist/` output is unpolluted.

## URL & middleware boundary (round-1 HIGH)

- **Reserved paths (never handled by the UI)**: `/health`, `/api/*`, `/mcp*`, `/oauth/*`, `/attribution`, `/admin`.
- The UI request handler is mounted **after every reserved mount and before the global error middleware**, as the catch-all. UI page paths: `/`, `/sites*`, `/connections*`, `/agents*`, `/access*`, `/signin`.
- Unknown non-reserved paths render the UI's 404 page (HTML). Reserved-path 404s keep returning JSON as today.
- **Legacy `/admin` UI** (`src/admin/page.ts`) stays untouched this phase. The Hub shell links to it as "Legacy admin". Its replacement is decided after the shell is validated — not in this PR.

## Domain model for fixtures (round-1 HIGH — this is the replacement seam)

Fixtures encode the **target** model, expressed so the later real-data swap is an adapter, not a rewrite. Canonical entities:

- **Site** — a storefront/property with 1..n domains, mapped to the existing Brand → Region pair (`Site.brandId`, `Site.regionId`). Site is the UI's organizing unit; Brand/Region remain the backend truth.
- **Account** — a credential (OAuth account, API key). Owned at company level; never "owned" by a site.
- **Resource** — a vendor thing an account can reach (GA4 property, GSC site, Shopify store, Meta page).
- **Connection** — Account + Resource + transport, with **0..n site bindings** (`SiteBinding[]`). Scope is derived: no bindings = company-scoped (Cin7, Klaviyo account); bindings = site-scoped. This supersedes the current `Connection {brandId, regionId}` shape, which cannot express company scope.
- **Transport** (discriminated union): `{ kind: "direct" }` — Hub calls the vendor — or `{ kind: "runtime", runtime: "app-shopify" }` — a dedicated runtime owns the credential.
- **MachineClient** — unique caller identity: `kind` (`agent` | `service` | `worker`), runtime family (Claude/Codex/Hermes/…), owner, scopes, keys with status. "Claude" is a family, not a caller.
- **AppInstall** — per-site module install with its own status (`installed` | `available` | `needs-attention`), aligned with the existing `GatewayAppInstall` concept rather than mere connection existence.

Routes never import fixture arrays directly. Loaders consume a **`HubData` repository interface** (`app/data/hub-data.ts`) implemented by `app/data/fixtures.ts`. Fixture scenarios include: shared account across sites, company-scoped connection, disconnected connection, error-status app install, empty site, unknown host (denied).

## Navigation

Two-level: top bar picks the section; left menu inside sections that need one.

**Overview · Sites · Connections · Agents · Access**

## Screens (all fixture-driven)

### Overview
Status card per connected system; recent-activity list.

### Sites — the organizing unit
- Site list: domains, brand/region, status, connection count, apps count.
- Site detail (left menu: Overview / Connections / Apps):
  - **Connections**: this site's bound connections + "Add connection" stub wizard.
  - **Apps**: rendered from `AppInstall` fixtures — module cards (Sales, Codes, Pre-orders, …) with per-install status and an "Open dashboard" stub link. Availability requires a usable Shopify runtime connection (status-aware, incl. a `needs-attention` example), not mere existence. This is Option C surfaced in the UI: every Shopify site gains the modules from the single app-shopify deployment instead of paying for per-store third-party apps.

### Connections — estate-wide registry
- All connections: system, scope badge (derived `site`/`company`), bound sites, transport badge (`direct` / `runtime: app-shopify`), status, last used.
- Detail view: the tools/surfaces the connection contributes.
- "Connect a system" stub wizard.

### Agents — machines
- `MachineClient` list with kind, runtime family, owner, scopes, key status; "issue key" stub.

### Access — people
Left menu splits the two concerns Codex flagged as conflated:
- **People**: users, role/tier membership, invitation stub.
- **Policies**: hosts/routes/tiers table, **default-deny framing** — the fixture includes an unknown host rendering as "denied".
- **Sign-in** lives at `/signin` outside the authenticated shell (static mock).

## Out of scope (explicitly)

- Real authentication/session handling; any vendor call, OAuth flow, or write
- Wiring to existing Express endpoints (fixtures only)
- The Shopify dashboard itself (lives in app-shopify; Hub links to it)
- Replacing the legacy `/admin` UI
- Dark theme

## Testing (round-1 MED)

- **Server integration (supertest, Node)**: with the marker stub injected via `options.uiRequestHandler`, reserved paths (`/health`, `/api/v1/*`, `/mcp`, `/oauth/*`, `/attribution`, `/admin`) still return their non-HTML responses; representative UI paths (`/`, `/sites`, `/connections`, `/agents`, `/access`, unknown non-reserved path) reach the injected handler.
- **UI smoke (vitest + jsdom, separate test project)**: each route renders against fixture scenarios, including company-scoped rows, Apps eligibility (`needs-attention` case), and the default-deny row.
- Existing gateway tests stay green.

## Rollout

Branch `story/44-hub-ui-shell` → PR → Coolify PR preview is the review surface. Merge only after Lee has clicked through the preview and confirmed the model matches intent.

## Revision 2 — module structure (Lee, 2026-08-18 review)

Supersedes the five-section IA above. Four self-contained modules under `app/modules/<name>/` (own routes, components, data port), top bar rendered from a `MODULES[]` registry. **Permissions are per-module** (each module gets its own Permissions tab), not a central module — the shapes differ per module.

1. **overview** — Coolify app launcher: every app as a clickable tile (name, health, URL), the successor of the old app-Gateway service directory. Permissions facet: tile visibility by tier (Admin/User for approved domains) + per-email app grants.
2. **mcp** — mirrors `GatewayMcpActor`: People (auth-gate emails: domain, last used), API clients, connection tokens; current tools list (`gatewayMcpTools`); Permissions tab: domain/user allow-lists + tool scopes.
3. **api** — API clients + keys (issue/rotate/revoke stubs), access logs (`RecordApiUsage`), change audit (`AuditEvent`); Permissions tab: scope matrix (`gatewayApiScopes`).
4. **sites** — sites (brand+region+domains) with their connections (real domain: brand+region+connector; connectors: Shopify, GSC, Meta Ads, Klaviyo, Outlook, Pipedrive); "Company-wide" group for connections bound to no site; add-connection stub; per-site Apps panel retained.

Agents/Access/Connections as top-level sections are removed; their content is absorbed per the mapping above.

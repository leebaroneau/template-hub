# Module: Sites

## Purpose
Sites are the organizing unit of the estate: each site (storefront/property) owns the connections attached to it, and a site with a working Shopify runtime connection gains the Apps panel (app-shopify merchant modules). Connections that belong to no single site live in a Company-wide group.

## IA
- Route: `/sites` (module id `sites`)
- Index: site list (domains, brand + region, status, connection count, apps count) + **Company-wide** connections group at the bottom.
- Site detail: left menu **Overview · Connections · Apps**.
- Module tabs: **Sites** (default) · **Permissions**.

## Requirements
- **ST-1** Site = brand + region + 1..n domains, mapped to the existing Brand → Region backend truth (`Site.brandId`, `Site.regionId`).
- **ST-2** Site detail Connections tab lists this site's connections and offers "Add connection" (stub wizard in shell phase). Connector set mirrors reality: shopify, google-search-console, meta-ads, klaviyo, outlook, pipedrive (extendable).
- **ST-3** Connection = account + resource + transport with 0..n site bindings; scope is derived (no bindings = company-wide, e.g. Cin7, Klaviyo account). Transport is `direct` (Hub calls vendor) or `runtime` (owner runtime, e.g. `runtime: app-shopify`) — informational badge; consumers see no difference.
- **ST-4** Company-wide group renders on the sites index for connections bound to no site.
- **ST-5** Apps panel appears on sites with a **usable** Shopify runtime connection (status-aware, including a needs-attention state) — merchant module cards (Sales, Codes, Pre-orders, …) with "Open dashboard" link. This is Option C surfaced in the UI: one app-shopify deployment gives every Shopify site the modules, replacing paid per-store apps.
- **ST-6** Fixtures include: shared account across sites, company-wide connection, disconnected connection, empty site, needs-attention app install.
- **ST-7** Permissions tab shows tier and per-email grants for viewing sites or managing their connections and apps.

## Domain & wiring
- Server truth: `src/admin/types.ts` (Brand, Region, Connector, Connection), `src/admin/fixtures.ts`, seeded live data via `scripts/seed-from-dev-api.mjs` (Dev API `/api/internal/brands`), `src/apps/` (installs), OAuth flows in `src/{shopify,google,facebook}-oauth/`.
- Wiring later: sites index over brands/regions; add-connection wizard over the existing OAuth routers + connector registry; Apps over `GatewayAppInstallStore`.
- Note: the current server `Connection {brandId, regionId}` cannot express company scope — the target model (ST-3) supersedes it; wiring includes that migration.

## Permissions facet
Site-specific: who may view sites or manage their connections and apps. Admin/User tier defaults can be supplemented with per-email grants.

## Open questions
- Does a "site" ever span brands (shared domains)? Current answer: no.
- Where does the Cin7 order-write path surface once marketplaces land (per app-shopify rollout step 7)?

## Changelog
- 2026-08-18 — Implemented the site registry, Company-wide group, detail panels, connection stub and Sites permissions fixture.
- 2026-08-18 — Created. Absorbed the estate-wide Connections module into Sites (Lee, module decision): "Sites should have all the connections that can be added to a site."

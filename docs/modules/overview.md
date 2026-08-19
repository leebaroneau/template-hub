# Module: Overview

## Purpose
The landing page and app launcher: every app running on Coolify as a clickable tile, so anyone signed in can jump to the app they need. Successor of the old `app-Gateway` service directory (Coolify `haverford.menu.*` label era).

## IA
- Route: `/` (module id `overview`)
- Tabs: **Apps** (default) · **Permissions**
- Apps tab: grid of tiles — app name, one-line description, health status dot, "Open" link. Clicking opens the app's URL (stub in shell phase).
- Permissions tab: who sees which tiles.

## Requirements
- **OV-1** Every Coolify-deployed app appears as a tile (fixture set in shell phase: koenig-sales, quote-webhooks, agent-haverford, paperclip, twenty-crm, app-shopify dashboard).
- **OV-2** Tiles show live health (Coolify status) — fixture statuses in shell phase, including at least one unhealthy example.
- **OV-3** Tile visibility respects the two user permission modes: tier rows (Admin/User for approved domains — marketing users) and per-email app grants for specific people.
- **OV-4** Apps may carry their own internal permissions (e.g. koenig-sales); the Hub does not model those — a tile may note "app-managed permissions".
- **OV-5** Estate health summary and recent activity are secondary to the launcher (the launcher is the point of this page).

## Domain & wiring
- Entities: `CoolifyApp { id, name, description, url, health, permissionsNote }`, visibility rules `{ tier | emailGrant }`.
- Wiring later: `src/coolify/client.ts` (CoolifyClient exists) for app list + health; visibility rules from the access store.

## Permissions facet
Tile visibility only. Admin tier sees all tiles + this module's Permissions tab; User tier sees granted/default tiles.

## Open questions
- Should tiles deep-link with SSO context once real auth lands?
- Does the launcher include non-Coolify destinations (e.g. external SaaS shortcuts)?

## Changelog
- 2026-08-18 — Implemented the fixture-backed app launcher and module-owned visibility data port.
- 2026-08-18 — Created. Overview redefined from "status cards" to Coolify app launcher (Lee, review round 1).

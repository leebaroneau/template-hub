# AGENTS.md — template-hub (the Hub)

The Hub is the consolidation target for auth-gate + Haverford Dev API + gateway surfaces. Business name: **Hub**. "Gateway" is retired as a product name.

## Rules for agents working in this repo

1. **Module docs are the requirements source of truth.** Before changing anything under `app/modules/<name>/`, read `docs/modules/<name>.md`. Any change to a module's behavior, routes, tabs, data port, or permissions MUST update its doc in the same commit: adjust requirements (stable IDs, never renumber — strike through superseded ones) and append a dated Changelog line. Start at [docs/modules/README.md](docs/modules/README.md) for the IA shape and decided principles.
2. **Design spec:** `docs/specs/2026-08-18-hub-ui-shell-design.md` (consensus-reviewed). Revision blocks at the end supersede earlier sections.
3. **Reserved gateway paths are never UI routes:** `/health`, `/api/*`, `/mcp*` JSON-RPC, `/oauth/*`, `/attribution`, `/admin`. The UI mounts as the catch-all behind them (`options.uiRequestHandler` seam in `src/index.ts`).
4. **Don't break the gateway.** `src/` is the live MCP gateway serving brands in production. UI work must keep `npm run typecheck` and `npm test` green (server boundary suite + UI suite).
5. **UI stack is fixed:** React Router 7 framework mode + plain CSS (Koenig sales design language, neutral navy accent). No Tailwind, no component library yet — Base UI is the designated library when real interactivity lands (see spec conditions).
6. Issue-first workflow: GitHub issue → `type/<#>-slug` branch → PR with `Fixes #<#>`.

# Module: API

## Purpose
Administration of the Hub's HTTP API surface: API clients and their keys, access logs (who called what), and the change audit (what was changed, by whom, when).

## IA
- Route: `/api-clients` (module id `api`, nav label "API"). **Never `/api`** — that path is the reserved gateway API itself.
- Tabs: **Clients & keys** (default) · **Access logs** · **Audit** · **Permissions**

## Requirements
- **API-1** Clients & keys: list API clients (name, type service/agent/worker, owner, status) with their keys (label, preview, status, created/rotated/last-used); issue / rotate / revoke actions (stubs in shell phase).
- **API-2** Access logs: route, method, status code, actor (client or auth-gate email), scope used, duration — mirrors `RecordApiUsageInput`.
- **API-3** Audit ("what was changed"): action, target type + id, detail, actor, timestamp — mirrors `AuditEvent`.
- **API-4** Permissions tab: the scope matrix — every `gatewayApiScopes` value × client, showing which client holds which scope.
- **API-5** Key secrets are shown once at issue time only (fixture models the "shown once" pattern; never render stored secrets).

## Domain & wiring
- Server truth: `src/access/types.ts` (`gatewayApiScopes`, `CreateApiClientInput`, `ApiKeyWithSecret`, `RecordApiUsageInput`, `AccessAuditInput`), `src/access/store.ts` (SQLite store — clients, keys, usage, audit already persisted).
- Wiring later: thin read endpoints over `GatewayAccessStore`; mutations reuse existing store methods.

## Permissions facet
API-specific: scope grants per client (`gatewayApiScopes`). Distinct from MCP allow-lists and app-tile visibility.

## Open questions
- Log retention/pagination policy once real data flows.
- Should auth-gate (human) API calls appear in the same access log view or a separate one?

## Changelog
- 2026-08-18 — Implemented clients/keys, access logs, audit and the live `gatewayApiScopes` matrix over a module-owned fixture adapter.
- 2026-08-18 — Created (Lee, review round 1: API split out as its own module with keys, access logs, and audit).

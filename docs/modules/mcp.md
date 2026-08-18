# Module: MCP

## Purpose
Everything about the Hub's MCP surface: who is connected (people first — individual users connect their MCP clients), which API clients and connection tokens exist, what tools are currently served, and the permissions governing all of it.

## IA
- Route: `/mcp` (module id `mcp`). The JSON-RPC endpoints themselves stay reserved (`/mcp`, `/mcp/v1`, `/mcp/v1/connections/:id` — server, not UI; UI route wins only for HTML `Accept` via boundary rules — see spec).
- Tabs: **People** (default) · **Clients** · **Connection tokens** · **Tools** · **Permissions**

## Requirements
- **MCP-1** People tab mirrors the real primary actor type: auth-gate users (`x-auth-gate-email`) — email, domain, effective scopes, last used. Individual users connecting is the NORMAL case, not an edge case.
- **MCP-2** Clients tab lists `api_client` actors (service/agent/worker) with their keys and scopes.
- **MCP-3** Connection tokens tab lists per-connection MCP tokens (`/mcp/v1/connections/:id` access).
- **MCP-4** Tools tab lists the currently served MCP tools with each tool's required scope (mirrors `gatewayMcpTools` + `requiredScopeForGatewayMcpTool`).
- **MCP-5** Permissions tab shows: allowed domains list, allowed users list (the two auth-gate allow-lists), and the tool↔scope matrix.
- **MCP-6** Actor model in fixtures mirrors `GatewayMcpActor` exactly (three variants: auth_gate, api_client, connection_token).

## Domain & wiring
- Server truth: `src/mcp-v1/auth.ts` (actor auth), `src/mcp-v1/types.ts` (`GatewayMcpActor`), `src/mcp-v1/tools.ts`, `src/access/store.ts` (clients/keys/usage), config `mcpAuthGateAllowedDomains` / `mcpAuthGateAllowedUsers`.
- Wiring later: read-only endpoints over the access store + config; usage from `recordUsage`.

## Permissions facet
MCP-specific: connection allow-lists (domain/user) + tool scopes. Distinct from API scopes and app-tile visibility by design.

## Open questions
- Should individual users get personal MCP tokens (instead of riding auth-gate headers) once real auth lands?
- Per-user tool visibility vs. per-scope only?

## Changelog
- 2026-08-18 — Implemented People, Clients, Connection tokens, Tools and Permissions routes over a module-owned fixture adapter.
- 2026-08-18 — Created. Replaced the "Agents = MachineClient" model after Lee's review: individuals connecting to the MCP are the primary case; module renamed Agents → MCP.

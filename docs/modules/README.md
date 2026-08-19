# Hub Modules — IA & Requirements Index

Living technical documentation for LLM agents and humans. **One doc per module.** Any change to `app/modules/<name>/` (behavior, routes, tabs, data port, permissions) MUST update `docs/modules/<name>.md` in the same commit — requirements get a stable ID so nothing is silently lost across changes.

## The IA shape

```
Hub  (top bar — rendered from app/modules/registry.ts)
│
├── Overview      /                Coolify app launcher (successor of the old app-Gateway directory)
│     └── tabs: Apps · Permissions
├── MCP           /mcp             Who/what is connected to the MCP, current tools
│     └── tabs: People · Clients · Connection tokens · Tools · Permissions
├── API           /api-clients     API clients, keys, logs, audit   (URL ≠ /api: that's the reserved gateway API)
│     └── tabs: Clients & keys · Access logs · Audit · Permissions
└── Sites         /sites           Sites and the connections attached to them
      ├── index: site list + "Company-wide" connections group
      └── site detail: Overview · Connections · Apps

Shell-level (not modules): /signin, UI 404, "Legacy admin" footer link → /admin
```

## Principles (decided, do not re-litigate without Lee)

1. **Modules are self-contained**: `app/modules/<name>/` owns its components and a data port (types + fixture impl). Routes stay thin files under `app/routes/` importing from the module. Backend wiring is per-module, done later, independently.
2. **Permissions are per-module** — each module has its own Permissions tab; the shapes genuinely differ (tile visibility ≠ tool scopes ≠ API scopes). There is no central permissions module.
3. **User permission modes** (apply wherever a module shows people-access): **Tiers** (Admin / User) for all approved-domain email addresses (marketing users); **Email grants** for specific people needing specific apps.
4. Fixture data mirrors the real server domain (`src/admin/types.ts`, `src/mcp-v1/`, `src/access/`, `src/apps/`) so wiring is an adapter swap, not a redesign.
5. Reserved gateway paths are never UI routes: `/health`, `/api/*`, `/mcp*` (the JSON-RPC endpoints), `/oauth/*`, `/attribution`, `/admin`.

## Module docs

| Module | Doc | UI route |
| :-- | :-- | :-- |
| Overview | [overview.md](overview.md) | `/` |
| MCP | [mcp.md](mcp.md) | `/mcp` |
| API | [api.md](api.md) | `/api-clients` |
| Sites | [sites.md](sites.md) | `/sites` |

## Doc format (keep uniform)

Each module doc has: **Purpose** · **IA** (routes/tabs) · **Requirements** (stable IDs `XX-n`, never renumber; strike through superseded ones) · **Domain & wiring** (entities, the `src/` files that will back them) · **Permissions facet** · **Open questions** · **Changelog** (dated).

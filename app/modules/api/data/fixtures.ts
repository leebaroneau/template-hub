import { gatewayApiScopes } from "../../../../src/access/types.js";
import type { GatewayApiScope } from "../../../../src/access/types.js";
import type { ApiClient, AuditEvent } from "../../../../src/admin/types.js";
import type { ApiAccessLog, ApiData, ApiSnapshot } from "./api-data";

const clients: ApiClient[] = [
  {
    id: "client_marketing_ops",
    name: "Marketing Ops",
    type: "service",
    status: "active",
    scopes: [
      "brands.read",
      "regions.read",
      "connectors.read",
      "connections.read",
      "api_clients.read",
      "audit.read",
      "apps.read",
    ],
    owner: "Marketing Ops",
    lastUsedAt: "2026-08-18T06:14:00.000Z",
    requestCount24h: 218,
    errorRate24h: 0.01,
    keys: [
      {
        id: "key_marketing_primary",
        label: "Primary",
        preview: "gw_live_mkt_...A1B2",
        fingerprint: "fixture-marketing-primary",
        status: "active",
        createdAt: "2026-07-26T00:01:00.000Z",
        rotatedAt: "2026-08-12T00:01:00.000Z",
        lastUsedAt: "2026-08-18T06:14:00.000Z",
      },
    ],
  },
  {
    id: "client_agent_haverford",
    name: "Agent Haverford",
    type: "agent",
    status: "active",
    scopes: [
      "brands.read",
      "regions.read",
      "connectors.read",
      "connections.read",
      "mcp.read",
      "apps.read",
    ],
    owner: "Platform",
    lastUsedAt: "2026-08-18T06:12:00.000Z",
    requestCount24h: 782,
    errorRate24h: 0.03,
    keys: [
      {
        id: "key_agent_haverford_primary",
        label: "Coolify production",
        preview: "gw_live_agent_...E5F6",
        fingerprint: "fixture-agent-haverford-primary",
        status: "active",
        createdAt: "2026-07-02T00:21:00.000Z",
        lastUsedAt: "2026-08-18T06:12:00.000Z",
      },
    ],
  },
  {
    id: "client_platform_admin",
    name: "Platform Admin",
    type: "service",
    status: "active",
    scopes: [...gatewayApiScopes],
    owner: "Platform",
    lastUsedAt: "2026-08-18T05:55:00.000Z",
    requestCount24h: 34,
    errorRate24h: 0,
    keys: [
      {
        id: "key_platform_admin_primary",
        label: "Primary",
        preview: "gw_live_admin_...K9L2",
        fingerprint: "fixture-platform-admin-primary",
        status: "active",
        createdAt: "2026-08-01T00:00:00.000Z",
        lastUsedAt: "2026-08-18T05:55:00.000Z",
      },
      {
        id: "key_platform_admin_legacy",
        label: "Legacy",
        preview: "gw_live_admin_...R4T7",
        fingerprint: "fixture-platform-admin-legacy",
        status: "revoked",
        createdAt: "2026-06-01T00:00:00.000Z",
        revokedAt: "2026-08-01T00:00:00.000Z",
      },
    ],
  },
];

const accessLogs: ApiAccessLog[] = [
  {
    id: "usage_001",
    clientId: "client_marketing_ops",
    keyId: "key_marketing_primary",
    route: "/api/v1/connections",
    method: "GET",
    statusCode: 200,
    scope: "connections.read",
    durationMs: 42,
    actor: "Marketing Ops",
    occurredAt: "2026-08-18T06:14:00.000Z",
  },
  {
    id: "usage_002",
    route: "/api/v1/apps",
    method: "GET",
    statusCode: 200,
    scope: "apps.read",
    durationMs: 31,
    actor: "lee@haverford.com.au",
    occurredAt: "2026-08-18T06:08:00.000Z",
  },
  {
    id: "usage_003",
    clientId: "client_agent_haverford",
    keyId: "key_agent_haverford_primary",
    route: "/api/v1/api-clients",
    method: "POST",
    statusCode: 403,
    scope: "api_clients.write",
    durationMs: 18,
    actor: "Agent Haverford",
    occurredAt: "2026-08-18T05:59:00.000Z",
  },
];

const auditEvents: AuditEvent[] = [
  {
    id: "audit_003",
    action: "api_key.rotated",
    targetType: "api_key",
    targetId: "key_marketing_primary",
    detail: "Marketing Ops primary key rotated.",
    actor: "lee@haverford.com.au",
    timestamp: "2026-08-12T00:01:00.000Z",
  },
  {
    id: "audit_002",
    action: "connection.updated",
    targetType: "connection",
    targetId: "connection_catnets_au_meta_ads",
    detail: "Meta Ads connection marked as needing reconnection.",
    actor: "emma@haverford.com.au",
    timestamp: "2026-08-11T22:40:00.000Z",
  },
  {
    id: "audit_001",
    action: "api_client.created",
    targetType: "api_client",
    targetId: "client_agent_haverford",
    detail: "Agent Haverford API client created.",
    actor: "lee@haverford.com.au",
    timestamp: "2026-07-02T00:20:00.000Z",
  },
];

function isClientScope(scope: string): scope is GatewayApiScope {
  return (gatewayApiScopes as readonly string[]).includes(scope);
}

function snapshot(): ApiSnapshot {
  return {
    clients,
    accessLogs,
    auditEvents,
    scopeGrants: gatewayApiScopes.map((scope) => ({
      scope,
      clientIds: clients
        .filter((client) => client.scopes.some((clientScope) => isClientScope(clientScope) && clientScope === scope))
        .map((client) => client.id),
    })),
  };
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export function createFixtureApiData(): ApiData {
  return {
    async getSnapshot() {
      return clone(snapshot());
    },
  };
}

export const apiData: ApiData = createFixtureApiData();

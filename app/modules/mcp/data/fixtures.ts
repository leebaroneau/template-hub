import type { ConnectionTokenRecord } from "../../../../src/access/connection-tokens.js";
import type { GatewayApiScope } from "../../../../src/access/types.js";
import type { ApiClient } from "../../../../src/admin/types.js";
import { gatewayMcpTools, requiredScopeForGatewayMcpTool } from "../../../../src/mcp-v1/tools.js";
import type { McpData, McpPersonActor, McpSnapshot, McpTool } from "./mcp-data";

const people: McpPersonActor[] = [
  {
    type: "auth_gate",
    authMethod: "auth_gate",
    actorId: "lee@haverford.com.au",
    email: "lee@haverford.com.au",
    domain: "haverford.com.au",
    scopes: ["mcp.read"],
    lastUsedAt: "2026-08-18T06:18:00.000Z",
  },
  {
    type: "auth_gate",
    authMethod: "auth_gate",
    actorId: "emma@haverford.com.au",
    email: "emma@haverford.com.au",
    domain: "haverford.com.au",
    scopes: ["mcp.read"],
    lastUsedAt: "2026-08-18T05:46:00.000Z",
  },
  {
    type: "auth_gate",
    authMethod: "auth_gate",
    actorId: "marketing@koenigmachinery.com.au",
    email: "marketing@koenigmachinery.com.au",
    domain: "koenigmachinery.com.au",
    scopes: ["mcp.read"],
    lastUsedAt: "2026-08-17T23:10:00.000Z",
  },
];

const clients: ApiClient[] = [
  {
    id: "api_client_agent_haverford",
    name: "Agent Haverford",
    type: "agent",
    status: "active",
    scopes: ["mcp.read", "brands.read", "regions.read", "connections.read", "apps.read"],
    owner: "Platform",
    lastUsedAt: "2026-08-18T06:12:00.000Z",
    requestCount24h: 428,
    errorRate24h: 0.01,
    keys: [
      {
        id: "api_key_agent_haverford_primary",
        label: "Coolify production",
        preview: "gw_live_agent_...5K8P",
        fingerprint: "fixture-agent-haverford-primary",
        status: "active",
        createdAt: "2026-07-02T00:00:00.000Z",
        lastUsedAt: "2026-08-18T06:12:00.000Z",
      },
    ],
  },
  {
    id: "api_client_reporting_worker",
    name: "Reporting Worker",
    type: "worker",
    status: "active",
    scopes: ["mcp.read", "brands.read", "connections.read"],
    owner: "Marketing Ops",
    lastUsedAt: "2026-08-18T04:31:00.000Z",
    requestCount24h: 96,
    errorRate24h: 0,
    keys: [
      {
        id: "api_key_reporting_worker_primary",
        label: "Primary",
        preview: "gw_live_report_...2C4N",
        fingerprint: "fixture-reporting-worker-primary",
        status: "active",
        createdAt: "2026-07-12T00:00:00.000Z",
        lastUsedAt: "2026-08-18T04:31:00.000Z",
      },
    ],
  },
];

const connectionTokens: ConnectionTokenRecord[] = [
  {
    id: "connection_token_koenig_shopify",
    apiKeyId: "api_key_connection_koenig_shopify",
    clientId: "api_client_connection_koenig_shopify",
    connectionId: "connection_koenig_au_shopify",
    brandId: "brand_koenig_machinery",
    regionId: "region_koenig_au",
    connectorSlug: "shopify",
    label: "Koenig Shopify MCP",
    preview: "gw_live_conn_...8P2Q",
    fingerprint: "fixture-connection-koenig-shopify",
    status: "active",
    createdAt: "2026-08-01T01:00:00.000Z",
    createdBy: "lee@haverford.com.au",
    lastUsedAt: "2026-08-18T05:58:00.000Z",
  },
  {
    id: "connection_token_catnets_meta",
    apiKeyId: "api_key_connection_catnets_meta",
    clientId: "api_client_connection_catnets_meta",
    connectionId: "connection_catnets_au_meta_ads",
    brandId: "brand_catnets",
    regionId: "region_catnets_au",
    connectorSlug: "meta-ads",
    label: "Catnets Meta MCP",
    preview: "gw_live_conn_...4J1M",
    fingerprint: "fixture-connection-catnets-meta",
    status: "revoked",
    createdAt: "2026-07-20T00:00:00.000Z",
    createdBy: "lee@haverford.com.au",
    revokedAt: "2026-08-15T00:00:00.000Z",
    revokedBy: "lee@haverford.com.au",
  },
];

function currentTools(): McpTool[] {
  return gatewayMcpTools.map((tool) => {
    const requiredScope = requiredScopeForGatewayMcpTool(tool.name);
    if (!requiredScope) {
      throw new Error(`MCP fixture is missing a required scope for ${tool.name}`);
    }
    return { name: tool.name, description: tool.description, requiredScope };
  });
}

const allowedDomains = ["haverford.com.au", "koenigmachinery.com.au"];
const allowedUsers = ["agency@northshoredigital.com.au"];

function snapshot(): McpSnapshot {
  const tools = currentTools();
  return {
    people,
    clients,
    connectionTokens,
    tools,
    permissions: { allowedDomains, allowedUsers, toolScopes: tools },
  };
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export function createFixtureMcpData(): McpData {
  return {
    async getSnapshot() {
      return clone(snapshot());
    },
  };
}

export const mcpData: McpData = createFixtureMcpData();

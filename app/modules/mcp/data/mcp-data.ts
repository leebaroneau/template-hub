import type { ConnectionTokenRecord } from "../../../../src/access/connection-tokens.js";
import type { GatewayApiScope } from "../../../../src/access/types.js";
import type { ApiClient } from "../../../../src/admin/types.js";

export interface McpPersonActor {
  type: "auth_gate";
  authMethod: "auth_gate";
  actorId: string;
  email: string;
  domain: string;
  scopes: GatewayApiScope[];
  lastUsedAt?: string;
}

export interface McpTool {
  name: string;
  description: string;
  requiredScope: GatewayApiScope;
}

export interface McpPermissions {
  allowedDomains: string[];
  allowedUsers: string[];
  toolScopes: McpTool[];
}

export interface McpSnapshot {
  people: McpPersonActor[];
  clients: ApiClient[];
  connectionTokens: ConnectionTokenRecord[];
  tools: McpTool[];
  permissions: McpPermissions;
}

export interface McpData {
  getSnapshot(): Promise<McpSnapshot>;
}

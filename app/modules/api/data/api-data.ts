import type { GatewayApiScope, RecordApiUsageInput } from "../../../../src/access/types.js";
import type { ApiClient, AuditEvent } from "../../../../src/admin/types.js";

export interface ApiAccessLog extends RecordApiUsageInput {
  id: string;
  actor: string;
  occurredAt: string;
}

export interface ApiScopeGrant {
  scope: GatewayApiScope;
  clientIds: string[];
}

export interface ApiSnapshot {
  clients: ApiClient[];
  accessLogs: ApiAccessLog[];
  auditEvents: AuditEvent[];
  scopeGrants: ApiScopeGrant[];
}

export interface ApiData {
  getSnapshot(): Promise<ApiSnapshot>;
}

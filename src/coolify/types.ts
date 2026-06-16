export interface CoolifyClientConfig {
  apiBaseUrl?: string;
  apiToken?: string;
  dashboardUrl?: string;
  fetchImpl?: typeof fetch;
}

export interface CoolifyResourceSummary {
  id: string;
  uuid: string;
  name: string;
  type: string;
  status?: string;
  serverStatus?: string;
  fqdn?: string;
  domains: string[];
  buildPack?: string;
  gitRepository?: string;
  gitBranch?: string;
  projectId?: string;
  environmentId?: string;
  updatedAt?: string;
  lastOnlineAt?: string;
}

export interface CoolifyInventory {
  configured: boolean;
  apiBaseUrl?: string;
  dashboardUrl?: string;
  fetchedAt: string;
  resources: CoolifyResourceSummary[];
  counts: {
    total: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
  };
  error?: string;
}

export interface CoolifyInventoryProvider {
  getInventory(): Promise<CoolifyInventory>;
}

import type {
  CoolifyClientConfig,
  CoolifyInventory,
  CoolifyInventoryProvider,
  CoolifyResourceSummary,
} from "./types.js";

type CoolifyResourceRecord = Record<string, unknown>;

const collectionFallbackPaths = ["applications", "services", "databases"];

export class CoolifyClient implements CoolifyInventoryProvider {
  private readonly apiBaseUrl?: string;
  private readonly apiToken?: string;
  private readonly dashboardUrl?: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: CoolifyClientConfig) {
    this.apiBaseUrl = normalizeApiBaseUrl(config.apiBaseUrl);
    this.apiToken = config.apiToken;
    this.dashboardUrl = normalizeDashboardUrl(config.dashboardUrl);
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async getInventory(): Promise<CoolifyInventory> {
    const fetchedAt = new Date().toISOString();
    if (!this.apiBaseUrl || !this.apiToken) {
      return {
        configured: false,
        apiBaseUrl: this.apiBaseUrl,
        dashboardUrl: this.dashboardUrl,
        fetchedAt,
        resources: [],
        counts: emptyCounts(),
        error: "Coolify API is not configured.",
      };
    }

    try {
      const rawResources = await this.fetchResources();
      const resources = rawResources
        .map((resource) => normalizeResource(resource))
        .filter((resource): resource is CoolifyResourceSummary => Boolean(resource))
        .sort((left, right) => left.name.localeCompare(right.name));

      return {
        configured: true,
        apiBaseUrl: this.apiBaseUrl,
        dashboardUrl: this.dashboardUrl,
        fetchedAt,
        resources,
        counts: summarizeResources(resources),
      };
    } catch (error) {
      return {
        configured: true,
        apiBaseUrl: this.apiBaseUrl,
        dashboardUrl: this.dashboardUrl,
        fetchedAt,
        resources: [],
        counts: emptyCounts(),
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  private async fetchResources(): Promise<CoolifyResourceRecord[]> {
    try {
      return await this.getArray("resources");
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }

    const collections = await Promise.all(
      collectionFallbackPaths.map(async (path) => {
        try {
          return await this.getArray(path);
        } catch (error) {
          if (isNotFound(error)) return [];
          throw error;
        }
      }),
    );

    return collections.flat();
  }

  private async getArray(path: string): Promise<CoolifyResourceRecord[]> {
    const response = await this.fetchImpl(`${this.apiBaseUrl}/${path}`, {
      headers: {
        authorization: `Bearer ${this.apiToken}`,
        accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new CoolifyApiError(
        response.status,
        `Coolify ${path} returned ${response.status}`,
      );
    }

    const payload = (await response.json()) as unknown;
    if (Array.isArray(payload)) return payload as CoolifyResourceRecord[];
    if (
      payload &&
      typeof payload === "object" &&
      Array.isArray((payload as { data?: unknown }).data)
    ) {
      return (payload as { data: CoolifyResourceRecord[] }).data;
    }

    return [];
  }
}

class CoolifyApiError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

function isNotFound(error: unknown): boolean {
  return error instanceof CoolifyApiError && error.statusCode === 404;
}

function normalizeApiBaseUrl(value?: string): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return undefined;
  return trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
}

function normalizeDashboardUrl(value?: string): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().replace(/\/+$/, "");
  return trimmed || undefined;
}

function normalizeResource(
  resource: CoolifyResourceRecord,
): CoolifyResourceSummary | undefined {
  const uuid = stringField(resource.uuid) ?? stringField(resource.id);
  const name = stringField(resource.name) ?? stringField(resource.description);
  if (!uuid || !name) return undefined;

  const domains = parseDomains(resource.fqdn).concat(
    parseDomains(resource.docker_compose_domains),
  );

  return {
    id: stringField(resource.id) ?? uuid,
    uuid,
    name,
    type: stringField(resource.type) ?? "resource",
    status: stringField(resource.status),
    serverStatus: stringField(resource.server_status),
    fqdn: stringField(resource.fqdn),
    domains: [...new Set(domains)],
    buildPack: stringField(resource.build_pack),
    gitRepository: stringField(resource.git_repository),
    gitBranch: stringField(resource.git_branch),
    projectId: stringField(resource.repository_project_id),
    environmentId: stringField(resource.environment_id),
    updatedAt: stringField(resource.updated_at),
    lastOnlineAt: stringField(resource.last_online_at),
  };
}

function stringField(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return undefined;
}

function parseDomains(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value.flatMap(parseDomains);
  if (typeof value !== "string") return [];

  const trimmed = value.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      return parseDomains(JSON.parse(trimmed) as unknown);
    } catch {
      return [];
    }
  }

  return trimmed
    .split(",")
    .map((domain) => domain.trim())
    .filter(Boolean);
}

function summarizeResources(resources: CoolifyResourceSummary[]) {
  const counts = emptyCounts();
  counts.total = resources.length;

  for (const resource of resources) {
    counts.byType[resource.type] = (counts.byType[resource.type] ?? 0) + 1;
    const status = resource.serverStatus ?? resource.status ?? "unknown";
    counts.byStatus[status] = (counts.byStatus[status] ?? 0) + 1;
  }

  return counts;
}

function emptyCounts(): CoolifyInventory["counts"] {
  return {
    total: 0,
    byType: {},
    byStatus: {},
  };
}

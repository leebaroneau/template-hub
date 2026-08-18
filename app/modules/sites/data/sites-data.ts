import type { ConnectionStatus, GatewayBackendType } from "../../../../src/admin/types.js";

export type ConnectorSlug =
  | "shopify"
  | "google-search-console"
  | "meta-ads"
  | "klaviyo"
  | "outlook"
  | "pipedrive";

export interface Site {
  id: string;
  name: string;
  domains: string[];
  brandId: string;
  brandName: string;
  regionId: string;
  regionName: string;
  status: "connected" | "needs-attention" | "empty";
}

export interface SiteBinding {
  siteId: string;
  label: "primary" | "shared";
}

export type ConnectionTransport =
  | { kind: "direct" }
  | { kind: "runtime"; runtime: "app-shopify" };

export interface SiteConnection {
  id: string;
  displayName: string;
  brandId: string;
  regionId: string;
  connectorId: string;
  connectorSlug: ConnectorSlug;
  connectorName: string;
  backendType: GatewayBackendType;
  status: ConnectionStatus;
  siteBindings: SiteBinding[];
  transport: ConnectionTransport;
  lastUsedAt?: string;
  lastError?: string;
}

export interface SiteAppInstall {
  id: string;
  siteId: string;
  slug: "sales" | "codes" | "pre-orders";
  name: string;
  description: string;
  status: "installed" | "available" | "needs-attention";
  dashboardUrl?: string;
  statusDetail?: string;
}

export interface SitePermission {
  principal: string;
  type: "tier" | "email";
  access: "manage" | "view";
  siteIds: string[];
}

export interface SitesSnapshot {
  sites: Site[];
  connections: SiteConnection[];
  appInstalls: SiteAppInstall[];
  permissions: SitePermission[];
}

export interface SitesData {
  getSnapshot(): Promise<SitesSnapshot>;
}

export function connectionTransportLabel(transport: ConnectionTransport): string {
  return transport.kind === "direct" ? "direct" : `runtime: ${transport.runtime}`;
}

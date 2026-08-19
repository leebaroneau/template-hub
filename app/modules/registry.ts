export interface HubModule {
  id: "overview" | "mcp" | "api" | "sites";
  label: string;
  entryPath: string;
  description: string;
}

export const MODULES: readonly HubModule[] = [
  {
    id: "overview",
    label: "Overview",
    entryPath: "/",
    description: "Launch and monitor apps running across the Haverford estate.",
  },
  {
    id: "mcp",
    label: "MCP",
    entryPath: "/mcp",
    description: "Manage MCP actors, clients, connection tokens, tools and permissions.",
  },
  {
    id: "api",
    label: "API",
    entryPath: "/api-clients",
    description: "Manage API clients, keys, access logs, audit events and scopes.",
  },
  {
    id: "sites",
    label: "Sites",
    entryPath: "/sites",
    description: "Manage sites, their connections and installed apps.",
  },
] as const;

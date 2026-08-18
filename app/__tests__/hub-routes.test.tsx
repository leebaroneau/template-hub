import type { ComponentType } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider, type LoaderFunction, type RouteObject } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import RootApp from "~/root";
import HubShell from "~/routes/_shell";
import Overview, { loader as overviewLoader } from "~/routes/_shell._index";
import OverviewPermissions, { loader as overviewPermissionsLoader } from "~/routes/_shell.overview.permissions";
import McpLayout from "~/routes/_shell.mcp";
import McpPeople, { loader as mcpPeopleLoader } from "~/routes/_shell.mcp._index";
import McpClients, { loader as mcpClientsLoader } from "~/routes/_shell.mcp.clients";
import McpConnectionTokens, { loader as mcpTokensLoader } from "~/routes/_shell.mcp.connection-tokens";
import McpTools, { loader as mcpToolsLoader } from "~/routes/_shell.mcp.tools";
import McpPermissions, { loader as mcpPermissionsLoader } from "~/routes/_shell.mcp.permissions";
import ApiLayout from "~/routes/_shell.api-clients";
import ApiClients, { loader as apiClientsLoader } from "~/routes/_shell.api-clients._index";
import ApiAccessLogs, { loader as apiLogsLoader } from "~/routes/_shell.api-clients.access-logs";
import ApiAudit, { loader as apiAuditLoader } from "~/routes/_shell.api-clients.audit";
import ApiPermissions, { loader as apiPermissionsLoader } from "~/routes/_shell.api-clients.permissions";
import SitesLayout from "~/routes/_shell.sites";
import SitesIndex, { loader as sitesLoader } from "~/routes/_shell.sites._index";
import SitesPermissions, { loader as sitesPermissionsLoader } from "~/routes/_shell.sites.permissions";
import ConnectSite from "~/routes/_shell.sites.connect";
import SiteDetailLayout, { loader as siteDetailLoader } from "~/routes/_shell.sites.$siteId";
import SiteOverview, { loader as siteOverviewLoader } from "~/routes/_shell.sites.$siteId._index";
import SiteConnections, { loader as siteConnectionsLoader } from "~/routes/_shell.sites.$siteId.connections";
import SiteApps, { loader as siteAppsLoader } from "~/routes/_shell.sites.$siteId.apps";
import SignIn from "~/routes/signin";
import NotFound, { loader as notFoundLoader } from "~/routes/_shell.$";

function component<P>(value: ComponentType<P>): ComponentType {
  return value as ComponentType;
}

function routeLoader(value: unknown): LoaderFunction {
  return value as LoaderFunction;
}

function routes(): RouteObject[] {
  return [
    {
      path: "/",
      Component: RootApp,
      children: [
        {
          Component: HubShell,
          children: [
            { index: true, loader: routeLoader(overviewLoader), Component: component(Overview) },
            { path: "overview/permissions", loader: routeLoader(overviewPermissionsLoader), Component: component(OverviewPermissions) },
            {
              path: "mcp",
              Component: McpLayout,
              children: [
                { index: true, loader: routeLoader(mcpPeopleLoader), Component: component(McpPeople) },
                { path: "clients", loader: routeLoader(mcpClientsLoader), Component: component(McpClients) },
                { path: "connection-tokens", loader: routeLoader(mcpTokensLoader), Component: component(McpConnectionTokens) },
                { path: "tools", loader: routeLoader(mcpToolsLoader), Component: component(McpTools) },
                { path: "permissions", loader: routeLoader(mcpPermissionsLoader), Component: component(McpPermissions) },
              ],
            },
            {
              path: "api-clients",
              Component: ApiLayout,
              children: [
                { index: true, loader: routeLoader(apiClientsLoader), Component: component(ApiClients) },
                { path: "access-logs", loader: routeLoader(apiLogsLoader), Component: component(ApiAccessLogs) },
                { path: "audit", loader: routeLoader(apiAuditLoader), Component: component(ApiAudit) },
                { path: "permissions", loader: routeLoader(apiPermissionsLoader), Component: component(ApiPermissions) },
              ],
            },
            {
              path: "sites",
              Component: SitesLayout,
              children: [
                { index: true, loader: routeLoader(sitesLoader), Component: component(SitesIndex) },
                { path: "permissions", loader: routeLoader(sitesPermissionsLoader), Component: component(SitesPermissions) },
                { path: "connect", Component: ConnectSite },
                {
                  path: ":siteId",
                  loader: routeLoader(siteDetailLoader),
                  Component: component(SiteDetailLayout),
                  children: [
                    { index: true, loader: routeLoader(siteOverviewLoader), Component: component(SiteOverview) },
                    { path: "connections", loader: routeLoader(siteConnectionsLoader), Component: component(SiteConnections) },
                    { path: "apps", loader: routeLoader(siteAppsLoader), Component: component(SiteApps) },
                  ],
                },
              ],
            },
            { path: "*", loader: routeLoader(notFoundLoader), Component: NotFound },
          ],
        },
        { path: "signin", Component: SignIn },
      ],
    },
  ];
}

function renderPath(path: string) {
  const router = createMemoryRouter(routes(), { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => cleanup());

describe("Hub module routes", () => {
  it("renders the registry-driven four-module navigation and Coolify launcher", async () => {
    renderPath("/");
    expect(await screen.findByRole("heading", { name: "Overview" })).toBeTruthy();
    const navigation = await screen.findByRole("navigation", { name: "Primary navigation" });
    expect(navigation.textContent).toBe("OverviewMCPAPISites");
    expect(await screen.findByRole("heading", { name: "Koenig Sales" })).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "app-shopify dashboard" })).toBeTruthy();
    expect(await screen.findByText("offline")).toBeTruthy();
  });

  it("renders Overview permissions with tier and email grants", async () => {
    renderPath("/overview/permissions");
    expect(await screen.findByRole("heading", { name: "Overview permissions" })).toBeTruthy();
    expect((await screen.findByRole("link", { name: "Overview" })).className).toContain("is-active");
    expect(await screen.findByText("Admin")).toBeTruthy();
    expect(await screen.findByText("User")).toBeTruthy();
    expect(await screen.findByText("agency@northshoredigital.com.au")).toBeTruthy();
  });

  it("renders MCP auth-gate people", async () => {
    renderPath("/mcp");
    expect(await screen.findByRole("heading", { name: "People" })).toBeTruthy();
    expect(await screen.findByText("lee@haverford.com.au")).toBeTruthy();
    expect(await screen.findByRole("navigation", { name: "MCP" })).toBeTruthy();
  });

  it("renders MCP API clients and keys", async () => {
    renderPath("/mcp/clients");
    expect(await screen.findByRole("heading", { name: "Clients" })).toBeTruthy();
    expect(await screen.findByText("Agent Haverford")).toBeTruthy();
    expect(await screen.findByText(/gw_live_agent_/)).toBeTruthy();
  });

  it("renders MCP connection tokens", async () => {
    renderPath("/mcp/connection-tokens");
    expect(await screen.findByRole("heading", { name: "Connection tokens" })).toBeTruthy();
    expect(await screen.findByText("Koenig Shopify MCP")).toBeTruthy();
    expect(await screen.findByText(/brand_koenig_machinery/)).toBeTruthy();
  });

  it("renders the real gateway MCP tools and required scopes", async () => {
    renderPath("/mcp/tools");
    expect(await screen.findByRole("heading", { name: "Tools" })).toBeTruthy();
    expect(await screen.findByText("gateway_list_connections")).toBeTruthy();
    expect((await screen.findAllByText("connections.read")).length).toBeGreaterThan(0);
  });

  it("renders MCP permissions", async () => {
    renderPath("/mcp/permissions");
    expect(await screen.findByRole("heading", { name: "MCP permissions" })).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Allowed domains" })).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Tool scope matrix" })).toBeTruthy();
  });

  it("renders API clients and key action stubs", async () => {
    renderPath("/api-clients");
    expect(await screen.findByRole("heading", { name: "Clients & keys" })).toBeTruthy();
    expect(await screen.findByText("Platform Admin")).toBeTruthy();
    expect((await screen.findAllByRole("button", { name: "Rotate" })).length).toBeGreaterThan(0);
  });

  it("renders API access logs", async () => {
    renderPath("/api-clients/access-logs");
    expect(await screen.findByRole("heading", { name: "Access logs" })).toBeTruthy();
    expect(await screen.findByText("/api/v1/connections")).toBeTruthy();
    expect(await screen.findByText("42 ms")).toBeTruthy();
  });

  it("renders the API change audit", async () => {
    renderPath("/api-clients/audit");
    expect(await screen.findByRole("heading", { name: "Audit" })).toBeTruthy();
    expect(await screen.findByText("api_key.rotated")).toBeTruthy();
    expect(await screen.findByText("Marketing Ops primary key rotated.")).toBeTruthy();
  });

  it("renders every gateway API scope in the permission matrix", async () => {
    renderPath("/api-clients/permissions");
    expect(await screen.findByRole("heading", { name: "API permissions" })).toBeTruthy();
    expect(await screen.findByText("mcp.read")).toBeTruthy();
    expect(await screen.findByText("api_clients.write")).toBeTruthy();
    expect(await screen.findByText("apps.write")).toBeTruthy();
  });

  it("renders sites and the Company-wide connection group", async () => {
    renderPath("/sites");
    expect(await screen.findByRole("heading", { name: "Sites" })).toBeTruthy();
    expect(await screen.findByText("Koenig Machinery Australia")).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Company-wide" })).toBeTruthy();
    expect(await screen.findByText("Haverford Ops Outlook")).toBeTruthy();
    expect(await screen.findByText("Haverford Group Klaviyo")).toBeTruthy();
  });

  it("renders Sites permissions", async () => {
    renderPath("/sites/permissions");
    expect(await screen.findByRole("heading", { name: "Sites permissions" })).toBeTruthy();
    expect(await screen.findByText("emma@haverford.com.au")).toBeTruthy();
    expect((await screen.findAllByText("manage")).length).toBeGreaterThan(0);
  });

  it("renders site detail, real connector fields and add-connection stub", async () => {
    renderPath("/sites/koenig-machinery-au/connections");
    expect(await screen.findByRole("heading", { name: "Connections" })).toBeTruthy();
    expect(await screen.findByText("Google Search Console")).toBeTruthy();
    expect(await screen.findByText("Pipedrive")).toBeTruthy();
    expect(await screen.findByRole("link", { name: "Add connection" })).toBeTruthy();
  });

  it("retains the site Apps panel and needs-attention state", async () => {
    renderPath("/sites/koenig-machinery-au/apps");
    expect(await screen.findByRole("heading", { name: "Apps" })).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Codes" })).toBeTruthy();
    expect(await screen.findByText("Discount-code webhook delivery needs attention.")).toBeTruthy();
  });

  it("blocks app dashboards when the Shopify runtime needs reconnection", async () => {
    renderPath("/sites/catnets-au/apps");
    expect(await screen.findByText(/Shopify runtime is needs reconnect/)).toBeTruthy();
    const dashboards = await screen.findAllByText("Open dashboard");
    expect(dashboards.every((link) => link.getAttribute("aria-disabled") === "true")).toBe(true);
  });

  it("renders the empty site's app state", async () => {
    renderPath("/sites/haverford-corporate/apps");
    expect(await screen.findByRole("heading", { name: "No apps for this site" })).toBeTruthy();
  });

  it("renders the add-connection wizard with all supported connectors", async () => {
    renderPath("/sites/connect?site=koenig-machinery-au");
    expect(await screen.findByRole("heading", { name: "Add connection" })).toBeTruthy();
    expect(await screen.findByText(/koenig-machinery-au selected/)).toBeTruthy();
    expect(await screen.findByText(/Shopify, Google Search Console, Meta Ads, Klaviyo, Outlook, Pipedrive/)).toBeTruthy();
  });

  it.each(["/agents", "/access", "/connections"])("removes obsolete top-level route %s", async (path) => {
    renderPath(path);
    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
  });

  it("renders sign-in outside the authenticated shell", async () => {
    renderPath("/signin");
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Primary navigation" })).toBeNull();
  });

  it("renders the Hub 404 for unknown non-reserved routes", async () => {
    renderPath("/somewhere-unknown");
    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
    expect(await screen.findByRole("link", { name: "Return to overview" })).toBeTruthy();
  });
});

import type { ComponentType } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type LoaderFunction,
  type RouteObject,
} from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import RootApp from "~/root";
import HubShell from "~/routes/_shell";
import Overview, { loader as overviewLoader } from "~/routes/_shell._index";
import SitesLayout from "~/routes/_shell.sites";
import SitesIndex, { loader as sitesLoader } from "~/routes/_shell.sites._index";
import SiteDetailLayout, { loader as siteDetailLoader } from "~/routes/_shell.sites.$siteId";
import SiteOverview, { loader as siteOverviewLoader } from "~/routes/_shell.sites.$siteId._index";
import SiteConnections, { loader as siteConnectionsLoader } from "~/routes/_shell.sites.$siteId.connections";
import SiteApps, { loader as siteAppsLoader } from "~/routes/_shell.sites.$siteId.apps";
import ConnectionsLayout from "~/routes/_shell.connections";
import ConnectionsIndex, { loader as connectionsLoader } from "~/routes/_shell.connections._index";
import ConnectionDetail, { loader as connectionDetailLoader } from "~/routes/_shell.connections.$connectionId";
import ConnectSystem from "~/routes/_shell.connections.connect";
import Agents, { loader as agentsLoader } from "~/routes/_shell.agents";
import AccessLayout from "~/routes/_shell.access";
import People, { loader as peopleLoader } from "~/routes/_shell.access._index";
import Policies, { loader as policiesLoader } from "~/routes/_shell.access.policies";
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
            {
              path: "sites",
              Component: SitesLayout,
              children: [
                { index: true, loader: routeLoader(sitesLoader), Component: component(SitesIndex) },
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
            {
              path: "connections",
              Component: ConnectionsLayout,
              children: [
                { index: true, loader: routeLoader(connectionsLoader), Component: component(ConnectionsIndex) },
                { path: "connect", Component: ConnectSystem },
                { path: ":connectionId", loader: routeLoader(connectionDetailLoader), Component: component(ConnectionDetail) },
              ],
            },
            { path: "agents", loader: routeLoader(agentsLoader), Component: component(Agents) },
            {
              path: "access",
              Component: AccessLayout,
              children: [
                { index: true, loader: routeLoader(peopleLoader), Component: component(People) },
                { path: "policies", loader: routeLoader(policiesLoader), Component: component(Policies) },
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

describe("Hub fixture routes", () => {
  it("renders the overview system health and activity", async () => {
    renderPath("/");
    expect(await screen.findByRole("heading", { name: "Overview" })).toBeTruthy();
    expect(await screen.findByText("Cin7")).toBeTruthy();
    expect(await screen.findByText("Koenig Shopify synced")).toBeTruthy();
  });

  it("renders the site registry, including the empty site", async () => {
    renderPath("/sites");
    expect(await screen.findByRole("heading", { name: "Sites" })).toBeTruthy();
    expect(await screen.findByText("Koenig Machinery Australia")).toBeTruthy();
    expect(await screen.findByText("Haverford Corporate")).toBeTruthy();
    expect(await screen.findByText("empty")).toBeTruthy();
  });

  it("renders site overview and its section menu", async () => {
    renderPath("/sites/koenig-machinery-au");
    expect(await screen.findByRole("heading", { name: "Koenig Machinery Australia" })).toBeTruthy();
    expect(await screen.findByRole("navigation", { name: "Koenig Machinery Australia" })).toBeTruthy();
    expect(await screen.findByText("brand_koenig")).toBeTruthy();
  });

  it("renders site-bound connections and the add flow link", async () => {
    renderPath("/sites/koenig-machinery-au/connections");
    expect(await screen.findByText("Estate analytics")).toBeTruthy();
    expect(await screen.findByRole("link", { name: "Add connection" })).toBeTruthy();
  });

  it("renders app install status when the Shopify runtime is usable", async () => {
    renderPath("/sites/koenig-machinery-au/apps");
    expect(await screen.findByRole("heading", { name: "Codes" })).toBeTruthy();
    expect(await screen.findByText("Discount-code webhook delivery needs attention.")).toBeTruthy();
    expect((await screen.findAllByText("needs attention")).length).toBeGreaterThan(0);
  });

  it("blocks app availability for a disconnected Shopify runtime", async () => {
    renderPath("/sites/catnets-au/apps");
    expect(await screen.findByText(/Shopify runtime is disconnected/)).toBeTruthy();
    const dashboards = await screen.findAllByText("Open dashboard");
    expect(dashboards.every((link) => link.getAttribute("aria-disabled") === "true")).toBe(true);
  });

  it("renders the empty site's app state", async () => {
    renderPath("/sites/haverford-corporate/apps");
    expect(await screen.findByRole("heading", { name: "No apps for this site" })).toBeTruthy();
  });

  it("renders company-scoped Cin7 and Klaviyo connections", async () => {
    renderPath("/connections");
    expect(await screen.findByText("Cin7 Core")).toBeTruthy();
    expect((await screen.findAllByText("Klaviyo")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("company scope")).length).toBe(2);
  });

  it("renders connection-contributed tools and surfaces", async () => {
    renderPath("/connections/connection_cin7_company");
    expect(await screen.findByRole("heading", { name: "Cin7 Core" })).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Inventory" })).toBeTruthy();
    expect(await screen.findByText("None — company scoped")).toBeTruthy();
  });

  it("renders the stub connect wizard", async () => {
    renderPath("/connections/connect?site=koenig-machinery-au");
    expect(await screen.findByRole("heading", { name: "Connect a system" })).toBeTruthy();
    expect(await screen.findByText(/koenig-machinery-au selected/)).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Set site bindings" })).toBeTruthy();
  });

  it("renders unique machine clients and key state", async () => {
    renderPath("/agents");
    expect(await screen.findByRole("heading", { name: "Agents" })).toBeTruthy();
    expect(await screen.findByText("Operations analyst")).toBeTruthy();
    expect(await screen.findByText("Claude")).toBeTruthy();
    expect(await screen.findByText("expiring")).toBeTruthy();
  });

  it("renders people separately from machine access", async () => {
    renderPath("/access");
    expect(await screen.findByRole("heading", { name: "People" })).toBeTruthy();
    expect(await screen.findByText("Lee Baroneau")).toBeTruthy();
    expect(await screen.findByRole("navigation", { name: "Access" })).toBeTruthy();
  });

  it("renders the unknown-host default-deny policy", async () => {
    renderPath("/access/policies");
    expect(await screen.findByText("Unknown host (default)")).toBeTruthy();
    expect(await screen.findByText("unknown.haverford.au")).toBeTruthy();
    expect(await screen.findByText("No matching host policy; default deny.")).toBeTruthy();
    expect(await screen.findByText("deny")).toBeTruthy();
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

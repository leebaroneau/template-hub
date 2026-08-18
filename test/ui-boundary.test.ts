import type { RequestHandler } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import type { GatewayConfig } from "../src/config.js";
import { createApp } from "../src/index.js";

function testConfig(): GatewayConfig {
  return {
    brandSlug: "haverford",
    gatewayBearer: "test-gateway-bearer-1234",
    port: 3000,
    sessionTtlSeconds: 60,
    adminDataSource: "fixture",
    gatewayStorePath: ":memory:",
  };
}

function appWithMarker() {
  const marker: RequestHandler = (req, res) => {
    res.status(200).type("text/plain").send(`hub-ui:${req.path}`);
  };
  return createApp(testConfig(), { uiRequestHandler: marker });
}

describe("Hub UI server boundary", () => {
  it.each(["/", "/overview/permissions", "/api-clients", "/sites", "/sites/permissions", "/not-a-hub-route"])(
    "sends non-reserved path %s to the injected UI handler",
    async (path) => {
      const response = await request(appWithMarker()).get(path);
      expect(response.status).toBe(200);
      expect(response.text).toBe(`hub-ui:${path}`);
    },
  );

  it("sends an explicit HTML request for the MCP module to the UI handler", async () => {
    const response = await request(appWithMarker()).get("/mcp").set("Accept", "text/html");
    expect(response.status).toBe(200);
    expect(response.text).toBe("hub-ui:/mcp");
  });

  it.each([
    "/health",
    "/api",
    "/api/v1/not-a-route",
    "/mcp",
    "/mcp/v1/not-a-route",
    "/oauth/not-a-provider",
    "/attribution",
    "/admin",
  ])("keeps reserved path %s outside the UI handler", async (path) => {
    const response = await request(appWithMarker()).get(path);
    expect(response.text).not.toContain("hub-ui:");
  });

  it("keeps MCP transport requests reserved even when the MCP UI route exists", async () => {
    const app = appWithMarker();
    const json = await request(app).get("/mcp").set("Accept", "application/json");
    const versionedHtml = await request(app).get("/mcp/v1/not-a-route").set("Accept", "text/html");
    const postHtml = await request(app).post("/mcp").set("Accept", "text/html");

    expect(json.text).not.toContain("hub-ui:");
    expect(versionedHtml.text).not.toContain("hub-ui:");
    expect(postHtml.text).not.toContain("hub-ui:");
  });

  it("keeps known gateway responses intact when the UI handler is present", async () => {
    const app = appWithMarker();
    const health = await request(app).get("/health");
    const admin = await request(app).get("/admin");

    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({ status: "ok", brand: "haverford" });
    expect(admin.status).toBe(200);
    expect(admin.headers["content-type"]).toContain("text/html");
    expect(admin.text).toContain("Haverford Unified Gateway");
  });
});

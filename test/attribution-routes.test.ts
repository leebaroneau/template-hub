import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";

import type { GatewayConfig } from "../src/config.js";
import { createApp } from "../src/index.js";

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

function testConfig(): GatewayConfig {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gateway-attribution-"));
  tempDirs.push(dir);

  return {
    brandSlug: "haverford",
    gatewayBearer: "test-gateway-bearer-1234",
    port: 3000,
    sessionTtlSeconds: 60,
    adminDataSource: "fixture",
    gatewayStorePath: path.join(dir, "gateway.sqlite"),
    attributionAllowedOrigins: ["https://koenigmachinery.com.au"],
  };
}

describe("attribution routes", () => {
  it("serves the public SDK from a logical gateway route without private connector terms", async () => {
    const app = createApp(testConfig());
    const res = await request(app).get("/attribution/v1.js");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("javascript");
    expect(res.text).toContain("HaverfordAttribution");
    expect(res.text).toContain("/api/v1/attribution/events");
    expect(res.text).not.toMatch(/CRM|TOKEN|SECRET|API_KEY/i);
  });

  it("accepts anonymous browser events and applies CORS for allowed storefronts", async () => {
    const app = createApp(testConfig());
    const res = await request(app)
      .post("/api/v1/attribution/events")
      .set("Origin", "https://koenigmachinery.com.au")
      .send({
        brand: "koenig",
        site: "koenigmachinery.com.au",
        visitorId: "hv_0123456789abcdef0123456789abcdef",
        sessionId: "hs_0123456789abcdef",
        pageUrl: "https://koenigmachinery.com.au/products/fiber-laser",
        pagePath: "/products/fiber-laser",
        occurredAt: "2026-06-16T01:23:45.000Z",
        eventName: "quote_started",
        eventId: "quote_started_0123456789abcdef",
        properties: {
          product_handle: "fiber-laser",
        },
      });

    expect(res.status).toBe(202);
    expect(res.body).toMatchObject({
      accepted: true,
      status: "accepted",
      eventId: "quote_started_0123456789abcdef",
    });
    expect(res.headers["access-control-allow-origin"]).toBe(
      "https://koenigmachinery.com.au",
    );
  });

  it("rejects PII in anonymous event properties", async () => {
    const app = createApp(testConfig());
    const res = await request(app)
      .post("/api/v1/attribution/events")
      .send({
        brand: "koenig",
        site: "koenigmachinery.com.au",
        visitorId: "hv_0123456789abcdef0123456789abcdef",
        pageUrl: "https://koenigmachinery.com.au/products/fiber-laser",
        occurredAt: "2026-06-16T01:23:45.000Z",
        eventName: "quote_started",
        properties: {
          email: "buyer@example.com",
        },
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid attribution payload");
  });
});

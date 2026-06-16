import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";

import { createAdminRouter } from "../src/admin/routes.js";
import type { CoolifyInventoryProvider } from "../src/coolify/types.js";

describe("admin Coolify runtime routes", () => {
  it("returns safe Coolify inventory through the admin API", async () => {
    const provider: CoolifyInventoryProvider = {
      async getInventory() {
        return {
          configured: true,
          apiBaseUrl: "https://coolify.haverford.au/api/v1",
          dashboardUrl: "https://coolify.haverford.au",
          fetchedAt: "2026-06-16T00:00:00.000Z",
          resources: [
            {
              id: "1",
              uuid: "gateway-uuid",
              name: "Gateway",
              type: "application",
              status: "running",
              serverStatus: "healthy",
              domains: ["https://gateway.haverford.au"],
            },
          ],
          counts: {
            total: 1,
            byType: { application: 1 },
            byStatus: { healthy: 1 },
          },
        };
      },
    };

    const app = express();
    app.use(
      "/admin",
      createAdminRouter(
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        provider,
      ),
    );

    const res = await request(app).get("/admin/api/coolify/resources");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      configured: true,
      counts: { total: 1 },
      resources: [
        {
          uuid: "gateway-uuid",
          name: "Gateway",
        },
      ],
    });
  });
});

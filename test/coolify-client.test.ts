import { describe, expect, it, vi } from "vitest";

import { CoolifyClient } from "../src/coolify/client.js";

describe("CoolifyClient", () => {
  it("returns an unconfigured inventory without throwing when env is missing", async () => {
    const client = new CoolifyClient({});

    const inventory = await client.getInventory();

    expect(inventory.configured).toBe(false);
    expect(inventory.resources).toEqual([]);
    expect(inventory.counts.total).toBe(0);
  });

  it("normalizes /resources payloads and redacts raw Coolify fields", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify([
          {
            id: 7,
            uuid: "abc123",
            name: "Gateway",
            type: "application",
            status: "running",
            server_status: "healthy",
            fqdn: "https://gateway.haverford.au",
            build_pack: "dockerfile",
            git_repository: "template-gateway",
            git_branch: "main",
            manual_webhook_secret_github: "do-not-return",
          },
        ]),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      ),
    ) as typeof fetch;

    const client = new CoolifyClient({
      apiBaseUrl: "https://coolify.haverford.au",
      apiToken: "token",
      dashboardUrl: "https://coolify.haverford.au",
      fetchImpl,
    });
    const inventory = await client.getInventory();

    expect(inventory.configured).toBe(true);
    expect(inventory.resources).toEqual([
      expect.objectContaining({
        id: "7",
        uuid: "abc123",
        name: "Gateway",
        type: "application",
        serverStatus: "healthy",
        domains: ["https://gateway.haverford.au"],
      }),
    ]);
    expect(JSON.stringify(inventory)).not.toContain("do-not-return");
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://coolify.haverford.au/api/v1/resources",
      expect.any(Object),
    );
  });

  it("falls back to typed collections when /resources is unavailable", async () => {
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (input) => {
      calls.push(String(input));
      if (String(input).endsWith("/resources")) {
        return new Response("Not found", { status: 404 });
      }
      return new Response(
        JSON.stringify([
          {
            uuid: `uuid-${calls.length}`,
            name: `Resource ${calls.length}`,
            type: "application",
          },
        ]),
        { status: 200 },
      );
    }) as typeof fetch;

    const client = new CoolifyClient({
      apiBaseUrl: "https://coolify.haverford.au/api/v1",
      apiToken: "token",
      fetchImpl,
    });
    const inventory = await client.getInventory();

    expect(inventory.resources).toHaveLength(3);
    expect(calls).toEqual([
      "https://coolify.haverford.au/api/v1/resources",
      "https://coolify.haverford.au/api/v1/applications",
      "https://coolify.haverford.au/api/v1/services",
      "https://coolify.haverford.au/api/v1/databases",
    ]);
  });
});

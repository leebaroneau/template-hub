import type { CoolifyApp, OverviewData, OverviewSnapshot } from "./overview-data";

const apps: CoolifyApp[] = [
  {
    id: "koenig-sales",
    name: "Koenig Sales",
    description: "Sales operations and customer intelligence for Koenig Machinery.",
    url: "https://sales.koenigmachinery.com.au",
    health: "healthy",
    permissionsNote: "App-managed permissions",
  },
  {
    id: "quote-webhooks",
    name: "Quote Webhooks",
    description: "Receives, validates and routes quote lifecycle webhooks.",
    url: "https://quote-webhooks.haverford.au",
    health: "healthy",
  },
  {
    id: "agent-haverford",
    name: "Agent Haverford",
    description: "Operator workspace for Haverford agent workflows.",
    url: "https://agent.haverford.au",
    health: "degraded",
  },
  {
    id: "paperclip",
    name: "Paperclip",
    description: "Planning and coordination for long-running company work.",
    url: "https://paperclip.haverford.au",
    health: "healthy",
  },
  {
    id: "twenty-crm",
    name: "Twenty CRM",
    description: "Shared customer and company relationship management.",
    url: "https://twenty.haverford.au",
    health: "offline",
  },
  {
    id: "app-shopify",
    name: "app-shopify dashboard",
    description: "Merchant modules, Shopify connections and webhook operations.",
    url: "https://app-shopify.haverford.au",
    health: "healthy",
    permissionsNote: "App-managed permissions",
  },
];

const snapshot: OverviewSnapshot = {
  apps,
  approvedDomains: ["haverford.com.au", "koenigmachinery.com.au"],
  tierRules: [
    {
      tier: "Admin",
      audience: "Approved-domain marketing administrators",
      appIds: apps.map((app) => app.id),
    },
    {
      tier: "User",
      audience: "Approved-domain marketing users",
      appIds: ["koenig-sales", "quote-webhooks", "paperclip", "app-shopify"],
    },
  ],
  emailGrants: [
    { email: "lee@haverford.com.au", appIds: ["agent-haverford", "twenty-crm"] },
    { email: "emma@haverford.com.au", appIds: ["koenig-sales", "quote-webhooks"] },
    { email: "agency@northshoredigital.com.au", appIds: ["koenig-sales"] },
  ],
};

function clone<T>(value: T): T {
  return structuredClone(value);
}

export function createFixtureOverviewData(): OverviewData {
  return {
    async getSnapshot() {
      return clone(snapshot);
    },
  };
}

export const overviewData: OverviewData = createFixtureOverviewData();

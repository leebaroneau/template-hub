export type AppHealth = "healthy" | "degraded" | "offline";

export interface CoolifyApp {
  id: string;
  name: string;
  description: string;
  url: string;
  health: AppHealth;
  permissionsNote?: string;
}

export interface AppTierRule {
  tier: "Admin" | "User";
  audience: string;
  appIds: string[];
}

export interface AppEmailGrant {
  email: string;
  appIds: string[];
}

export interface OverviewSnapshot {
  apps: CoolifyApp[];
  approvedDomains: string[];
  tierRules: AppTierRule[];
  emailGrants: AppEmailGrant[];
}

export interface OverviewData {
  getSnapshot(): Promise<OverviewSnapshot>;
}

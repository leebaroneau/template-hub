const SYSTEM_NAMES: Record<string, string> = {
  shopify: "Shopify",
  "google-analytics": "Google Analytics",
  "google-search-console": "Google Search Console",
  cin7: "Cin7",
  klaviyo: "Klaviyo",
  meta: "Meta",
};

export function systemName(system: string): string {
  return SYSTEM_NAMES[system] ?? system;
}

export function formatDateTime(value?: string): string {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Australia/Sydney",
  }).format(new Date(value));
}

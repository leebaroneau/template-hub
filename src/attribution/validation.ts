import type {
  AttributionContext,
  AttributionEventRequest,
  AttributionLeadRequest,
} from "./types.js";

const emailLikePattern = /[^\s@]+@[^\s@]+\.[^\s@]+/i;
const unsafePropertyKeyPattern =
  /(^|_)(email|e_mail|phone|mobile|first_name|last_name|full_name|name|address|street|postcode|zip|company_contact)($|_)/i;
const idPattern = /^[A-Za-z0-9_.:-]+$/;
const eventNamePattern = /^[a-z][a-z0-9_]*$/;

export class AttributionValidationError extends Error {
  constructor(readonly issues: string[]) {
    super("Invalid attribution payload");
  }
}

export function parseAttributionEventPayload(
  payload: unknown,
): AttributionEventRequest {
  const value = requireObject(payload, "payload");
  const context = parseContext(value);
  const eventName = requireString(value.eventName, "eventName", 2, 64);

  if (!eventNamePattern.test(eventName)) {
    throw new AttributionValidationError([
      "eventName must be lowercase snake_case",
    ]);
  }

  const eventId =
    value.eventId === undefined
      ? undefined
      : parseIdentifier(value.eventId, "eventId", false);
  const properties = parseSafeProperties(value.properties);

  return {
    ...context,
    eventName,
    eventId,
    properties,
  };
}

export function parseAttributionLeadPayload(
  payload: unknown,
): AttributionLeadRequest {
  const value = requireObject(payload, "payload");
  const context = parseContext(value);
  const lead = requireObject(value.lead, "lead");

  const parsedLead = {
    email:
      lead.email === undefined
        ? undefined
        : requireString(lead.email, "lead.email", 3, 320),
    phone:
      lead.phone === undefined
        ? undefined
        : requireString(lead.phone, "lead.phone", 6, 40),
    firstName:
      lead.firstName === undefined
        ? undefined
        : requireString(lead.firstName, "lead.firstName", 1, 120),
    lastName:
      lead.lastName === undefined
        ? undefined
        : requireString(lead.lastName, "lead.lastName", 1, 120),
    company:
      lead.company === undefined
        ? undefined
        : requireString(lead.company, "lead.company", 1, 180),
    message:
      lead.message === undefined
        ? undefined
        : requireString(lead.message, "lead.message", 1, 5000),
  };

  if (!parsedLead.email && !parsedLead.phone) {
    throw new AttributionValidationError([
      "lead must include email or phone",
    ]);
  }

  if (parsedLead.email && !emailLikePattern.test(parsedLead.email)) {
    throw new AttributionValidationError(["lead.email must be a valid email"]);
  }

  return {
    ...context,
    lead: parsedLead,
    journey: parseJourney(value.journey),
  };
}

function parseContext(value: Record<string, unknown>): AttributionContext {
  return {
    brand: requirePatternString(
      value.brand,
      "brand",
      /^[a-z0-9_-]+$/,
      2,
      64,
    ),
    site: requireString(value.site, "site", 3, 160),
    visitorId: parseIdentifier(value.visitorId, "visitorId", true),
    sessionId:
      value.sessionId === undefined
        ? undefined
        : parseIdentifier(value.sessionId, "sessionId", false),
    pageUrl: requireUrl(value.pageUrl, "pageUrl"),
    pagePath:
      value.pagePath === undefined
        ? undefined
        : requireString(value.pagePath, "pagePath", 1, 500),
    occurredAt: requireDateTime(value.occurredAt, "occurredAt"),
    attribution: parseAttribution(value.attribution),
  };
}

function parseAttribution(value: unknown): AttributionContext["attribution"] {
  if (value === undefined) return undefined;
  const attribution = requireObject(value, "attribution");

  return {
    firstTouch: parseTouch(attribution.firstTouch, "attribution.firstTouch"),
    lastTouch: parseTouch(attribution.lastTouch, "attribution.lastTouch"),
  };
}

function parseTouch(value: unknown, path: string) {
  if (value === undefined) return undefined;
  const touch = requireObject(value, path);

  return {
    landingPage:
      touch.landingPage === undefined
        ? undefined
        : requireUrl(touch.landingPage, `${path}.landingPage`),
    referrer:
      touch.referrer === undefined
        ? undefined
        : requireUrl(touch.referrer, `${path}.referrer`),
    utmSource: optionalString(touch.utmSource, `${path}.utmSource`, 120),
    utmMedium: optionalString(touch.utmMedium, `${path}.utmMedium`, 120),
    utmCampaign: optionalString(touch.utmCampaign, `${path}.utmCampaign`, 160),
    utmContent: optionalString(touch.utmContent, `${path}.utmContent`, 160),
    utmTerm: optionalString(touch.utmTerm, `${path}.utmTerm`, 160),
    gclid: optionalString(touch.gclid, `${path}.gclid`, 250),
    fbclid: optionalString(touch.fbclid, `${path}.fbclid`, 250),
    capturedAt:
      touch.capturedAt === undefined
        ? undefined
        : requireDateTime(touch.capturedAt, `${path}.capturedAt`),
  };
}

function parseJourney(value: unknown): AttributionLeadRequest["journey"] {
  if (value === undefined) return undefined;
  const journey = requireObject(value, "journey");
  if (journey.events === undefined) return {};
  if (!Array.isArray(journey.events)) {
    throw new AttributionValidationError(["journey.events must be an array"]);
  }
  if (journey.events.length > 50) {
    throw new AttributionValidationError([
      "journey.events must include at most 50 events",
    ]);
  }

  return {
    events: journey.events.map((event) => parseAttributionEventPayload(event)),
  };
}

function parseSafeProperties(value: unknown): Record<string, unknown> {
  if (value === undefined) return {};
  const properties = requireObject(value, "properties");
  const issues: string[] = [];
  const parsed: Record<string, unknown> = {};

  for (const [key, item] of Object.entries(properties)) {
    if (unsafePropertyKeyPattern.test(key)) {
      issues.push(`properties.${key} may contain PII`);
    }

    if (!isSafePropertyValue(item)) {
      issues.push(`properties.${key} has an unsupported value`);
      continue;
    }

    const values = Array.isArray(item) ? item : [item];
    if (values.some((entry) => typeof entry === "string" && emailLikePattern.test(entry))) {
      issues.push(`properties.${key} contains email-like PII`);
    }
    parsed[key] = item;
  }

  if (issues.length > 0) throw new AttributionValidationError(issues);
  return parsed;
}

function isSafePropertyValue(value: unknown): boolean {
  if (value === null) return true;
  if (["string", "number", "boolean"].includes(typeof value)) return true;
  if (!Array.isArray(value) || value.length > 25) return false;

  return value.every((item) =>
    ["string", "number", "boolean"].includes(typeof item),
  );
}

function parseIdentifier(
  value: unknown,
  path: string,
  rejectEmail: boolean,
): string {
  const parsed = requirePatternString(value, path, idPattern, 8, 128);
  if (rejectEmail && emailLikePattern.test(parsed)) {
    throw new AttributionValidationError([`${path} must not contain PII`]);
  }
  return parsed;
}

function optionalString(
  value: unknown,
  path: string,
  maxLength: number,
): string | undefined {
  return value === undefined ? undefined : requireString(value, path, 1, maxLength);
}

function requireObject(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AttributionValidationError([`${path} must be an object`]);
  }
  return value as Record<string, unknown>;
}

function requireString(
  value: unknown,
  path: string,
  minLength: number,
  maxLength: number,
): string {
  if (typeof value !== "string") {
    throw new AttributionValidationError([`${path} must be a string`]);
  }
  const trimmed = value.trim();
  if (trimmed.length < minLength || trimmed.length > maxLength) {
    throw new AttributionValidationError([
      `${path} must be between ${minLength} and ${maxLength} characters`,
    ]);
  }
  return trimmed;
}

function requirePatternString(
  value: unknown,
  path: string,
  pattern: RegExp,
  minLength: number,
  maxLength: number,
): string {
  const parsed = requireString(value, path, minLength, maxLength);
  if (!pattern.test(parsed)) {
    throw new AttributionValidationError([`${path} has invalid characters`]);
  }
  return parsed;
}

function requireUrl(value: unknown, path: string): string {
  const parsed = requireString(value, path, 8, 2000);
  try {
    new URL(parsed);
    return parsed;
  } catch {
    throw new AttributionValidationError([`${path} must be a URL`]);
  }
}

function requireDateTime(value: unknown, path: string): string {
  const parsed = requireString(value, path, 10, 80);
  const time = Date.parse(parsed);
  if (!Number.isFinite(time)) {
    throw new AttributionValidationError([`${path} must be an ISO date time`]);
  }
  return parsed;
}

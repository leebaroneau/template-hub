export interface AttributionTouch {
  landingPage?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  gclid?: string;
  fbclid?: string;
  capturedAt?: string;
}

export interface AttributionContext {
  brand: string;
  site: string;
  visitorId: string;
  sessionId?: string;
  pageUrl: string;
  pagePath?: string;
  occurredAt: string;
  attribution?: {
    firstTouch?: AttributionTouch;
    lastTouch?: AttributionTouch;
  };
}

export interface AttributionEventRequest extends AttributionContext {
  eventName: string;
  eventId?: string;
  properties?: Record<string, unknown>;
}

export interface AttributionLeadRequest extends AttributionContext {
  lead: {
    email?: string;
    phone?: string;
    firstName?: string;
    lastName?: string;
    company?: string;
    message?: string;
  };
  journey?: {
    events?: AttributionEventRequest[];
  };
}

export interface AttributionLeadResult {
  crmStatus: "accepted" | "queued" | "skipped";
  externalId?: string;
}

export interface AttributionCrmConnector {
  upsertLead(payload: AttributionLeadRequest): Promise<AttributionLeadResult>;
}

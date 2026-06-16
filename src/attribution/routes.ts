import express from "express";
import type { NextFunction, Request, Response } from "express";

import { getAttributionSdk } from "./sdk.js";
import type { AttributionCrmConnector } from "./types.js";
import {
  AttributionValidationError,
  parseAttributionEventPayload,
  parseAttributionLeadPayload,
} from "./validation.js";

export interface AttributionRouterOptions {
  allowedOrigins?: string[];
  crmConnector?: AttributionCrmConnector;
}

const noopCrmConnector: AttributionCrmConnector = {
  async upsertLead() {
    return {
      crmStatus: "skipped",
    };
  },
};

export function createAttributionApiRouter(
  options: AttributionRouterOptions = {},
): express.Router {
  const router = express.Router();
  const crmConnector = options.crmConnector ?? noopCrmConnector;

  router.use(express.json({ limit: "64kb" }));
  router.use(applyAttributionCors(options.allowedOrigins ?? []));

  router.options("*", (_req: Request, res: Response) => {
    res.status(204).send();
  });

  router.post("/events", (req: Request, res: Response) => {
    const payload = parseAttributionEventPayload(req.body);

    console.log(
      `[attribution] event accepted brand=${payload.brand} site=${payload.site} event=${payload.eventName} visitor=${payload.visitorId}`,
    );

    res.status(202).json({
      accepted: true,
      eventId: payload.eventId,
      status: "accepted",
    });
  });

  router.post("/leads", async (req: Request, res: Response) => {
    const payload = parseAttributionLeadPayload(req.body);
    const result = await crmConnector.upsertLead(payload);

    console.log(
      `[attribution] lead accepted brand=${payload.brand} site=${payload.site} visitor=${payload.visitorId} crm=${result.crmStatus}`,
    );

    res.status(202).json({
      accepted: true,
      ...result,
    });
  });

  router.use(handleAttributionError);

  return router;
}

export function createAttributionPublicRouter(
  options: AttributionRouterOptions = {},
): express.Router {
  const router = express.Router();
  router.use(applyAttributionCors(options.allowedOrigins ?? []));
  router.get("/v1.js", getAttributionSdk);
  router.options("/v1.js", (_req: Request, res: Response) => {
    res.status(204).send();
  });
  return router;
}

function applyAttributionCors(allowedOrigins: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (
      typeof origin === "string" &&
      (allowedOrigins.includes("*") || allowedOrigins.includes(origin))
    ) {
      res.setHeader("access-control-allow-origin", origin);
      res.setHeader("vary", "origin");
    }

    res.setHeader(
      "access-control-allow-headers",
      "content-type, x-requested-with",
    );
    res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
    next();
  };
}

function handleAttributionError(
  error: Error,
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!(error instanceof AttributionValidationError)) {
    next(error);
    return;
  }

  res.status(400).json({
    error: "Invalid attribution payload",
    issues: error.issues,
  });
}

import type { Request, Response } from "express";

const sdkSource = String.raw`
(function () {
  var script = document.currentScript || {};
  var config = {
    brand: script.dataset ? script.dataset.brand || "" : "",
    site: script.dataset ? script.dataset.site || window.location.hostname : window.location.hostname,
    cookieDomain: script.dataset ? script.dataset.cookieDomain || "" : "",
    endpoint: script.dataset ? script.dataset.endpoint || "" : "",
    formSelector: script.dataset ? script.dataset.formSelector || "form[data-hfd-attribution-form]" : "form[data-hfd-attribution-form]",
    fieldNamespace: script.dataset ? script.dataset.fieldNamespace || "" : ""
  };
  var endpoint = config.endpoint;
  if (!endpoint) {
    try {
      endpoint = new URL("/api/v1/attribution/events", script.src).toString();
    } catch (_) {
      endpoint = "/api/v1/attribution/events";
    }
  }
  var visitorCookie = "hfd_visitor_id";
  var sessionKey = "hfd_session_id";
  var firstTouchKey = "hfd_first_touch";
  var lastTouchKey = "hfd_last_touch";

  function randomId(prefix) {
    var bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return prefix + Array.prototype.map.call(bytes, function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function getCookie(name) {
    return document.cookie.split("; ").reduce(function (found, part) {
      if (found) return found;
      var pieces = part.split("=");
      return pieces[0] === name ? decodeURIComponent(pieces.slice(1).join("=")) : "";
    }, "");
  }

  function setCookie(name, value, days) {
    var expires = new Date(Date.now() + days * 864e5).toUTCString();
    var cookie = name + "=" + encodeURIComponent(value) + "; expires=" + expires + "; path=/; SameSite=Lax";
    if (config.cookieDomain) cookie += "; domain=" + config.cookieDomain;
    if (window.location.protocol === "https:") cookie += "; Secure";
    document.cookie = cookie;
  }

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return "";
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function getVisitorId() {
    var existing = getCookie(visitorCookie);
    if (existing) return existing;
    var next = randomId("hv_");
    setCookie(visitorCookie, next, 365);
    return next;
  }

  function getSessionId() {
    var existing = storageGet(sessionKey);
    if (existing) return existing;
    var next = randomId("hs_");
    storageSet(sessionKey, next);
    return next;
  }

  function readTouch() {
    var params = new URLSearchParams(window.location.search);
    return {
      landingPage: window.location.href,
      referrer: document.referrer || undefined,
      utmSource: params.get("utm_source") || undefined,
      utmMedium: params.get("utm_medium") || undefined,
      utmCampaign: params.get("utm_campaign") || undefined,
      utmContent: params.get("utm_content") || undefined,
      utmTerm: params.get("utm_term") || undefined,
      gclid: params.get("gclid") || undefined,
      fbclid: params.get("fbclid") || undefined,
      capturedAt: new Date().toISOString()
    };
  }

  function compact(value) {
    Object.keys(value).forEach(function (key) {
      if (value[key] === undefined || value[key] === "") delete value[key];
    });
    return value;
  }

  function getTouch(key) {
    try {
      var raw = storageGet(key);
      return raw ? JSON.parse(raw) : undefined;
    } catch (_) {
      return undefined;
    }
  }

  function rememberTouch() {
    var touch = compact(readTouch());
    if (!storageGet(firstTouchKey)) storageSet(firstTouchKey, JSON.stringify(touch));
    storageSet(lastTouchKey, JSON.stringify(touch));
  }

  function getContext() {
    return {
      brand: config.brand,
      site: config.site,
      visitorId: getVisitorId(),
      sessionId: getSessionId(),
      pageUrl: window.location.href,
      pagePath: window.location.pathname,
      occurredAt: new Date().toISOString(),
      attribution: {
        firstTouch: getTouch(firstTouchKey),
        lastTouch: getTouch(lastTouchKey)
      }
    };
  }

  function ensureHidden(form, name, value) {
    if (value === undefined || value === null || value === "") return;
    var fieldName = config.fieldNamespace ? config.fieldNamespace + "[" + name + "]" : name;
    var input = form.querySelector('input[name="' + fieldName + '"]');
    if (!input) {
      input = document.createElement("input");
      input.type = "hidden";
      input.name = fieldName;
      form.appendChild(input);
    }
    input.value = typeof value === "string" ? value : JSON.stringify(value);
  }

  function fillForm(form) {
    var context = getContext();
    ensureHidden(form, "hfd_visitor_id", context.visitorId);
    ensureHidden(form, "hfd_session_id", context.sessionId);
    ensureHidden(form, "hfd_brand", context.brand);
    ensureHidden(form, "hfd_site", context.site);
    ensureHidden(form, "hfd_page_url", context.pageUrl);
    ensureHidden(form, "hfd_first_touch", context.attribution.firstTouch);
    ensureHidden(form, "hfd_last_touch", context.attribution.lastTouch);
  }

  function track(eventName, properties) {
    var payload = getContext();
    payload.eventName = eventName;
    payload.eventId = randomId(eventName + "_");
    payload.properties = properties || {};
    try {
      if (window.dataLayer && Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({ event: eventName }, payload.properties));
      window.fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
        credentials: "omit"
      }).catch(function () {});
    } catch (_) {}
    return payload;
  }

  rememberTouch();
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (form && form.matches && form.matches(config.formSelector)) fillForm(form);
  }, true);
  try {
    document.querySelectorAll(config.formSelector).forEach(fillForm);
  } catch (_) {}

  window.HaverfordAttribution = {
    fillForm: fillForm,
    getContext: getContext,
    track: track
  };
})();
`.trim();

export function getAttributionSdk(_req: Request, res: Response) {
  res
    .status(200)
    .type("application/javascript")
    .set("cache-control", "public, max-age=300")
    .send(sdkSource);
}

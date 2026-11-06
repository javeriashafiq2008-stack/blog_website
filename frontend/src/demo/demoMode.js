/**
 * Demo-mode resolution.
 *
 * Priority (highest first):
 *   1. ?demo=1 / ?demo=0 URL flag (remembered for the browser tab)
 *   2. VITE_DEMO_MODE = "true" | "false"
 *   3. Automatic: deployed builds without VITE_API_URL start in demo mode,
 *      because a Vercel deployment cannot reach a local XAMPP/MySQL server.
 *
 * If a configured API becomes unreachable or returns a server error, the
 * service layer calls enableDemoMode("unreachable") so the UI can gracefully
 * fall back to the bundled fixtures instead of showing an empty error page.
 */

const ENV = import.meta.env ?? {};
const OVERRIDE_KEY = "readium.demo.override";

const normalizeSetting = (value) => {
  const setting = String(value ?? "auto").trim().toLowerCase();
  if (["true", "1", "on", "demo"].includes(setting)) return "on";
  if (["false", "0", "off", "live"].includes(setting)) return "off";
  return "auto";
};

const apiUrl = String(ENV.VITE_API_URL || "").trim();
const envSetting = normalizeSetting(ENV.VITE_DEMO_MODE);
const deployed = Boolean(ENV.PROD);

function readOverride() {
  try {
    const value = globalThis.sessionStorage?.getItem(OVERRIDE_KEY);
    if (value === "on" || value === "off") return value;
  } catch {
    // Ignore blocked storage.
  }

  try {
    const params = new URLSearchParams(globalThis.location?.search || "");
    const flag = params.get("demo");
    if (flag === "1" || flag === "true" || flag === "on") {
      globalThis.sessionStorage?.setItem(OVERRIDE_KEY, "on");
      return "on";
    }
    if (flag === "0" || flag === "false" || flag === "off") {
      globalThis.sessionStorage?.setItem(OVERRIDE_KEY, "off");
      return "off";
    }
  } catch {
    // Ignore malformed URLs or blocked storage.
  }
  return null;
}

const override = readOverride();
const lockedOff = override === "off" || (override !== "on" && envSetting === "off");
const configuredOn = override === "on" || (override !== "off" && envSetting === "on");
const deploymentDemo = override === "on" || (override !== "off" && envSetting === "auto" && deployed && !apiUrl);

let active = !lockedOff && (configuredOn || deploymentDemo);
let reason = active ? (override === "on" ? "manual" : configuredOn ? "configured" : "deployment") : null;

const listeners = new Set();
let snapshot = Object.freeze({
  active,
  reason,
  lockedOff,
  deployed,
  apiConfigured: Boolean(apiUrl),
});

function notify() {
  snapshot = Object.freeze({
    active,
    reason,
    lockedOff,
    deployed,
    apiConfigured: Boolean(apiUrl),
  });
  listeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {
      // A broken subscriber must not break data loading.
    }
  });
}

export function isDemoActive() {
  return active;
}

export function isDemoLockedOff() {
  return lockedOff;
}

export function getDemoModeSnapshot() {
  return snapshot;
}

export function subscribeDemoMode(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function enableDemoMode(nextReason = "unreachable") {
  if (lockedOff || active) return active;
  active = true;
  reason = nextReason;
  notify();
  return true;
}

/**
 * A request can fall back to fixtures when the server is unreachable, times out,
 * reports a server-side failure, or (for collection/auth endpoints) does not
 * recognise the route at all. Validation/auth errors are real answers and must
 * stay visible.
 */
export function canFallbackToDemo(error, { fallbackOnNotFound = false } = {}) {
  if (lockedOff || !error) return false;
  if (typeof error.status === "number" && !error.response) return false;

  const response = error.response;
  if (!response) return true;
  if (typeof response.status !== "number") return true;
  if (response.status === 404) return Boolean(fallbackOnNotFound);
  return response.status >= 500;
}

export function demoModeMessage(reasonCode = reason) {
  switch (reasonCode) {
    case "deployment":
      return "This hosted build ships with a built-in demo. Everything you see runs in your browser — no database required.";
    case "configured":
      return "Demo mode is enabled for this build. Sample stories are loaded locally so every screen stays explorable.";
    case "manual":
      return "Demo mode is on for this tab. Sample stories and demo accounts run entirely in your browser.";
    case "unreachable":
      return "The API could not be reached, so Readium switched to sample content automatically. Nothing is broken — keep exploring.";
    case "mismatch":
      return "The configured API did not recognise the Readium routes, so sample content was loaded instead. Check VITE_API_URL.";
    default:
      return "Sample stories are loaded locally so you can explore every screen without a backend.";
  }
}

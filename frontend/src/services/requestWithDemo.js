import { canFallbackToDemo, enableDemoMode, isDemoActive } from "../demo/demoMode";

export class ServiceError extends Error {
  constructor(message, { status, cause } = {}) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
    this.cause = cause;
  }
}

export function errorMessage(error, fallback = "Something went wrong") {
  if (!error) return fallback;
  const data = error.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  if (error.message) return error.message;
  return fallback;
}

/**
 * Runs an API request, transparently using the demo fixture API when the build
 * is in demo mode. Read requests may fall back after a network/server failure;
 * writes opt out so a failed save is never silently written to browser storage.
 */
export async function requestWithDemo({
  apiCall,
  demoCall,
  fallbackMessage,
  allowFallback = true,
  fallbackOnNotFound = false,
}) {
  if (isDemoActive()) {
    try {
      return await demoCall();
    } catch (error) {
      throw new ServiceError(errorMessage(error, fallbackMessage), {
        status: error.status,
        cause: error,
      });
    }
  }

  try {
    return await apiCall();
  } catch (error) {
    if (allowFallback && canFallbackToDemo(error, { fallbackOnNotFound })) {
      enableDemoMode(error.response?.status === 404 ? "mismatch" : "unreachable");
      try {
        return await demoCall();
      } catch (demoError) {
        throw new ServiceError(errorMessage(demoError, fallbackMessage), {
          status: demoError.status,
          cause: demoError,
        });
      }
    }
    throw new ServiceError(errorMessage(error, fallbackMessage), {
      status: error.response?.status,
      cause: error,
    });
  }
}

export const unwrap = (response) => response.data?.data ?? response.data;

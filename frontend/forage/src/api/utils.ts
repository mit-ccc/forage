import { apiBaseUrl } from "@/config";
import { ApiError } from "@/utils/errorHandler";
import { API } from "./types";
import { storage } from "@/utils/storage";

/* ============================================================
   Generic Fetch Wrapper
============================================================ */

/**
 * Generic fetch wrapper with comprehensive error handling
 *
 * @param {string} endpoint - API endpoint (relative to apiBaseUrl)
 * @param {Object} options - Fetch options
 * @param {string} errorContext - Context for error messages
 * @returns {Promise<Object>} Parsed JSON response
 * @throws {ApiError} Structured error with details
 */
export const apiFetch = async <T>(
  endpoint: string,
  options: RequestInit = {},
  errorContext = "API request",
): Promise<T> => {
  try {
    const url = `${apiBaseUrl}${endpoint}`;
    const response = await fetch(url, {
      headers: getAuthHeaders(),
      ...options,
    });

    // Handle non-OK responses
    if (!response.ok) {
      let errorDetails;
      const contentType = response.headers.get("content-type");

      // Try to parse error response as JSON if possible
      if (contentType && contentType.includes("application/json")) {
        try {
          errorDetails = await response.json();
        } catch {
          errorDetails = await response.text();
        }
      } else {
        errorDetails = await response.text();
      }

      // Handle session expiry redirect
      if (errorDetails?.action === "redirect" && errorDetails?.url) {
        storage.clearToken();
        window.location.href = errorDetails.url;
        return new Promise(() => {
          //
        });
      }

      // Create structured error based on status code
      let errorMessage;
      switch (response.status) {
        case 400:
          errorMessage = `Bad request: ${errorDetails || "Invalid parameters"}`;
          break;
        case 401:
          errorMessage = "Unauthorized: Please log in again";
          break;
        case 403:
          errorMessage = "You do not have permission to access this resource";
          break;
        case 404:
          errorMessage = "Not found. The requested resource does not exist";
          break;
        case 429:
          errorMessage = "Too many requests. Please try again later";
          break;
        case 500:
        case 502:
        case 503:
          errorMessage = "A server error occurred. Please try again later";
          break;
        default:
          errorMessage = `${errorContext} failed`;
      }

      throw new ApiError({
        message: errorMessage,
        statusCode: response.status,
        endpoint,
        details: errorDetails,
      });
    }

    // Parse successful response
    const data = await response.json();

    // Handle session expiry redirect returned with 200 status
    if (data?.action === "redirect" && data?.url) {
      storage.clearToken();
      window.location.href = data.url;
      return new Promise(() => {
        //
      });
    }

    return data;
  } catch (error) {
    // If it's already an ApiError, rethrow it
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle network errors, timeouts, etc.
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new ApiError({
        message: "Network error: Please check your connection",
        statusCode: 0,
        endpoint,
        details: error.message,
      });
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      throw new ApiError({
        message: "Invalid response format from server",
        statusCode: 0,
        endpoint,
        details: error.message,
      });
    }

    const message = (error as Error)?.message || "";

    // Generic error wrapper
    throw new ApiError({
      message: `${errorContext} failed: ${message}`,
      statusCode: 0,
      endpoint,
      details: message,
    });
  }
};

/* ============================================================
   Poll Task
============================================================ */

export const pollTask = async <T extends API.Task.ResponseData>(
  taskId: string,
  pollInterval = 2000,
  maxAttempts = 150,
): Promise<T["result"]> => {
  let attempts = 0;

  while (attempts < maxAttempts) {
    const statusData = await apiFetch<T>(`/task/${taskId}`, { method: "GET" }, "Task status check");

    if (statusData.status === API.Task.STATUS.completed) {
      return statusData.result;
    }

    if (statusData.status === API.Task.STATUS.failed) {
      throw new ApiError({
        message: `Task failed: ${statusData.error ?? "Unknown error"}`,
        statusCode: 500,
        endpoint: `/task/${taskId}`,
        details: statusData.error,
      });
    }

    await new Promise((resolve) => setTimeout(resolve, pollInterval));
    attempts++;
  }

  throw new ApiError({
    message: "Task polling timed out. The operation is taking longer than expected.",
    statusCode: 408,
    endpoint: `/task/${taskId}`,
    details: "Timeout",
  });
};

/* ============================================================
   Auth Headers
============================================================ */

const getAuthHeaders = (): Record<string, string> => {
  const token = storage.getToken();
  const hasValidToken = token && token !== "null" && token !== "undefined";

  return {
    "Content-Type": "application/json",
    ...(hasValidToken && { Authorization: `Bearer ${token}` }),
  };
};

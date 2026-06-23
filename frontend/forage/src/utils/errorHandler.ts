/******************************************
 *
 * errorHandler
 * - Centralized error handling helpers.
 *
 ******************************************/

/**
 * Custom API Error class with structured error information
 */
export class ApiError extends Error {
  name: string;
  statusCode: number;
  endpoint?: string;
  details?: unknown;
  timestamp: string;

  constructor({
    message,
    statusCode,
    endpoint,
    details,
  }: {
    message: string;
    statusCode: number;
    endpoint?: string;
    details?: unknown;
  }) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.endpoint = endpoint;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

/**
 *
 */
export class ValidationError extends ApiError {
  fieldName: string;

  constructor(params: ConstructorParameters<typeof ApiError>[0] & { fieldName: string }) {
    const { fieldName, ...otherParams } = params;
    super(otherParams);
    this.fieldName = fieldName;
  }
}

/**
 * Handles API errors and returns a user-friendly message.
 * Can be extended to integrate with toast notification systems.
 *
 * @param {Error | ApiError | ValidationError} error - The error object
 * @param {string} [fallbackMessage] - Optional fallback message
 * @returns {string} User-friendly error message
 */
export const handleApiError = (
  error: Error | ApiError | ValidationError,
  fallbackMessage: string,
): string => {
  console.error("API Error:", error);

  // If it's our custom ApiError, use its message
  if (error instanceof ApiError) {
    return error.message;
  }

  // Use provided fallback or generic message
  return fallbackMessage || "An error occurred. Please try again.";
};

/**
 * Extracts user-friendly error message from error object.
 * Useful for displaying in UI components.
 *
 * @param {Error | ApiError | ValidationError} error - The error object
 * @returns {Object} Error info for UI display
 */
export const getErrorInfo = (error: Error | ApiError | ValidationError) => {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      statusCode: error.statusCode,
      severity: error.statusCode >= 500 ? "error" : "warning",
      canRetry: error.statusCode >= 500 || error.statusCode === 429,
    };
  }

  return {
    message: error.message || "An unexpected error occurred",
    statusCode: 0,
    severity: "error",
    canRetry: true,
  };
};

/**
 *
 * @param error
 * @returns {boolean}
 */
export function isApiError(error: Error): error is ApiError {
  return error instanceof ApiError;
}

/**
 *
 * @param error
 * @returns {boolean}
 */
export function isValidationError(error: Error): error is ValidationError {
  return error instanceof ApiError;
}

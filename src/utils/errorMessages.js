/**
 * Error Message Mapping
 *
 * Maps backend error codes to user-friendly messages
 */

const ERROR_MESSAGES = {
  // User-related errors (10xxx)
  10001: "User not found",
  10002: "Email already exists",
  10003: "Nickname already exists",
  10004: "Invalid email format",
  10005: "User account is disabled",
  10006: "Invalid password",
  10007: "Invalid verification code",
  10008: "Verification code expired",
  10009: "User already logged in",
  10010: "User not logged in",
  10011: "Invalid token",
  10012: "Token expired",

  // Lobby-related errors (20xxx)
  20001: "Room not found",
  20002: "Room is full",
  20003: "Room already started",
  20004: "Player already in room",
  20005: "Invalid room code",

  // Game-related errors (30xxx)
  30001: "Game not found",
  30002: "Invalid move",
  30003: "Not your turn",
  30004: "Game already finished",
  30005: "Position already occupied",

  // General errors (40xxx)
  40001: "Invalid request parameters",
  40002: "Server internal error",
  40003: "Service unavailable",
};

/**
 * Get user-friendly error message from error code or error object
 * @param {number|string|Error} error - Error code, error message, or Error object
 * @returns {string} User-friendly error message
 */
export function getErrorMessage(error) {
  // If error is already a string, return it
  if (typeof error === "string") {
    return error;
  }

  // If error is an Error object
  if (error instanceof Error) {
    // Check if it has an errorCode
    if (error.errorCode && ERROR_MESSAGES[error.errorCode]) {
      return ERROR_MESSAGES[error.errorCode];
    }
    // Return the error message
    return error.message || "An error occurred";
  }

  // If error is a number (error code)
  if (typeof error === "number" && ERROR_MESSAGES[error]) {
    return ERROR_MESSAGES[error];
  }

  // If error is an object with errorCode
  if (error?.errorCode && ERROR_MESSAGES[error.errorCode]) {
    return ERROR_MESSAGES[error.errorCode];
  }

  // If error has errorMsg
  if (error?.errorMsg) {
    return error.errorMsg;
  }

  // If error has message
  if (error?.message) {
    return error.message;
  }

  // Default fallback
  return "An error occurred. Please try again.";
}

/**
 * Check if error code indicates user needs to re-authenticate
 * @param {number|Error} error - Error code or Error object
 * @returns {boolean} True if user should be redirected to login
 */
export function shouldReauthenticate(error) {
  const code = error?.errorCode || error;
  return code === 10010 || code === 10011 || code === 10012;
}

const errorUtils = {
  ERROR_MESSAGES,
  getErrorMessage,
  shouldReauthenticate,
};

export default errorUtils;

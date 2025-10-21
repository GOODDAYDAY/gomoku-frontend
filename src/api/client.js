// Simple API client using fetch
// API base URL based on environment
const getApiBase = () => {
  const env = process.env.REACT_APP_ENV;

  switch (env) {
    case 'development':
      return 'http://127.0.0.1:8083';
    case 'test':
      return 'https://test-api-gomoku.goodyhao.me';
    case 'production':
      return 'https://api-gomoku.goodyhao.me';
    default:
      // Default to local development
      return 'http://127.0.0.1:8083';
  }
};

const API_BASE = getApiBase();

export const API_BASE_URL = API_BASE;

// Log current API base for debugging
console.log(`[API Client] Environment: ${process.env.REACT_APP_ENV || 'default (development)'}`);
console.log(`[API Client] Using API Base: ${API_BASE}`);

/**
 * Send HTTP request
 * @param {string} path - API path
 * @param {Object} options - Request options
 * @returns {Promise<any>} Response data
 *
 * Note: X-User-Id header is automatically added by API Gateway based on JWT token
 * Frontend should not manually set this header to ensure security and consistency
 */
async function request(path, { method = "GET", headers = {}, body } = {}) {
  const token =
    typeof window !== "undefined" && window?.localStorage
      ? localStorage.getItem("token")
      : null;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      // Only send Authorization token, X-User-Id is handled by gateway
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json().catch(() => ({})) : await res.text();

  // Handle HTTP errors
  if (!res.ok) {
    const message = data?.errorMsg || data?.message || data?.error || res.statusText || "Request failed";
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    err.errorCode = data?.errorCode;
    throw err;
  }

  // Handle backend business logic errors (ApiResult with success: false)
  if (data && typeof data === "object" && data.success === false) {
    const message = data.errorMsg || data.message || data.error || `Error ${data.errorCode || "occurred"}`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    err.errorCode = data.errorCode;
    throw err;
  }

  return data;
}

export const api = {
  post: (path, body, opts = {}) => {
    const { headers = {}, ...rest } = opts;
    return request(path, { method: "POST", body, ...rest, headers });
  },
  get: (path, opts = {}) => {
    const { headers = {}, ...rest } = opts;
    return request(path, { method: "GET", ...rest, headers });
  },
};

export default api;

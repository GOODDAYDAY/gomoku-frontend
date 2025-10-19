// Simple API client using fetch
// Environment-based API endpoint configuration
const API_ENDPOINTS = {
  // Local development with backend gateway
  development: "http://localhost:8083",
  // Test environment
  test: "https://test-api-gomoku.goodyhao.me",
  // Production environment
  production: "https://api-gomoku.goodyhao.me",
};

const API_BASE = API_ENDPOINTS[process.env.REACT_APP_ENV || process.env.NODE_ENV] || API_ENDPOINTS.development;

async function request(path, { method = "GET", headers = {}, body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json().catch(() => ({})) : await res.text();

  // Handle HTTP errors and logical ApiResult errors
  if (!res.ok) {
    const message = data?.message || data?.error || res.statusText || "Request failed";
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  // Backend wraps with { success, errorCode, errorMsg, data }
  if (typeof data === "object" && data && ("success" in data || "errorCode" in data)) {
    // Success only if success=true AND errorCode=0 (or errorCode is not present)
    const isSuccess = data.success && (data.errorCode === 0 || data.errorCode === undefined);

    if (isSuccess) {
      return data;
    }

    // Handle error response
    const err = new Error(data.errorMsg || data.errorCode || "Request failed");
    err.status = 200;
    err.errorCode = data.errorCode;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  post: (path, body, opts = {}) => {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}`, ...(opts.headers || {}) } : opts.headers;
    return request(path, { method: "POST", body, ...opts, headers });
  },
  get: (path, opts = {}) => {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}`, ...(opts.headers || {}) } : opts.headers;
    return request(path, { method: "GET", ...opts, headers });
  },
};

export default api;

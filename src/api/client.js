// Simple API client using fetch
// Hard-coded API base per deployment requirement
const API_BASE = "http://test-api-gomoku.goodyhao.me";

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
  if (typeof data === "object" && data && ("success" in data)) {
    if (data.success) return data;
    const err = new Error(data.errorMsg || "Request failed");
    err.status = 200;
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

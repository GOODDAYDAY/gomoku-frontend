// Simple API client using fetch
// Hard-coded API base per deployment requirement
const API_BASE = "https://test-api-gomoku.goodyhao.me";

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

  if (!res.ok) {
    const message = data?.message || data?.error || res.statusText || "Request failed";
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  post: (path, body, opts) => request(path, { method: "POST", body, ...opts }),
  get: (path, opts) => request(path, { method: "GET", ...opts }),
};

export default api;

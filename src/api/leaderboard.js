import { api } from "./client";

const categoryMap = {
  Daily: "DAILY",
  Monthly: "MONTHLY",
  Season: "SEASONAL",
  Seasonal: "SEASONAL",
  TOTAL: "TOTAL",
};

function normalizeType(type) {
  if (!type) return "SEASONAL";
  if (categoryMap[type]) return categoryMap[type];
  const upper = String(type).toUpperCase();
  return categoryMap[upper] || upper;
}

export async function fetchLeaderboard(type, limit = 50) {
  const backendType = normalizeType(type);
  const params = new URLSearchParams({ type: backendType, limit: String(limit) });
  const res = await api.get(`/api/ranking/leaderboard?${params.toString()}`);
  return res?.data || res;
}

export async function fetchUserRank(type) {
  const backendType = normalizeType(type);
  const params = new URLSearchParams({ type: backendType });
  const res = await api.get(`/api/ranking/my-rank?${params.toString()}`);
  return res?.data || res;
}

export const leaderboardApi = {
  fetchLeaderboard,
  fetchUserRank,
};

export default leaderboardApi;

import { api } from "./client";

export async function getGptMove(board, next) {
  const res = await api.post("/api/gomoku/ai/gpt-move", { board, next });
  return res?.data || res;
}

export const aiApi = { getGptMove };
export default aiApi;


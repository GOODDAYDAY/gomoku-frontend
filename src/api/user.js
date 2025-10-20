import { api } from "./client";

export async function fetchCurrentUser() {
  const res = await api.get("/api/user/verify");
  return res?.data || res;
}

export const userApi = {
  fetchCurrentUser,
};

export default userApi;

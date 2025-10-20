import { api } from "./client";
import { rsaEncryptPkcs1v15 } from "./rsa";

async function getPublicKey() {
  const res = await api.get("/api/user/public-key");
  // Backend wraps in ApiResult { code, message, data }
  return res?.data || res; 
}

async function registerUser({ email, nickname, password, country, gender }) {
  const pem = await getPublicKey();

  // Import RSA public key from PEM
  const cipherB64 = rsaEncryptPkcs1v15(pem, password);

  const username = (nickname || "").trim();
  const payload = {
    email: (email || "").trim(),
    nickname: username, // backend expects 'nickname'
    encryptedPassword: cipherB64,
    country,
    gender: typeof gender === "string" ? (gender === "Male" ? 1 : gender === "Female" ? 2 : 0) : gender,
  };

  const res = await api.post("/api/user/register", payload);
  return res?.data || res;
}

async function loginUser({ email, password }) {
  const pem = await getPublicKey();

  const cipherB64 = rsaEncryptPkcs1v15(pem, password);

  const payload = {
    username: (email || "").trim(),
    encryptedPassword: cipherB64,
  };
  const res = await api.post("/api/user/login", payload);
  return res?.data || res;
}

export const authApi = { getPublicKey, registerUser, loginUser };
export default authApi;

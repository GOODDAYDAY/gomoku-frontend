import { api } from "./client";

async function getPublicKey() {
  const res = await api.get("/user/public-key");
  // Backend wraps in ApiResult { code, message, data }
  return res?.data || res; 
}

async function registerUser({ email, nickname, password, country, gender }) {
  const pem = await getPublicKey();

  // Import RSA public key from PEM
  const keyData = pem
    .replace("-----BEGIN PUBLIC KEY-----", "")
    .replace("-----END PUBLIC KEY-----", "")
    .replace(/\s+/g, "");
  const raw = Uint8Array.from(atob(keyData), c => c.charCodeAt(0)).buffer;
  const cryptoKey = await window.crypto.subtle.importKey(
    "spki",
    raw,
    {
      name: "RSA-OAEP",
      hash: "SHA-256",
    },
    false,
    ["encrypt"]
  );

  // Encrypt password
  const enc = new TextEncoder().encode(password);
  const cipherBuf = await window.crypto.subtle.encrypt({ name: "RSA-OAEP" }, cryptoKey, enc);
  const cipherB64 = btoa(String.fromCharCode(...new Uint8Array(cipherBuf)));

  const payload = {
    email,
    nickname,
    encryptedPassword: cipherB64,
    country,
    gender: typeof gender === "string" ? (gender === "Male" ? 1 : gender === "Female" ? 2 : 0) : gender,
  };

  const res = await api.post("/user/register", payload);
  return res?.data || res;
}

export const authApi = { getPublicKey, registerUser };
export default authApi;

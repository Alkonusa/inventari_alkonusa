export const SESSION_COOKIE = "ati_session";
export const SESSION_MAX_AGE = 60 * 60; // 1 jam

const username = () => process.env.ADMIN_USERNAME || "admin";
const password = () => process.env.ADMIN_PASSWORD || "adminalkonusa123";
const secret = () => process.env.AUTH_SESSION_SECRET || password();

function toHex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sign(payload: string) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
}

export function checkCredentials(u: string, p: string) {
  return u === username() && p === password() && p.length > 0;
}

export async function createSessionToken() {
  const exp = String(Date.now() + SESSION_MAX_AGE * 1000);
  return `${exp}.${await sign(exp)}`;
}

export async function verifySessionToken(token?: string | null) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return sig === (await sign(exp));
}

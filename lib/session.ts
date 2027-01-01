import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "cbour_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 180;

export type Session = { personId: number | null };

function normalizeCode(code: string) {
  return code.trim().toLowerCase();
}

/** The family code is part of the key, so changing it signs everybody out. */
function signingKey() {
  const secret = process.env.SESSION_SECRET ?? "";
  const code = normalizeCode(process.env.FAMILY_CODE ?? "");
  if (secret.length < 32 || !code) {
    throw new Error(
      "FAMILY_CODE et SESSION_SECRET (32 caractères minimum) doivent être définis, voir .env.example",
    );
  }
  return createHmac("sha256", secret).update(code).digest();
}

export function sign(value: string) {
  return createHmac("sha256", signingKey()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isFamilyCode(code: string) {
  return safeEqual(
    sign(`code:${normalizeCode(code)}`),
    sign(`code:${normalizeCode(process.env.FAMILY_CODE ?? "")}`),
  );
}

export function sealSession({ personId }: Session) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const payload = `${personId ?? 0}.${expires}`;
  return `${payload}.${sign(`session:${payload}`)}`;
}

export function openSession(token: string | undefined): Session | null {
  const [id, expires, signature] = token?.split(".") ?? [];
  if (!id || !expires || !signature) return null;
  if (!safeEqual(signature, sign(`session:${id}.${expires}`))) return null;
  if (Number(expires) * 1000 < Date.now()) return null;
  return { personId: Number(id) || null };
}

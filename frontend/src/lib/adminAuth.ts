import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";

const ADMIN_SESSION_COOKIE = "athar_admin_session";
const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

function jwtSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function verifyMasterSetupKey(key: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  return !!expected && key === expected;
}

export async function createAdminSessionToken(adminId: string): Promise<string> {
  return new SignJWT({ sub: adminId, kind: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_MAX_AGE_SECONDS}s`)
    .sign(jwtSecretKey());
}

export async function verifyAdminSessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecretKey());
    if (payload.kind !== "admin") return null;
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export const ADMIN_SESSION_COOKIE_NAME = ADMIN_SESSION_COOKIE;

export function adminSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  };
}

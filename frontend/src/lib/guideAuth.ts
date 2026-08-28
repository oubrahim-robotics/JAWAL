import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";

const GUIDE_SESSION_COOKIE = "athar_guide_session";
const GUIDE_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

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

export async function createGuideSessionToken(guideId: string): Promise<string> {
  return new SignJWT({ sub: guideId, kind: "guide" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${GUIDE_SESSION_MAX_AGE_SECONDS}s`)
    .sign(jwtSecretKey());
}

export async function verifyGuideSessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecretKey());
    if (payload.kind !== "guide") return null;
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export const GUIDE_SESSION_COOKIE_NAME = GUIDE_SESSION_COOKIE;

export function guideSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GUIDE_SESSION_MAX_AGE_SECONDS,
  };
}

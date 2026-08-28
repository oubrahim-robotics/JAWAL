import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminSessionCookieOptions, ADMIN_SESSION_COOKIE_NAME, createAdminSessionToken, verifyAdminPassword } from "@/lib/adminAuth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  const token = await createAdminSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, adminSessionCookieOptions());

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminSessionCookieOptions, ADMIN_SESSION_COOKIE_NAME, createAdminSessionToken, verifyPassword } from "@/lib/adminAuth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const admin = await prisma.admin.findUnique({ where: { email } });
  const valid = admin ? await verifyPassword(password, admin.passwordHash) : false;
  if (!admin || !valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createAdminSessionToken(admin.id);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, adminSessionCookieOptions());

  return NextResponse.json({
    admin: { id: admin.id, email: admin.email, displayName: admin.displayName, role: admin.role },
  });
}

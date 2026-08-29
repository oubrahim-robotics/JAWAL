import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminSessionCookieOptions, ADMIN_SESSION_COOKIE_NAME, createAdminSessionToken, hashPassword, verifyMasterSetupKey } from "@/lib/adminAuth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const count = await prisma.admin.count();
  return NextResponse.json({ needsSetup: count === 0 });
}

export async function POST(request: Request) {
  const existingCount = await prisma.admin.count();
  if (existingCount > 0) {
    return NextResponse.json({ error: "Admin accounts already exist. Ask a super admin to invite you." }, { status: 409 });
  }

  const body = await request.json().catch(() => null);
  const masterKey = typeof body?.masterKey === "string" ? body.masterKey : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";

  if (!verifyMasterSetupKey(masterKey)) {
    return NextResponse.json({ error: "Incorrect setup key." }, { status: 401 });
  }
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!displayName) {
    return NextResponse.json({ error: "Display name is required." }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);
  const admin = await prisma.admin.create({
    data: { email, passwordHash, displayName, role: "SUPER_ADMIN" },
  });

  const token = await createAdminSessionToken(admin.id);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, adminSessionCookieOptions());

  return NextResponse.json({
    admin: { id: admin.id, email: admin.email, displayName: admin.displayName, role: admin.role },
  });
}

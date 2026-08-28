import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createHostSessionToken, hostSessionCookieOptions, HOST_SESSION_COOKIE_NAME, verifyPassword } from "@/lib/hostAuth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const host = await prisma.host.findUnique({ where: { email } });
  const valid = host ? await verifyPassword(password, host.passwordHash) : false;
  if (!host || !valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createHostSessionToken(host.id);
  const cookieStore = await cookies();
  cookieStore.set(HOST_SESSION_COOKIE_NAME, token, hostSessionCookieOptions());

  return NextResponse.json({
    host: { id: host.id, email: host.email, displayName: host.displayName, bio: host.bio, photoUrl: host.photoUrl },
  });
}

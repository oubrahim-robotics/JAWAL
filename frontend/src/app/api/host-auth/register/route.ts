import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createHostSessionToken, hashPassword, hostSessionCookieOptions, HOST_SESSION_COOKIE_NAME } from "@/lib/hostAuth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!displayName || !bio) {
    return NextResponse.json({ error: "Name and bio are required." }, { status: 400 });
  }

  const existing = await prisma.host.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const host = await prisma.host.create({ data: { email, passwordHash, displayName, bio } });

  const token = await createHostSessionToken(host.id);
  const cookieStore = await cookies();
  cookieStore.set(HOST_SESSION_COOKIE_NAME, token, hostSessionCookieOptions());

  return NextResponse.json({
    host: { id: host.id, email: host.email, displayName: host.displayName, bio: host.bio, photoUrl: host.photoUrl },
  });
}

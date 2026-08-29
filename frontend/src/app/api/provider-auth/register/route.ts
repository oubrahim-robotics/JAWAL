import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createProviderSessionToken, hashPassword, providerSessionCookieOptions, PROVIDER_SESSION_COOKIE_NAME } from "@/lib/providerAuth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";
  const cinDocumentUrl = typeof body?.cinDocumentUrl === "string" ? body.cinDocumentUrl.trim() : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!displayName || !bio) {
    return NextResponse.json({ error: "Name and bio are required." }, { status: 400 });
  }
  if (!cinDocumentUrl) {
    return NextResponse.json({ error: "A CIN (national ID) document is required." }, { status: 400 });
  }

  const existing = await prisma.serviceProvider.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const provider = await prisma.serviceProvider.create({ data: { email, passwordHash, displayName, bio, cinDocumentUrl } });

  const token = await createProviderSessionToken(provider.id);
  const cookieStore = await cookies();
  cookieStore.set(PROVIDER_SESSION_COOKIE_NAME, token, providerSessionCookieOptions());

  return NextResponse.json({
    provider: { id: provider.id, email: provider.email, displayName: provider.displayName, bio: provider.bio, photoUrl: provider.photoUrl },
  });
}

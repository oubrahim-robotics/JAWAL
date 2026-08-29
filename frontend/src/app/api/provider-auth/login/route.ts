import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createProviderSessionToken, providerSessionCookieOptions, PROVIDER_SESSION_COOKIE_NAME, verifyPassword } from "@/lib/providerAuth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const provider = await prisma.serviceProvider.findUnique({ where: { email } });
  const valid = provider ? await verifyPassword(password, provider.passwordHash) : false;
  if (!provider || !valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createProviderSessionToken(provider.id);
  const cookieStore = await cookies();
  cookieStore.set(PROVIDER_SESSION_COOKIE_NAME, token, providerSessionCookieOptions());

  return NextResponse.json({
    provider: { id: provider.id, email: provider.email, displayName: provider.displayName, bio: provider.bio, photoUrl: provider.photoUrl },
  });
}

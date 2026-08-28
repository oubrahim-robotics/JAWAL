import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createGuideSessionToken, guideSessionCookieOptions, GUIDE_SESSION_COOKIE_NAME, verifyPassword } from "@/lib/guideAuth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const guide = await prisma.guide.findUnique({ where: { email } });
  const valid = guide ? await verifyPassword(password, guide.passwordHash) : false;
  if (!guide || !valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  if (guide.status === "REJECTED") {
    return NextResponse.json({ error: "This guide account has been suspended." }, { status: 403 });
  }

  const token = await createGuideSessionToken(guide.id);
  const cookieStore = await cookies();
  cookieStore.set(GUIDE_SESSION_COOKIE_NAME, token, guideSessionCookieOptions());

  return NextResponse.json({
    guide: {
      id: guide.id,
      email: guide.email,
      displayName: guide.displayName,
      bio: guide.bio,
      photoUrl: guide.photoUrl,
      languages: guide.languages,
      specialties: guide.specialties,
      area: guide.area,
      priceRange: guide.priceRange,
      dailyRate: guide.dailyRate,
      currency: guide.currency,
      status: guide.status,
    },
  });
}

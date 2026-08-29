import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createGuideSessionToken, guideSessionCookieOptions, GUIDE_SESSION_COOKIE_NAME, hashPassword } from "@/lib/guideAuth";
import { GUIDE_QUIZ_CORRECT_ANSWERS, GUIDE_QUIZ_PASS_THRESHOLD } from "@/lib/guideQuiz";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const photoUrl = typeof body?.photoUrl === "string" ? body.photoUrl.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";
  const area = typeof body?.area === "string" ? body.area.trim() : "";
  const languages = Array.isArray(body?.languages) ? body.languages.filter((l: unknown) => typeof l === "string") : [];
  const specialties = Array.isArray(body?.specialties) ? body.specialties.filter((s: unknown) => typeof s === "string") : [];
  const priceRange = typeof body?.priceRange === "string" ? body.priceRange.trim() : null;
  const cinDocumentUrl = typeof body?.cinDocumentUrl === "string" ? body.cinDocumentUrl.trim() : "";
  const quizAnswers = Array.isArray(body?.quizAnswers) ? body.quizAnswers.map(Number) : [];
  const correctAnswers = GUIDE_QUIZ_CORRECT_ANSWERS;
  const quizScore = correctAnswers.reduce((score: number, answer, index) => score + (quizAnswers[index] === answer ? 1 : 0), 0);
  const quizPassed = quizScore >= GUIDE_QUIZ_PASS_THRESHOLD;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!displayName || !photoUrl || !bio || !area) {
    return NextResponse.json({ error: "Name, photo, bio, and area are required." }, { status: 400 });
  }
  if (!cinDocumentUrl) {
    return NextResponse.json({ error: "A CIN (national ID) document is required." }, { status: 400 });
  }
  if (quizAnswers.length !== correctAnswers.length) return NextResponse.json({ error: "Complete the guide qualification quiz." }, { status: 400 });
  if (!quizPassed) return NextResponse.json({ error: `Quiz not passed (${quizScore}/${correctAnswers.length}). You need at least 3 correct answers.` }, { status: 400 });

  const existing = await prisma.guide.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const guide = await prisma.guide.create({
    data: { email, passwordHash, displayName, photoUrl, bio, area, languages, specialties, priceRange, cinDocumentUrl, quizScore, quizPassed, quizAnswers },
  });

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

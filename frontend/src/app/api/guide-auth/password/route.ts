import { NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/guideAuth";
import { getCurrentGuideId } from "@/lib/guideSession";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const guideId = await getCurrentGuideId();
  if (!guideId) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  if (!currentPassword || newPassword.length < 8) return NextResponse.json({ error: "Current password and a new password of at least 8 characters are required." }, { status: 400 });
  const guide = await prisma.guide.findUnique({ where: { id: guideId }, select: { passwordHash: true } });
  if (!guide || !(await verifyPassword(currentPassword, guide.passwordHash))) return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  if (await verifyPassword(newPassword, guide.passwordHash)) return NextResponse.json({ error: "New password must be different." }, { status: 400 });
  await prisma.guide.update({ where: { id: guideId }, data: { passwordHash: await hashPassword(newPassword) } });
  return NextResponse.json({ success: true });
}

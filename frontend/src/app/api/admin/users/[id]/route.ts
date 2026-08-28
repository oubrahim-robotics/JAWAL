import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const data: { displayName?: string; email?: string; banned?: boolean } = {};
  if (typeof body?.displayName === "string" && body.displayName.trim()) data.displayName = body.displayName.trim();
  if (typeof body?.email === "string" && body.email.trim()) data.email = body.email.trim().toLowerCase();
  if (typeof body?.banned === "boolean") data.banned = body.banned;
  if (!Object.keys(data).length) return NextResponse.json({ error: "No valid changes." }, { status: 400 });
  const user = await prisma.user.update({ where: { id }, data, select: { id: true, email: true, displayName: true, banned: true, createdAt: true } });
  return NextResponse.json({ user: { ...user, createdAt: user.createdAt.toISOString() } });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { id } = await params;
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/adminAuth";
import { getCurrentAdmin, isSuperAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isSuperAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true, displayName: true, role: true, createdAt: true },
  });
  return NextResponse.json({ admins });
}

export async function POST(request: Request) {
  const requester = await getCurrentAdmin();
  if (!requester || requester.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const role = body?.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "MODERATOR";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!displayName) {
    return NextResponse.json({ error: "Display name is required." }, { status: 400 });
  }

  const existing = await prisma.admin.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An admin with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const admin = await prisma.admin.create({ data: { email, passwordHash, displayName, role } });

  return NextResponse.json({
    admin: { id: admin.id, email: admin.email, displayName: admin.displayName, role: admin.role, createdAt: admin.createdAt },
  });
}

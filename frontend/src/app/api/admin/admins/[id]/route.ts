import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const requester = await getCurrentAdmin();
  if (!requester || requester.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const role = body?.role;
  if (role !== "SUPER_ADMIN" && role !== "MODERATOR") {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  if (id === requester.id && role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "You can't demote yourself." }, { status: 400 });
  }

  const admin = await prisma.admin.update({
    where: { id },
    data: { role },
    select: { id: true, email: true, displayName: true, role: true, createdAt: true },
  });

  return NextResponse.json({ admin });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const requester = await getCurrentAdmin();
  if (!requester || requester.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  if (id === requester.id) {
    return NextResponse.json({ error: "You can't delete your own account." }, { status: 400 });
  }

  await prisma.admin.delete({ where: { id } }).catch(() => {});
  return NextResponse.json({ success: true });
}

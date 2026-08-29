import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (status !== "APPROVED" && status !== "REJECTED") {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  if (status === "APPROVED") {
    const candidate = await prisma.stay.findUnique({ where: { id }, select: { ownershipDocumentUrl: true } });
    if (!candidate?.ownershipDocumentUrl) {
      return NextResponse.json({ error: "Ownership proof is required before approval." }, { status: 400 });
    }
  }

  const stay = await prisma.stay.update({ where: { id }, data: { status } });
  return NextResponse.json({ stay });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { id } = await params;
  await prisma.stay.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

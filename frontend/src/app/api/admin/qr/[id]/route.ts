import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  await prisma.qrCode.delete({ where: { id } }).catch(() => {});
  return NextResponse.json({ success: true });
}

import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

function generateCode(): string {
  return Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
}

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const codes = await prisma.qrCode.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ codes });
}

export async function POST(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const targetType = body?.targetType;
  const targetId = typeof body?.targetId === "string" ? body.targetId : "";
  const targetLabel = typeof body?.targetLabel === "string" ? body.targetLabel : "";

  if (!["LANDMARK", "GUIDE", "STAY"].includes(targetType) || !targetId || !targetLabel) {
    return NextResponse.json({ error: "targetType, targetId, and targetLabel are required." }, { status: 400 });
  }

  let code = generateCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await prisma.qrCode.findUnique({ where: { code } });
    if (!existing) break;
    code = generateCode();
  }

  const qr = await prisma.qrCode.create({ data: { code, targetType, targetId, targetLabel } });
  return NextResponse.json({ code: qr });
}

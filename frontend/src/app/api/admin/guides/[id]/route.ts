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
    const candidate = await prisma.guide.findUnique({ where: { id }, select: { quizPassed: true } });
    if (!candidate?.quizPassed) {
      return NextResponse.json({ error: "The guide must pass the qualification quiz before approval." }, { status: 400 });
    }
  }

  const guide = await prisma.guide.update({ where: { id }, data: { status } });
  return NextResponse.json({ guide });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const { id } = await params;
  await prisma.guide.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const guides = await prisma.guide.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ guides });
}

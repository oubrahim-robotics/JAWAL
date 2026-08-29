import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const stays = await prisma.stay.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      host: { select: { displayName: true, email: true } },
      bookings: { orderBy: { createdAt: "desc" }, include: { user: { select: { displayName: true } } } },
    },
  });
  return NextResponse.json({ stays });
}

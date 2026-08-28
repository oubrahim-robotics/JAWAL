import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const stays = await prisma.stay.findMany({
    orderBy: { createdAt: "desc" },
    include: { host: { select: { displayName: true, email: true } } },
  });
  return NextResponse.json({ stays });
}

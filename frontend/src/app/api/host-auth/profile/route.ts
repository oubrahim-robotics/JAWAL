import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentHostId } from "@/lib/hostSession";

export async function PATCH(request: Request) {
  const hostId = await getCurrentHostId();
  if (!hostId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";

  if (!displayName || !bio) {
    return NextResponse.json({ error: "Name and bio are required." }, { status: 400 });
  }

  const host = await prisma.host.update({ where: { id: hostId }, data: { displayName, bio } });

  return NextResponse.json({
    host: { id: host.id, email: host.email, displayName: host.displayName, bio: host.bio, photoUrl: host.photoUrl },
  });
}

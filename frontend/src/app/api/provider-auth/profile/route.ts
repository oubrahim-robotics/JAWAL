import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentProviderId } from "@/lib/providerSession";

export async function PATCH(request: Request) {
  const providerId = await getCurrentProviderId();
  if (!providerId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";
  const photoUrl = typeof body?.photoUrl === "string" ? body.photoUrl.trim() || null : null;

  if (!displayName || !bio) {
    return NextResponse.json({ error: "Name and bio are required." }, { status: 400 });
  }

  const provider = await prisma.serviceProvider.update({
    where: { id: providerId },
    data: { displayName, bio, photoUrl },
  });

  return NextResponse.json({
    provider: { id: provider.id, email: provider.email, displayName: provider.displayName, bio: provider.bio, photoUrl: provider.photoUrl },
  });
}

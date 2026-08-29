import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentHostId } from "@/lib/hostSession";

export async function GET() {
  const hostId = await getCurrentHostId();
  if (!hostId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const stays = await prisma.stay.findMany({ where: { hostId }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ stays });
}

export async function POST(request: Request) {
  const hostId = await getCurrentHostId();
  if (!hostId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const area = typeof body?.area === "string" ? body.area.trim() : "";
  const address = typeof body?.address === "string" ? body.address.trim() : null;
  const pricePerNight = Number.isFinite(body?.pricePerNight) ? Math.trunc(body.pricePerNight) : 0;
  const currency = typeof body?.currency === "string" ? body.currency : "";
  const capacity = Number.isFinite(body?.capacity) ? Math.trunc(body.capacity) : 0;
  const amenities = Array.isArray(body?.amenities) ? body.amenities.filter((a: unknown) => typeof a === "string") : [];
  const photoUrl = typeof body?.photoUrl === "string" ? body.photoUrl.trim() || null : null;
  const panoramaUrl = typeof body?.panoramaUrl === "string" ? body.panoramaUrl.trim() : "";
  const ownershipDocumentUrl = typeof body?.ownershipDocumentUrl === "string" ? body.ownershipDocumentUrl.trim() : "";

  if (!title || !description || !area || !currency || (!photoUrl && !panoramaUrl) || !ownershipDocumentUrl || pricePerNight <= 0 || capacity <= 0) {
    return NextResponse.json({ error: "Property details, at least one photo or 360 panorama, and proof of ownership are required." }, { status: 400 });
  }

  const stay = await prisma.stay.create({
    data: { hostId, title, description, area, address, pricePerNight, currency, capacity, amenities, photoUrl, panoramaUrl: panoramaUrl || null, ownershipDocumentUrl },
  });

  return NextResponse.json({ stay });
}

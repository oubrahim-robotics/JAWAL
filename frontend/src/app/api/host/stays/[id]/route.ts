import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentHostId } from "@/lib/hostSession";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const hostId = await getCurrentHostId();
  if (!hostId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.stay.findUnique({ where: { id } });
  if (!existing || existing.hostId !== hostId) {
    return NextResponse.json({ error: "Stay not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const area = typeof body?.area === "string" ? body.area.trim() : "";
  const address = typeof body?.address === "string" ? body.address.trim() || null : null;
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

  const stay = await prisma.stay.update({
    where: { id },
    data: {
      title,
      description,
      area,
      address,
      pricePerNight,
      currency,
      capacity,
      amenities,
      photoUrl,
      panoramaUrl,
      ownershipDocumentUrl,
      status: "PENDING",
    },
  });

  return NextResponse.json({ stay });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentProviderId } from "@/lib/providerSession";

export async function GET() {
  const providerId = await getCurrentProviderId();
  if (!providerId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const services = await prisma.service.findMany({ where: { providerId }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const providerId = await getCurrentProviderId();
  if (!providerId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const category = typeof body?.category === "string" ? body.category.trim() : "";
  const area = typeof body?.area === "string" ? body.area.trim() : "";
  const price = Number.isFinite(body?.price) ? Math.trunc(body.price) : 0;
  const priceUnit = typeof body?.priceUnit === "string" ? body.priceUnit : "";
  const currency = typeof body?.currency === "string" ? body.currency : "";

  if (!title || !description || !category || !area || !currency || !priceUnit || price <= 0) {
    return NextResponse.json({ error: "Title, description, category, area, price, unit, and currency are required." }, { status: 400 });
  }

  const service = await prisma.service.create({
    data: { providerId, title, description, category, area, price, priceUnit, currency },
  });

  return NextResponse.json({ service });
}

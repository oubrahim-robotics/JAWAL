import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PROVIDER_SESSION_COOKIE_NAME } from "@/lib/providerAuth";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(PROVIDER_SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}

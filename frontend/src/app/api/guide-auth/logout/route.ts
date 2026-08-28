import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GUIDE_SESSION_COOKIE_NAME } from "@/lib/guideAuth";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(GUIDE_SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}

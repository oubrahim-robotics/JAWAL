import { NextResponse } from "next/server";
import { getCurrentHost } from "@/lib/hostSession";

export async function GET() {
  const host = await getCurrentHost();
  return NextResponse.json({ host });
}

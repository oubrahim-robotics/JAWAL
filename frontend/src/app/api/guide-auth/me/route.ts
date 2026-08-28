import { NextResponse } from "next/server";
import { getCurrentGuide } from "@/lib/guideSession";

export async function GET() {
  const guide = await getCurrentGuide();
  return NextResponse.json({ guide });
}

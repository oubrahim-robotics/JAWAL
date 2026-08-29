import { NextResponse } from "next/server";
import { getCurrentProvider } from "@/lib/providerSession";

export async function GET() {
  const provider = await getCurrentProvider();
  return NextResponse.json({ provider });
}

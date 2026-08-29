import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/adminSession";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  if (!(await isAdminSession())) return NextResponse.json({ error: "Forbidden." }, { status: 403 }); const { filename } = await params; const safe = path.basename(filename);
  try { const data = await readFile(path.join(process.cwd(), "private_uploads", "ownership", safe)); const ext = path.extname(safe).toLowerCase(); const type = ext === ".pdf" ? "application/pdf" : ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg"; return new NextResponse(data, { headers: { "Content-Type": type, "Content-Disposition": `inline; filename="${safe}"`, "Cache-Control": "private, no-store" } }); } catch { return NextResponse.json({ error: "Document not found." }, { status: 404 }); }
}

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getCurrentHostId } from "@/lib/hostSession";
export const runtime = "nodejs";
const allowed = new Map([["application/pdf", ".pdf"], ["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"]]);
export async function POST(request: Request) {
  if (!(await getCurrentHostId())) return NextResponse.json({ error: "You must be signed in as a host." }, { status: 401 });
  const form = await request.formData(); const file = form.get("file"); if (!(file instanceof File)) return NextResponse.json({ error: "An ownership document is required." }, { status: 400 });
  const extension = allowed.get(file.type); if (!extension) return NextResponse.json({ error: "Upload a PDF, JPG, PNG, or WebP document." }, { status: 400 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "The document must be smaller than 10 MB." }, { status: 400 });
  const directory = path.join(process.cwd(), "private_uploads", "ownership"); await mkdir(directory, { recursive: true }); const filename = `${randomUUID()}${extension}`; await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/api/admin/ownership/${filename}` });
}

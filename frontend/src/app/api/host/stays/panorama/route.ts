import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getCurrentHostId } from "@/lib/hostSession";

export const runtime = "nodejs";
const allowed = new Map([["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"]]);

export async function POST(request: Request) {
  if (!(await getCurrentHostId())) return NextResponse.json({ error: "You must be signed in as a host." }, { status: 401 });
  const form = await request.formData(); const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "A panorama image is required." }, { status: 400 });
  const extension = allowed.get(file.type);
  if (!extension) return NextResponse.json({ error: "Use a JPG, PNG, or WebP panorama." }, { status: 400 });
  if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "The panorama must be smaller than 15 MB." }, { status: 400 });
  const directory = path.join(process.cwd(), "public", "uploads", "stays"); await mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}${extension}`; await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/stays/${filename}` });
}

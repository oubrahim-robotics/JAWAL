import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getCurrentHostId } from "@/lib/hostSession";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function POST(request: Request) {
  if (!(await getCurrentHostId())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const data = await request.formData();
  const file = data.get("file");
  if (!(file instanceof File) || !EXTENSIONS[file.type]) {
    return NextResponse.json({ error: "Upload a JPG, PNG or WebP image." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "The image must be smaller than 10 MB." }, { status: 400 });
  }

  const directory = path.join(process.cwd(), "public", "uploads", "stays");
  await mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}${EXTENSIONS[file.type]}`;
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/stays/${filename}` });
}

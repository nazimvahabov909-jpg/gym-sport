import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin/guard";
import { slugify } from "@/lib/slug";
import {
  IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  UPLOAD_DIR,
  UPLOAD_URL_PREFIX,
  VIDEO_TYPES,
} from "@/lib/uploads";

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "no_file" }, { status: 400 });
  }

  // ?kind=video opens the video slot; every other caller gets images only.
  const wantsVideo = request.nextUrl.searchParams.get("kind") === "video";
  const extension = (wantsVideo ? VIDEO_TYPES : IMAGE_TYPES).get(file.type);
  if (!extension) {
    return NextResponse.json({ error: "unsupported_type" }, { status: 415 });
  }
  if (file.size > (wantsVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES)) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }

  // Never trust the client-supplied filename: rebuild it from a slug plus
  // random bytes so nothing can escape the uploads directory or be guessed.
  const base = slugify(file.name.replace(/\.[^.]+$/, "")).slice(0, 60) || "file";
  const fileName = `${base}-${randomBytes(6).toString("hex")}.${extension}`;

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, fileName), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `${UPLOAD_URL_PREFIX}/${fileName}` });
}

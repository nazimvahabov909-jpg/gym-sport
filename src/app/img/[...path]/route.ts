import { createHash } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import sharp from "sharp";
import { DEVICE_SIZES, IMAGE_SIZES } from "@/lib/image-sizes";
import { UPLOAD_DIR } from "@/lib/uploads";

const MEDIA_DIR = path.join(process.cwd(), "public", "media");
const CACHE_DIR = path.join(process.cwd(), ".next", "cache", "img");
const WIDTHS = new Set([...IMAGE_SIZES, ...DEVICE_SIZES]);
const SOURCE = /_(jpe?g|png|webp|avif)\.webp$/i;

/** Work under way, shared by everyone asking for the same size. */
const running = new Map<string, Promise<Buffer>>();

async function resized(file: string, width: number, mtime: number) {
  const key = createHash("sha1").update(`${file}|${width}|${mtime}`).digest("hex");
  const cached = path.join(CACHE_DIR, `${key}.webp`);
  const hit = await readFile(cached).catch(() => null);
  if (hit) return hit;

  let job = running.get(key);
  if (!job) {
    job = (async () => {
      const out = await sharp(file)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer();
      // Written aside and renamed, so no reader ever sees half a file. A disk
      // that cannot be written only costs the next visitor the same work.
      const temp = `${cached}.${process.pid}.${Date.now()}`;
      await mkdir(CACHE_DIR, { recursive: true })
        .then(() => writeFile(temp, out))
        .then(() => rename(temp, cached))
        .catch(() => {});
      return out;
    })().finally(() => running.delete(key));
    running.set(key, job);
  }
  return job;
}

const notFound = () =>
  new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });

/** `/img/360/products/20_jpg.webp` → public/media/products/20.jpg as a 360px WebP. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const [size, ...parts] = (await params).path;
  const width = Number(size);
  const [root, rest] = parts[0] === "uploads" ? [UPLOAD_DIR, parts.slice(1)] : [MEDIA_DIR, parts];
  const address = path.resolve(root, ...rest);
  const file = address.replace(SOURCE, ".$1");
  if (!WIDTHS.has(width) || file === address || !file.startsWith(root + path.sep)) return notFound();

  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return notFound();

  try {
    const body = await resized(file, width, info.mtimeMs);
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(body.length),
        // A changed picture always gets a new file name.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error(`[img] ${file}`, error);
    return notFound();
  }
}

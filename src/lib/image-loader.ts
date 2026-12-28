"use client";

/**
 * Sends next/image to our own /img route instead of /_next/image. The built-in
 * optimizer reads local files over the visitor's own connection (16.3.5,
 * fetchInternalImage): when they leave the page mid-way the read never ends,
 * and that size of that image stays blank for everyone until a restart.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  const match = /^\/media\/(.+)\.(jpe?g|png|webp|avif)$/i.exec(src);
  // `/media/products/20.jpg` → `/img/360/products/20_jpg.webp`. No query string
  // and always .webp: Hostinger's front server treats .jpg and .png addresses
  // as files of its own and the request does not arrive here intact.
  return match ? `/img/${width}/${match[1]}_${match[2]}.webp` : src;
}

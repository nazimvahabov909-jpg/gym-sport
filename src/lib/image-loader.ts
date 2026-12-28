"use client";

/**
 * Sends next/image to our own /img route instead of /_next/image. The built-in
 * optimizer reads local files over the visitor's own connection (16.3.5,
 * fetchInternalImage): when they leave the page mid-way the read never ends,
 * and that size of that image stays blank for everyone until a restart.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith("/media/") || /\.(svg|gif)$/i.test(src)) return src;
  return `/img${src.slice("/media".length)}?w=${width}`;
}

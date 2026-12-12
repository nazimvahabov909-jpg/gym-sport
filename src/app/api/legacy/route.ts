import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { routing } from "@/i18n/routing";
import { LEGACY_CATEGORY_KEYS } from "@/lib/legacy-urls";

/** The old shop was Russian-first, so old links land on the Russian pages. */
const LOCALE = routing.defaultLocale;

/**
 * 301s the old OpenCart addresses (`/index.php?route=product/product&product_id=20`
 * and friends) to their pages on this site, so links and search rankings built
 * up by the old shop carry over. src/proxy.ts sends those requests here.
 */
export async function GET(request: NextRequest) {
  const target = await resolve(request.nextUrl.searchParams);
  // Relative on purpose: behind the host's proxy the request origin is the
  // internal bind address, not the public domain.
  return new NextResponse(null, { status: 301, headers: { Location: target } });
}

async function resolve(params: URLSearchParams): Promise<string> {
  const route = params.get("route") ?? "";
  const home = `/${LOCALE}`;

  try {
    if (route === "product/product") {
      const legacyId = Number(params.get("product_id"));
      if (!Number.isInteger(legacyId) || legacyId <= 0) return `${home}/catalog`;
      const product = await db.product.findUnique({
        where: { legacyId },
        select: { translations: { where: { locale: LOCALE }, select: { slug: true } } },
      });
      const slug = product?.translations[0]?.slug;
      return slug ? `${home}/product/${slug}` : `${home}/catalog`;
    }

    if (route === "product/category") {
      const key = LEGACY_CATEGORY_KEYS[params.get("path") ?? ""];
      if (!key) return `${home}/catalog`;
      const category = await db.category.findUnique({
        where: { key },
        select: { translations: { where: { locale: LOCALE }, select: { slug: true } } },
      });
      const slug = category?.translations[0]?.slug;
      return slug ? `${home}/catalog/${slug}` : `${home}/catalog`;
    }
  } catch {
    // A database hiccup should still land the visitor somewhere useful.
    return `${home}/catalog`;
  }

  if (route === "product/search") {
    const q = params.get("search") ?? params.get("tag") ?? "";
    return q ? `${home}/search?q=${encodeURIComponent(q)}` : `${home}/search`;
  }
  if (route.startsWith("product/manufacturer")) return `${home}/brands`;
  if (route === "information/contact") return `${home}/contacts`;
  if (route.startsWith("blog/")) return `${home}/blog`;
  return home;
}

import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { locales, type Locale } from "@/i18n/routing";
import { absolute, languageUrls } from "@/lib/seo";

type Entry = MetadataRoute.Sitemap[number];
type Paths = Partial<Record<Locale, string>>;

/** Edits in admin rebuild it at once; the hourly refresh lets scheduled posts in. */
export const revalidate = 3600;

const sameForAll = (path: string) => Object.fromEntries(locales.map((l) => [l, path])) as Paths;

const byLocale = (rows: { locale: string; slug: string }[], prefix: string) =>
  Object.fromEntries(rows.map((r) => [r.locale, `${prefix}/${r.slug}`])) as Paths;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: Entry[] = [];

  /** One entry per language, each carrying the full hreflang set of its siblings. */
  const push = (paths: Paths, options: Omit<Entry, "url" | "alternates"> = {}) => {
    const languages = languageUrls((l) => paths[l]);
    for (const locale of locales) {
      const path = paths[locale];
      // The home page's path is "", which is falsy — compare against undefined.
      if (path === undefined) continue;
      entries.push({
        changeFrequency: "weekly",
        ...options,
        url: absolute(`/${locale}${path}`),
        alternates: { languages },
      });
    }
  };

  push(sameForAll(""), { changeFrequency: "daily", priority: 1 });
  push(sameForAll("/catalog"), { changeFrequency: "daily", priority: 0.9 });
  push(sameForAll("/brands"), { priority: 0.5 });
  push(sameForAll("/blog"), { priority: 0.5 });
  push(sameForAll("/contacts"), { changeFrequency: "monthly", priority: 0.6 });

  const translations = {
    where: { locale: { in: [...locales] } },
    select: { locale: true, slug: true },
  };

  try {
    const [categories, products, brands, pages, posts] = await Promise.all([
      // Same rule as the menus: sections with nothing in them stay out.
      db.category.findMany({
        where: {
          isActive: true,
          OR: [
            { products: { some: { product: { isActive: true } } } },
            { children: { some: { isActive: true, products: { some: { product: { isActive: true } } } } } },
          ],
        },
        select: { updatedAt: true, translations },
      }),
      db.product.findMany({
        where: { isActive: true },
        select: {
          updatedAt: true,
          translations,
          images: { orderBy: { sortOrder: "asc" }, take: 5, select: { url: true } },
        },
      }),
      // Brands with neither products nor a text are noindex, so they stay out.
      db.brand.findMany({
        where: { isActive: true, products: { some: { isActive: true } } },
        select: { slug: true, updatedAt: true },
      }),
      db.page.findMany({
        where: { isActive: true },
        select: { updatedAt: true, translations },
      }),
      db.post.findMany({
        where: { isActive: true, publishedAt: { lte: new Date() } },
        select: { updatedAt: true, image: true, translations },
      }),
    ]);

    for (const row of categories) {
      push(byLocale(row.translations, "/catalog"), {
        lastModified: row.updatedAt,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
    for (const row of products) {
      push(byLocale(row.translations, "/product"), {
        lastModified: row.updatedAt,
        priority: 0.7,
        images: row.images.map((i) => absolute(i.url)),
      });
    }
    for (const row of brands) {
      push(sameForAll(`/brands/${row.slug}`), { lastModified: row.updatedAt, priority: 0.6 });
    }
    for (const row of pages) {
      push(byLocale(row.translations, "/info"), {
        lastModified: row.updatedAt,
        changeFrequency: "monthly",
        priority: 0.3,
      });
    }
    for (const row of posts) {
      push(byLocale(row.translations, "/blog"), {
        lastModified: row.updatedAt,
        changeFrequency: "monthly",
        priority: 0.5,
        images: row.image ? [absolute(row.image)] : undefined,
      });
    }
  } catch {
    // A DB outage should still leave a valid sitemap with the static routes.
  }

  return entries;
}

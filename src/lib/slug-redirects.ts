import "server-only";
import { db } from "@/lib/db";
import { locales, type Locale } from "@/i18n/routing";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Keeps old addresses alive after a slug is edited in admin.
 *
 * Search rankings and shared links belong to the old URL, so every replaced
 * slug is remembered in the Setting row "slugRedirects" as
 * "<kind>:<locale>:<old slug>" → id, and the page that would have been a 404
 * answers with a permanent redirect to the item's current address instead.
 */
const KEY = "slugRedirects";

export type SlugKind = "product" | "catalog" | "info" | "blog" | "brands";
type SlugRow = { locale: string; slug: string };

const toMap = (value: unknown): Record<string, number> =>
  value && typeof value === "object" && !Array.isArray(value) ? { ...(value as Record<string, number>) } : {};

export async function rememberSlugs(
  tx: Prisma.TransactionClient,
  kind: SlugKind,
  id: number,
  before: SlugRow[],
  after: SlugRow[],
) {
  const replaced = before.filter((old) => {
    const now = after.find((row) => row.locale === old.locale);
    return now && now.slug !== old.slug;
  });
  if (!replaced.length) return;

  const row = await tx.setting.findUnique({ where: { key: KEY } });
  const map = toMap(row?.value);
  for (const old of replaced) map[`${kind}:${old.locale}:${old.slug}`] = id;
  await tx.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: map }, update: { value: map } });
}

/**
 * Where a slug that matched nothing lives now: an earlier address of an item,
 * or the slug it has in another language. Null when it is a genuine 404.
 */
export async function movedTo(kind: SlugKind, locale: Locale, slug: string): Promise<string | null> {
  const row = await db.setting.findUnique({ where: { key: KEY } });
  const id = toMap(row?.value)[`${kind}:${kind === "brands" ? "*" : locale}:${slug}`];

  const current = await currentSlug(kind, locale, slug, id);
  return current && current !== slug ? `/${locale}/${kind}/${current}` : null;
}

async function currentSlug(kind: SlugKind, locale: Locale, slug: string, id: number | undefined) {
  // Languages still served; leftovers of dropped ones must not match.
  const known = { in: [...locales] };
  const isActive = true;

  switch (kind) {
    case "product": {
      const productId =
        id ?? (await db.productTranslation.findFirst({ where: { slug, locale: known } }))?.productId;
      if (!productId) return null;
      return (await db.productTranslation.findFirst({ where: { productId, locale, product: { isActive } } }))?.slug;
    }
    case "catalog": {
      const categoryId =
        id ?? (await db.categoryTranslation.findFirst({ where: { slug, locale: known } }))?.categoryId;
      if (!categoryId) return null;
      return (await db.categoryTranslation.findFirst({ where: { categoryId, locale, category: { isActive } } }))?.slug;
    }
    case "info": {
      const pageId = id ?? (await db.pageTranslation.findFirst({ where: { slug, locale: known } }))?.pageId;
      if (!pageId) return null;
      return (await db.pageTranslation.findFirst({ where: { pageId, locale, page: { isActive } } }))?.slug;
    }
    case "blog": {
      const postId = id ?? (await db.postTranslation.findFirst({ where: { slug, locale: known } }))?.postId;
      if (!postId) return null;
      return (
        await db.postTranslation.findFirst({
          where: { postId, locale, post: { isActive, publishedAt: { lte: new Date() } } },
        })
      )?.slug;
    }
    case "brands":
      return id ? (await db.brand.findFirst({ where: { id, isActive } }))?.slug : null;
  }
}

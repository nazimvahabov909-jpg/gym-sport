"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { locales } from "@/i18n/routing";
import { requireAdmin } from "@/lib/admin/guard";
import { slugify } from "@/lib/slug";
import { rememberSlugs } from "@/lib/slug-redirects";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });

/** Turns an exception into a message for the form; the real cause goes to the log. */
function failure(error: unknown, message: string) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return fail("Сессия истекла — войдите снова в новой вкладке и повторите сохранение");
  }
  console.error("[admin]", error);
  return fail(message);
}

/**
 * Every save writes several tables. In one transaction a failure half-way —
 * a taken URL, a dropped connection — leaves the item exactly as it was.
 */
const TX = { maxWait: 10_000, timeout: 20_000 };

/** Normalises an admin-typed slug; falls back to the name when left blank. */
function resolveSlug(slug: string | undefined, fallback: string) {
  const candidate = slugify(slug?.trim() || fallback);
  return candidate || `item-${Date.now()}`;
}

const translationSchema = z.object({
  locale: z.enum(locales),
  name: z.string().trim().min(1).max(255),
  slug: z.string().trim().max(255).optional(),
  shortDescription: z.string().trim().max(500).optional(),
  description: z.string().trim().max(60000).optional(),
  metaTitle: z.string().trim().max(255).optional(),
  metaDescription: z.string().trim().max(500).optional(),
});

// ─── Leads ──────────────────────────────────────────────────────────────────

export async function updateLeadStatus(input: {
  leadId: number;
  status: "NEW" | "IN_PROGRESS" | "DONE" | "SPAM";
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.lead.update({ where: { id: input.leadId }, data: { status: input.status } });
    revalidatePath("/admin/leads");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось сохранить");
  }
}

export async function deleteLead(leadId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.lead.delete({ where: { id: leadId } });
    revalidatePath("/admin/leads");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить");
  }
}

// ─── Products ───────────────────────────────────────────────────────────────

const productSchema = z.object({
  id: z.number().int().positive().optional(),
  sku: z.string().trim().max(120).optional(),
  brandId: z.number().int().positive().nullable().optional(),
  price: z.number().min(0).max(1_000_000_000),
  oldPrice: z.number().min(0).max(1_000_000_000).nullable().optional(),
  priceOnRequest: z.boolean(),
  stock: z.number().int().min(0).max(1_000_000),
  stockStatus: z.enum(["IN_STOCK", "OUT_OF_STOCK", "PRE_ORDER", "ON_ORDER"]),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  isNew: z.boolean(),
  sortOrder: z.number().int(),
  categoryIds: z.array(z.number().int().positive()),
  images: z.array(z.object({ url: z.string().trim().min(1).max(512), alt: z.string().trim().max(255).optional() })),
  specs: z.array(
    z.object({
      locale: z.enum(locales),
      name: z.string().trim().min(1).max(191),
      value: z.string().trim().min(1).max(500),
    }),
  ),
  translations: z.array(translationSchema).length(locales.length),
});

export type ProductInput = z.input<typeof productSchema>;

export async function saveProduct(input: ProductInput): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return fail("Заполните название на всех языках и проверьте цены");
    const data = parsed.data;

    const product = await db.$transaction(async (tx) => {
      const product = data.id
        ? await tx.product.update({
            where: { id: data.id },
            data: {
              sku: data.sku || null,
              brandId: data.brandId ?? null,
              price: data.price,
              oldPrice: data.oldPrice ?? null,
              priceOnRequest: data.priceOnRequest,
              stock: data.stock,
              stockStatus: data.stockStatus,
              isActive: data.isActive,
              isFeatured: data.isFeatured,
              isNew: data.isNew,
              sortOrder: data.sortOrder,
            },
          })
        : await tx.product.create({
            data: {
              sku: data.sku || null,
              brandId: data.brandId ?? null,
              price: data.price,
              oldPrice: data.oldPrice ?? null,
              priceOnRequest: data.priceOnRequest,
              stock: data.stock,
              stockStatus: data.stockStatus,
              isActive: data.isActive,
              isFeatured: data.isFeatured,
              isNew: data.isNew,
              sortOrder: data.sortOrder,
            },
          });

      const before = await tx.productTranslation.findMany({
        where: { productId: product.id },
        select: { locale: true, slug: true },
      });
      const after: { locale: string; slug: string }[] = [];
      for (const translation of data.translations) {
        const slug = await uniqueProductSlug(
          tx,
          resolveSlug(translation.slug, translation.name),
          translation.locale,
          product.id,
        );
        const payload = {
          name: translation.name,
          slug,
          shortDescription: translation.shortDescription || null,
          description: translation.description || null,
          metaTitle: translation.metaTitle || null,
          metaDescription: translation.metaDescription || null,
        };
        after.push({ locale: translation.locale, slug: payload.slug });
        await tx.productTranslation.upsert({
          where: { productId_locale: { productId: product.id, locale: translation.locale } },
          create: { productId: product.id, locale: translation.locale, ...payload },
          update: payload,
        });
      }
      await rememberSlugs(tx, "product", product.id, before, after);

      await tx.productCategory.deleteMany({ where: { productId: product.id } });
      if (data.categoryIds.length) {
        await tx.productCategory.createMany({
          data: data.categoryIds.map((categoryId, i) => ({
            productId: product.id,
            categoryId,
            isPrimary: i === 0,
          })),
        });
      }

      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (data.images.length) {
        await tx.productImage.createMany({
          data: data.images.map((image, i) => ({
            productId: product.id,
            url: image.url,
            alt: image.alt || null,
            sortOrder: i,
          })),
        });
      }

      await tx.productSpec.deleteMany({ where: { productId: product.id } });
      if (data.specs.length) {
        await tx.productSpec.createMany({
          data: data.specs.map((spec, i) => ({
            productId: product.id,
            locale: spec.locale,
            name: spec.name,
            value: spec.value,
            sortOrder: i,
          })),
        });
      }

      return product;
    }, TX);

    revalidatePath("/admin/products");
    revalidatePath("/", "layout");
    return { ok: true, data: { id: product.id } };
  } catch (error) {
    return failure(error, "Не удалось сохранить товар");
  }
}

/** Slugs are unique per locale; append -2, -3 … when the admin picks a taken one. */
async function uniqueProductSlug(tx: Prisma.TransactionClient, base: string, locale: string, productId: number) {
  let candidate = base;
  for (let n = 2; n < 60; n += 1) {
    const clash = await tx.productTranslation.findUnique({
      where: { locale_slug: { locale, slug: candidate } },
      select: { productId: true },
    });
    if (!clash || clash.productId === productId) return candidate;
    candidate = `${base}-${n}`;
  }
  return `${base}-${productId}`;
}

export async function deleteProduct(productId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.product.delete({ where: { id: productId } });
    revalidatePath("/admin/products");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить — товар используется в заказах");
  }
}

export async function toggleProductActive(productId: number, isActive: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.product.update({ where: { id: productId }, data: { isActive } });
    revalidatePath("/admin/products");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось сохранить");
  }
}

// ─── Categories ─────────────────────────────────────────────────────────────

const categorySchema = z.object({
  id: z.number().int().positive().optional(),
  key: z.string().trim().min(2).max(64).regex(/^[a-z0-9-]+$/),
  parentId: z.number().int().positive().nullable(),
  image: z.string().trim().max(512).optional(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  showInMenu: z.boolean(),
  translations: z.array(translationSchema).length(locales.length),
});

export type CategoryInput = z.input<typeof categorySchema>;

export async function saveCategory(input: CategoryInput): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return fail("Проверьте ключ (латиница и дефисы) и названия на всех языках");
    }
    const data = parsed.data;

    if (data.id && data.parentId === data.id) return fail("Категория не может быть родителем самой себя");
    if (data.id && (await isDescendant(data.parentId, data.id))) {
      return fail("Нельзя вложить категорию в её же подкатегорию");
    }

    const category = await db.$transaction(async (tx) => {
      const category = data.id
        ? await tx.category.update({
            where: { id: data.id },
            data: {
              key: data.key,
              parentId: data.parentId,
              image: data.image || null,
              sortOrder: data.sortOrder,
              isActive: data.isActive,
              showInMenu: data.showInMenu,
            },
          })
        : await tx.category.create({
            data: {
              key: data.key,
              parentId: data.parentId,
              image: data.image || null,
              sortOrder: data.sortOrder,
              isActive: data.isActive,
              showInMenu: data.showInMenu,
            },
          });

      const before = await tx.categoryTranslation.findMany({
        where: { categoryId: category.id },
        select: { locale: true, slug: true },
      });
      const after: { locale: string; slug: string }[] = [];
      for (const translation of data.translations) {
        const slug = await uniqueCategorySlug(
          tx,
          resolveSlug(translation.slug, translation.name),
          translation.locale,
          category.id,
        );
        const payload = {
          name: translation.name,
          slug,
          description: translation.description || null,
          metaTitle: translation.metaTitle || null,
          metaDescription: translation.metaDescription || null,
        };
        after.push({ locale: translation.locale, slug: payload.slug });
        await tx.categoryTranslation.upsert({
          where: { categoryId_locale: { categoryId: category.id, locale: translation.locale } },
          create: { categoryId: category.id, locale: translation.locale, ...payload },
          update: payload,
        });
      }
      await rememberSlugs(tx, "catalog", category.id, before, after);

      return category;
    }, TX);

    revalidatePath("/admin/categories");
    revalidatePath("/", "layout");
    return { ok: true, data: { id: category.id } };
  } catch (error) {
    return failure(error, "Не удалось сохранить категорию — возможно, ключ уже занят");
  }
}

/** True when `categoryId` sits somewhere below `ancestorId`; such a parent would make a loop. */
async function isDescendant(categoryId: number | null, ancestorId: number) {
  const rows = await db.category.findMany({ select: { id: true, parentId: true } });
  const parentOf = new Map(rows.map((r) => [r.id, r.parentId]));
  let current = categoryId;
  for (let depth = 0; current && depth <= rows.length; depth += 1) {
    if (current === ancestorId) return true;
    current = parentOf.get(current) ?? null;
  }
  return false;
}

async function uniqueCategorySlug(tx: Prisma.TransactionClient, base: string, locale: string, categoryId: number) {
  let candidate = base;
  for (let n = 2; n < 60; n += 1) {
    const clash = await tx.categoryTranslation.findUnique({
      where: { locale_slug: { locale, slug: candidate } },
      select: { categoryId: true },
    });
    if (!clash || clash.categoryId === categoryId) return candidate;
    candidate = `${base}-${n}`;
  }
  return `${base}-${categoryId}`;
}

export async function deleteCategory(categoryId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const children = await db.category.count({ where: { parentId: categoryId } });
    if (children > 0) return fail("Сначала удалите или перенесите подкатегории");
    await db.category.delete({ where: { id: categoryId } });
    revalidatePath("/admin/categories");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить категорию");
  }
}

// ─── Brands ─────────────────────────────────────────────────────────────────

const brandSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(191),
  slug: z.string().trim().max(191).optional(),
  logo: z.string().trim().max(512).optional(),
  website: z.string().trim().max(512).optional(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  descriptions: z.array(
    z.object({
      locale: z.enum(locales),
      description: z.string().trim().max(5000).optional(),
      metaTitle: z.string().trim().max(255).optional(),
      metaDescription: z.string().trim().max(500).optional(),
    }),
  ),
});

export type BrandInput = z.input<typeof brandSchema>;

export async function saveBrand(input: BrandInput): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();
    const parsed = brandSchema.safeParse(input);
    if (!parsed.success) return fail("Проверьте название бренда");
    const data = parsed.data;

    const slug = resolveSlug(data.slug, data.name);
    const brand = await db.$transaction(async (tx) => {
      const old = data.id
        ? await tx.brand.findUnique({ where: { id: data.id }, select: { slug: true } })
        : null;
      const brand = data.id
        ? await tx.brand.update({
            where: { id: data.id },
            data: {
              name: data.name,
              slug,
              logo: data.logo || null,
              website: data.website || null,
              sortOrder: data.sortOrder,
              isActive: data.isActive,
            },
          })
        : await tx.brand.create({
            data: {
              name: data.name,
              slug,
              logo: data.logo || null,
              website: data.website || null,
              sortOrder: data.sortOrder,
              isActive: data.isActive,
            },
          });

      for (const item of data.descriptions) {
        const payload = {
          description: item.description || null,
          metaTitle: item.metaTitle || null,
          metaDescription: item.metaDescription || null,
        };
        await tx.brandTranslation.upsert({
          where: { brandId_locale: { brandId: brand.id, locale: item.locale } },
          create: { brandId: brand.id, locale: item.locale, ...payload },
          update: payload,
        });
      }
      if (old) {
        await rememberSlugs(tx, "brands", brand.id, [{ locale: "*", slug: old.slug }], [{ locale: "*", slug }]);
      }

      return brand;
    }, TX);

    revalidatePath("/admin/brands");
    revalidatePath("/", "layout");
    return { ok: true, data: { id: brand.id } };
  } catch (error) {
    return failure(error, "Не удалось сохранить бренд — возможно, URL уже занят");
  }
}

export async function deleteBrand(brandId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.brand.delete({ where: { id: brandId } });
    revalidatePath("/admin/brands");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить бренд");
  }
}

// ─── Pages, posts, slides ───────────────────────────────────────────────────

const pageSchema = z.object({
  id: z.number().int().positive().optional(),
  key: z.string().trim().min(2).max(64).regex(/^[a-z0-9-]+$/),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
  translations: z.array(
    z.object({
      locale: z.enum(locales),
      title: z.string().trim().min(1).max(255),
      slug: z.string().trim().max(255).optional(),
      content: z.string().max(200000).optional(),
      metaTitle: z.string().trim().max(255).optional(),
      metaDescription: z.string().trim().max(500).optional(),
    }),
  ).length(locales.length),
});

export type PageInput = z.input<typeof pageSchema>;

export async function savePage(input: PageInput): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();
    const parsed = pageSchema.safeParse(input);
    if (!parsed.success) return fail("Заполните заголовок на всех языках");
    const data = parsed.data;

    const page = await db.$transaction(async (tx) => {
      const page = data.id
        ? await tx.page.update({
            where: { id: data.id },
            data: { key: data.key, isActive: data.isActive, sortOrder: data.sortOrder },
          })
        : await tx.page.create({
            data: { key: data.key, isActive: data.isActive, sortOrder: data.sortOrder },
          });

      const before = await tx.pageTranslation.findMany({
        where: { pageId: page.id },
        select: { locale: true, slug: true },
      });
      const after: { locale: string; slug: string }[] = [];
      for (const translation of data.translations) {
        const payload = {
          title: translation.title,
          slug: resolveSlug(translation.slug, translation.title),
          content: translation.content || null,
          metaTitle: translation.metaTitle || null,
          metaDescription: translation.metaDescription || null,
        };
        after.push({ locale: translation.locale, slug: payload.slug });
        await tx.pageTranslation.upsert({
          where: { pageId_locale: { pageId: page.id, locale: translation.locale } },
          create: { pageId: page.id, locale: translation.locale, ...payload },
          update: payload,
        });
      }
      await rememberSlugs(tx, "info", page.id, before, after);

      return page;
    }, TX);

    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
    return { ok: true, data: { id: page.id } };
  } catch (error) {
    return failure(error, "Не удалось сохранить страницу — возможно, ключ или URL заняты");
  }
}

export async function deletePage(pageId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.page.delete({ where: { id: pageId } });
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить страницу");
  }
}

const postSchema = z.object({
  id: z.number().int().positive().optional(),
  image: z.string().trim().max(512).optional(),
  isActive: z.boolean(),
  publishedAt: z.string().min(1),
  translations: z.array(
    z.object({
      locale: z.enum(locales),
      title: z.string().trim().min(1).max(255),
      slug: z.string().trim().max(255).optional(),
      excerpt: z.string().trim().max(500).optional(),
      content: z.string().max(200000).optional(),
      metaTitle: z.string().trim().max(255).optional(),
      metaDescription: z.string().trim().max(500).optional(),
    }),
  ).length(locales.length),
});

export type PostInput = z.input<typeof postSchema>;

export async function savePost(input: PostInput): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();
    const parsed = postSchema.safeParse(input);
    if (!parsed.success) return fail("Заполните заголовок на всех языках");
    const data = parsed.data;

    const publishedAt = new Date(data.publishedAt);
    if (Number.isNaN(publishedAt.getTime())) return fail("Неверная дата публикации");

    const post = await db.$transaction(async (tx) => {
      const post = data.id
        ? await tx.post.update({
            where: { id: data.id },
            data: { image: data.image || null, isActive: data.isActive, publishedAt },
          })
        : await tx.post.create({
            data: { image: data.image || null, isActive: data.isActive, publishedAt },
          });

      const before = await tx.postTranslation.findMany({
        where: { postId: post.id },
        select: { locale: true, slug: true },
      });
      const after: { locale: string; slug: string }[] = [];
      for (const translation of data.translations) {
        const payload = {
          title: translation.title,
          slug: resolveSlug(translation.slug, translation.title),
          excerpt: translation.excerpt || null,
          content: translation.content || null,
          metaTitle: translation.metaTitle || null,
          metaDescription: translation.metaDescription || null,
        };
        after.push({ locale: translation.locale, slug: payload.slug });
        await tx.postTranslation.upsert({
          where: { postId_locale: { postId: post.id, locale: translation.locale } },
          create: { postId: post.id, locale: translation.locale, ...payload },
          update: payload,
        });
      }
      await rememberSlugs(tx, "blog", post.id, before, after);

      return post;
    }, TX);

    revalidatePath("/admin/posts");
    revalidatePath("/", "layout");
    return { ok: true, data: { id: post.id } };
  } catch (error) {
    return failure(error, "Не удалось сохранить статью — возможно, URL занят");
  }
}

export async function deletePost(postId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.post.delete({ where: { id: postId } });
    revalidatePath("/admin/posts");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить статью");
  }
}

const slideSchema = z.object({
  id: z.number().int().positive().optional(),
  image: z.string().trim().min(1).max(512),
  mobileImage: z.string().trim().max(512).optional(),
  link: z.string().trim().max(512).optional(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  translations: z.array(
    z.object({
      locale: z.enum(locales),
      title: z.string().trim().max(255).optional(),
      subtitle: z.string().trim().max(255).optional(),
      buttonText: z.string().trim().max(120).optional(),
    }),
  ).length(locales.length),
});

export type SlideInput = z.input<typeof slideSchema>;

export async function saveSlide(input: SlideInput): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();
    const parsed = slideSchema.safeParse(input);
    if (!parsed.success) return fail("Загрузите изображение слайда");
    const data = parsed.data;

    const slide = await db.$transaction(async (tx) => {
      const slide = data.id
        ? await tx.slide.update({
            where: { id: data.id },
            data: {
              image: data.image,
              mobileImage: data.mobileImage || null,
              link: data.link || null,
              sortOrder: data.sortOrder,
              isActive: data.isActive,
            },
          })
        : await tx.slide.create({
            data: {
              image: data.image,
              mobileImage: data.mobileImage || null,
              link: data.link || null,
              sortOrder: data.sortOrder,
              isActive: data.isActive,
            },
          });

      for (const translation of data.translations) {
        const payload = {
          title: translation.title || null,
          subtitle: translation.subtitle || null,
          buttonText: translation.buttonText || null,
        };
        await tx.slideTranslation.upsert({
          where: { slideId_locale: { slideId: slide.id, locale: translation.locale } },
          create: { slideId: slide.id, locale: translation.locale, ...payload },
          update: payload,
        });
      }

      return slide;
    }, TX);

    revalidatePath("/admin/slides");
    revalidatePath("/", "layout");
    return { ok: true, data: { id: slide.id } };
  } catch (error) {
    return failure(error, "Не удалось сохранить слайд");
  }
}

export async function deleteSlide(slideId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.slide.delete({ where: { id: slideId } });
    revalidatePath("/admin/slides");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось удалить слайд");
  }
}

// ─── Settings ───────────────────────────────────────────────────────────────

/** Empty strings from the form mean "not set". */
const optional = z
  .string()
  .trim()
  .max(512)
  .optional()
  .transform((v) => v || null);

/**
 * The "site" row holds both the Settings and the Home page forms. Each form
 * writes only its own keys and keeps the rest of the row.
 */
async function mergeSiteSettings(patch: Record<string, unknown>) {
  const row = await db.setting.findUnique({ where: { key: "site" } });
  const current = row && typeof row.value === "object" && row.value !== null ? row.value : {};
  const value = { ...(current as Record<string, unknown>), ...patch } as Prisma.InputJsonObject;
  await db.setting.upsert({
    where: { key: "site" },
    create: { key: "site", value },
    update: { value },
  });
  revalidatePath("/", "layout");
}

/** "@name", "name" or "t.me/name" typed into a social field becomes a full link. */
const profile = (base: string) =>
  optional.transform((v) => {
    if (!v || /^https?:\/\//i.test(v)) return v;
    if (v.includes("/")) return `https://${v.replace(/^\/+/, "")}`;
    return `${base}${v.replace(/^@/, "")}`;
  });

const webLink = optional.refine((v) => !v || /^https?:\/\//i.test(v), "Ссылка должна начинаться с https://");

/** People paste the whole <meta …> tag; only its content is stored. */
const verification = optional.transform((v) => (v ? (/content=["']([^"']+)["']/i.exec(v)?.[1] ?? v) : null));

const coordinate = (limit: number) =>
  optional
    .transform((v) => (v ? Number(v.replace(",", ".")) : null))
    .refine((v) => v === null || (Number.isFinite(v) && Math.abs(v) <= limit), "Неверные координаты");

const settingsSchema = z.object({
  phone: z.string().trim().min(3).max(40),
  phoneSecondary: optional,
  email: z.string().trim().email().max(191),
  address: z.string().trim().max(300),
  addressUz: optional,
  addressEn: optional,
  workingHours: z.string().trim().max(120),
  workingHoursUz: optional,
  workingHoursEn: optional,
  city: z.string().trim().min(1, "Укажите город").max(120),
  latitude: coordinate(90),
  longitude: coordinate(180),
  mapUrl: webLink,
  googleVerification: verification,
  yandexVerification: verification,
  bingVerification: verification,
  currency: z.string().trim().length(3).toUpperCase(),
  telegram: profile("https://t.me/"),
  instagram: profile("https://instagram.com/"),
  facebook: profile("https://facebook.com/"),
  youtube: profile("https://youtube.com/@"),
  tiktok: profile("https://tiktok.com/@"),
  whatsapp: optional,
});

export type SettingsInput = z.input<typeof settingsSchema>;

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) {
      const custom = parsed.error.issues.find((i) => /[а-я]/i.test(i.message));
      return fail(custom?.message ?? "Проверьте телефон, e-mail и код валюты (3 буквы)");
    }
    await mergeSiteSettings(parsed.data);
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось сохранить настройки");
  }
}

const homeSchema = z.object({
  heroVideo: optional,
  heroVideoMobile: optional,
  heroPoster: optional,
  heroPosterMobile: optional,
  statsModels: z.string().trim().max(20).optional().transform((v) => v || null),
  statsBrands: z.string().trim().max(20).optional().transform((v) => v || null),
  statsYears: z.string().trim().max(20).optional().transform((v) => v || null),
  statsImage: optional,
  turnkeyImage: optional,
  ogImage: optional,
});

export type HomeSettingsInput = z.input<typeof homeSchema>;

export async function saveHomeSettings(input: HomeSettingsInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = homeSchema.safeParse(input);
    if (!parsed.success) return fail("Проверьте поля: ссылки до 512 символов, цифры до 20");
    await mergeSiteSettings(parsed.data);
    revalidatePath("/admin/home");
    return { ok: true };
  } catch (error) {
    return failure(error, "Не удалось сохранить главную страницу");
  }
}

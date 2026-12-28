import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BadgeCheck, PackageCheck, PackageX, Truck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { db } from "@/lib/db";
import { staticParamsSafe } from "@/lib/safe-query";
import { movedTo } from "@/lib/slug-redirects";
import {
  getCategoryPath,
  getProductBySlug,
  getProductSlugsByLocale,
  getRelatedProducts,
} from "@/lib/queries/catalog";
import {
  absolute,
  alternatesFor,
  clip,
  customTitle,
  jsonLdScript,
  openGraph,
  pageTitle,
  productJsonLd,
} from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/Section";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { ProductGrid } from "@/components/catalog/ProductCard";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export async function generateStaticParams() {
  return staticParamsSafe(async () => {
    // Pre-render the most visited slice; the rest renders on demand.
    const rows = await db.productTranslation.findMany({
      where: { locale: { in: [...locales] }, product: { isActive: true } },
      select: { locale: true, slug: true },
      take: 400,
    });
    return rows;
  });
}

/**
 * The catalogue came without descriptions; until one is written in admin, a
 * sentence built from the product's own data stands in for it.
 */
async function describe(
  locale: Locale,
  translation: NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>,
) {
  const primary = translation.product.categories[0]?.categoryId;
  const [t, path] = await Promise.all([
    getTranslations({ locale }),
    primary ? getCategoryPath(locale, primary) : Promise.resolve([]),
  ]);
  const category = path.at(-1)?.name ?? t("catalog.title");
  // Several models share one name ("FERRO FLAT BENCH"); the SKU tells them apart.
  const { sku } = translation.product;
  const name =
    sku && !translation.name.toLowerCase().includes(sku.toLowerCase())
      ? `${translation.name} (${sku})`
      : translation.name;
  return {
    path,
    category,
    title: t("seo.productTitle", { name, category }),
    text: t("seo.productDescription", { name, category }),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const translation = await getProductBySlug(locale, slug);
  if (!translation) return {};

  const [slugs, generated] = await Promise.all([
    getProductSlugsByLocale(translation.productId),
    describe(locale, translation),
  ]);
  const custom = customTitle(translation.metaTitle, translation.name);
  const description = clip(
    translation.metaDescription || translation.shortDescription || translation.description || generated.text,
  );
  const images = translation.product.images.map((i) => i.url);

  return {
    title: pageTitle(custom, generated.title),
    description,
    alternates: alternatesFor(locale, (l) => (slugs[l] ? `/product/${slugs[l]}` : null)),
    openGraph: openGraph({
      title: custom ?? generated.title,
      description,
      locale,
      path: `/product/${slug}`,
      images: images.length ? images.slice(0, 3) : undefined,
    }),
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const translation = await getProductBySlug(locale, slug);
  if (!translation) {
    const moved = await movedTo("product", locale, slug);
    if (moved) permanentRedirect(moved);
    notFound();
  }

  const product = translation.product;
  const categoryIds = product.categories.map((c) => c.categoryId);

  const [t, { path, category, text }, related] = await Promise.all([
    getTranslations(),
    describe(locale, translation),
    getRelatedProducts(locale, product, categoryIds, 8),
  ]);

  const inStock = product.stockStatus === "IN_STOCK";
  const url = absolute(`/${locale}/product/${slug}`);

  const stockLabel = {
    IN_STOCK: t("product.inStock"),
    OUT_OF_STOCK: t("product.outOfStock"),
    PRE_ORDER: t("product.preOrder"),
    ON_ORDER: t("product.onOrder"),
  }[product.stockStatus];

  return (
    <div className="container-page pb-16">
      <Breadcrumbs
        items={[
          { name: t("catalog.title"), href: "/catalog" },
          ...path.map((step) => ({ name: step.name, href: `/catalog/${step.slug}` })),
          { name: translation.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery
          images={product.images.map((i) => ({ url: i.url, alt: i.alt }))}
          name={translation.name}
          label={t("product.gallery")}
        />

        <div>
          {/* A brand hidden in admin has no page to link to. */}
          {product.brand?.isActive ? (
            <Link
              href={`/brands/${product.brand.slug}`}
              className="text-xs font-bold uppercase tracking-[0.06em] text-signal-600"
            >
              {product.brand.name}
            </Link>
          ) : null}

          <h1 className="mt-2 text-2xl font-extrabold leading-tight md:text-4xl">
            {translation.name}
          </h1>

          <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-base">
            {product.sku ? (
              <div className="flex gap-2">
                <dt className="text-ink-500">{t("product.sku")}:</dt>
                <dd className="font-semibold text-ink-900">{product.sku}</dd>
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <dt className="sr-only">{t("product.availability")}</dt>
              <dd
                className={`flex items-center gap-1.5 font-semibold ${
                  inStock ? "text-emerald-700" : "text-ink-700"
                }`}
              >
                {product.stockStatus !== "OUT_OF_STOCK" ? (
                  <PackageCheck className="size-4" aria-hidden />
                ) : (
                  <PackageX className="size-4" aria-hidden />
                )}
                {stockLabel}
              </dd>
            </div>
          </dl>

          {translation.shortDescription ? (
            <p className="mt-5 text-base leading-relaxed text-ink-600">
              {translation.shortDescription}
            </p>
          ) : null}

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { Icon: Truck, text: t("home.benefits.delivery.title") },
              { Icon: BadgeCheck, text: t("home.benefits.warranty.title") },
            ].map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-base text-ink-700">
                <Icon className="size-4 shrink-0 text-brand-600" aria-hidden />
                {text}
              </li>
            ))}
          </ul>

          <section className="mt-8 border-t border-ink-100 pt-8">
            <h2 className="text-xl font-extrabold">{t("product.description")}</h2>
            {translation.description ? (
              <div
                className="prose-cms mt-3"
                dangerouslySetInnerHTML={{ __html: translation.description }}
              />
            ) : (
              <p className="mt-3 text-base leading-relaxed text-ink-800">{text}</p>
            )}
          </section>

          {product.specs.length ? (
            <section className="mt-8">
              <h2 className="text-xl font-extrabold">{t("product.specs")}</h2>
              <dl className="mt-4 divide-y divide-ink-100 border-y border-ink-100">
                {product.specs.map((spec) => (
                  <div key={spec.id} className="flex justify-between gap-4 py-3 text-base">
                    <dt className="text-ink-600">{spec.name}</dt>
                    <dd className="text-right font-semibold text-ink-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
      </div>

      {related.length ? (
        <section className="mt-14 lg:mt-20">
          <SectionHeading title={t("product.related")} />
          <ProductGrid products={related} />
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            productJsonLd({
              name: translation.name,
              description: clip(
                translation.description || translation.shortDescription || translation.metaDescription || text,
                5000,
              ),
              sku: product.sku,
              brand: product.brand?.name ?? null,
              category: path.length ? category : null,
              images: product.images.map((i) => i.url),
              url,
              specs: product.specs.map((spec) => ({ name: spec.name, value: spec.value })),
            }),
          ),
        }}
      />
    </div>
  );
}

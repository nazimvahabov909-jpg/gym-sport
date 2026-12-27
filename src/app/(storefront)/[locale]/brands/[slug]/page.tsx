import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { db } from "@/lib/db";
import { staticParamsSafe } from "@/lib/safe-query";
import { getBrandBySlug } from "@/lib/queries/catalog";
import { alternatesFor, clip, customTitle, listing, openGraph, pageTitle } from "@/lib/seo";
import { movedTo } from "@/lib/slug-redirects";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CatalogView, type CatalogSearchParams } from "@/components/catalog/CatalogView";

type Props = {
  params: Promise<{ locale: Locale; slug: string }>;
  searchParams: Promise<CatalogSearchParams>;
};

export async function generateStaticParams() {
  return staticParamsSafe(async () => {
    const brands = await db.brand.findMany({ where: { isActive: true }, select: { slug: true } });
    return brands;
  });
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ locale, slug }, sp] = await Promise.all([params, searchParams]);
  const brand = await getBrandBySlug(locale, slug);
  if (!brand) return {};
  const t = await getTranslations({ locale });
  const text = brand.translations[0];
  const { page, query, robots } = listing(sp);
  const suffix = page > 1 ? ` — ${t("common.page")} ${page}` : "";
  const custom = customTitle(text?.metaTitle, brand.name);
  const title = `${custom ?? t("seo.brandTitle", { name: brand.name })}${suffix}`;
  const description = clip(
    text?.metaDescription || text?.description || t("seo.brandDescription", { name: brand.name }),
  );
  // A brand with neither products nor a text is an empty page to a search engine.
  const empty = brand._count.products === 0 && !text?.description;

  return {
    title: pageTitle(custom && title, title),
    description,
    robots: empty ? { index: false, follow: true } : robots,
    alternates: alternatesFor(locale, () => `/brands/${slug}${query}`),
    openGraph: openGraph({
      title,
      description,
      locale,
      path: `/brands/${slug}${query}`,
    }),
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const [{ locale, slug }, sp] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);

  const brand = await getBrandBySlug(locale, slug);
  if (!brand) {
    const moved = await movedTo("brands", locale, slug);
    if (moved) permanentRedirect(moved);
    notFound();
  }

  const t = await getTranslations();
  const description =
    brand.translations[0]?.description || t("seo.brandDescription", { name: brand.name });

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ name: t("brands.title"), href: "/brands" }, { name: brand.name }]} />

      <header className="mb-8 flex flex-wrap items-center gap-5">
        {brand.logo ? (
          <div className="flex h-16 items-center rounded-card border border-ink-100 px-5">
            <Image
              src={brand.logo}
              alt={brand.name}
              width={150}
              height={150}
              className="max-h-12 w-auto object-contain"
            />
          </div>
        ) : null}
        <div>
          <h1 className="text-2xl h-display md:text-4xl">{brand.name}</h1>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-ink-800 md:text-lg">{description}</p>
        </div>
      </header>

      <CatalogView
        locale={locale}
        searchParams={{ ...sp, brand: slug }}
        basePath={`/brands/${slug}`}
      />
    </div>
  );
}

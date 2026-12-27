import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { alternatesFor, listing, openGraph, samePath } from "@/lib/seo";
import { getCategoryTree } from "@/lib/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CategoryGrid } from "@/components/catalog/CategoryCards";
import { CatalogView, type CatalogSearchParams } from "@/components/catalog/CatalogView";

type Props = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<CatalogSearchParams>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const t = await getTranslations({ locale });
  const { page, query, robots } = listing(sp);
  const title = `${t("seo.catalogTitle")}${page > 1 ? ` — ${t("common.page")} ${page}` : ""}`;
  const description = t("seo.catalogDescription");
  return {
    title,
    description,
    robots,
    alternates: alternatesFor(locale, samePath(`/catalog${query}`)),
    openGraph: openGraph({ title, description, locale, path: `/catalog${query}` }),
  };
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const [t, categories] = await Promise.all([getTranslations(), getCategoryTree(locale)]);

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ name: t("catalog.title") }]} />
      <h1 className="mb-6 text-2xl h-display md:text-4xl">{t("catalog.title")}</h1>
      <CatalogView
        locale={locale}
        searchParams={sp}
        sections={categories.length ? <CategoryGrid categories={categories} /> : null}
        basePath="/catalog"
      />
    </div>
  );
}

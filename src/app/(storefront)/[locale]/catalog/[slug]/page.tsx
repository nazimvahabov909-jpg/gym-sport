import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/i18n/routing";
import { db } from "@/lib/db";
import { staticParamsSafe } from "@/lib/safe-query";
import {
  getCategoryBranchIds,
  getCategoryBySlug,
  getCategoryPath,
  getCategorySlugsByLocale,
  getCategoryTree,
} from "@/lib/queries/catalog";
import { alternatesFor, clip, customTitle, listing, openGraph, pageTitle } from "@/lib/seo";
import { movedTo } from "@/lib/slug-redirects";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SubcategoryList } from "@/components/catalog/CategoryCards";
import { CatalogView, type CatalogSearchParams } from "@/components/catalog/CatalogView";

type Props = {
  params: Promise<{ locale: Locale; slug: string }>;
  searchParams: Promise<CatalogSearchParams>;
};

export async function generateStaticParams() {
  return staticParamsSafe(async () => {
    const rows = await db.categoryTranslation.findMany({
      where: { category: { isActive: true } },
      select: { locale: true, slug: true },
    });
    return rows.filter((r) => (locales as readonly string[]).includes(r.locale));
  });
}

/** This category's node in the tree: its subcategories and the size of its branch. */
async function findNode(locale: Locale, id: number) {
  const stack = [...(await getCategoryTree(locale))];
  while (stack.length) {
    const node = stack.pop()!;
    if (node.id === id) return node;
    stack.push(...node.children);
  }
  return null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ locale, slug }, sp] = await Promise.all([params, searchParams]);
  const translation = await getCategoryBySlug(locale, slug);
  if (!translation) return {};

  const [slugs, node, t] = await Promise.all([
    getCategorySlugsByLocale(translation.categoryId),
    findNode(locale, translation.categoryId),
    getTranslations({ locale }),
  ]);
  const { page, query, robots } = listing(sp);
  const suffix = page > 1 ? ` — ${t("common.page")} ${page}` : "";
  const custom = customTitle(translation.metaTitle, translation.name);
  const title = `${custom ?? t("seo.categoryTitle", { name: translation.name })}${suffix}`;
  const description = clip(
    translation.metaDescription ||
      translation.description ||
      t("seo.categoryDescription", { name: translation.name, count: node?.productCount ?? 0 }),
  );

  return {
    title: pageTitle(custom && title, title),
    description,
    robots,
    alternates: alternatesFor(locale, (l) => (slugs[l] ? `/catalog/${slugs[l]}${query}` : null)),
    openGraph: openGraph({
      title,
      description,
      locale,
      path: `/catalog/${slug}${query}`,
      images: translation.category.image ? [translation.category.image] : undefined,
    }),
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ locale, slug }, sp] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);

  const translation = await getCategoryBySlug(locale, slug);
  if (!translation) {
    const moved = await movedTo("catalog", locale, slug);
    if (moved) permanentRedirect(moved);
    notFound();
  }

  const [t, path, branchIds, node] = await Promise.all([
    getTranslations(),
    getCategoryPath(locale, translation.categoryId),
    getCategoryBranchIds(translation.categoryId),
    findNode(locale, translation.categoryId),
  ]);

  const crumbs = [
    { name: t("catalog.title"), href: "/catalog" },
    ...path.map((step) => ({ name: step.name, href: `/catalog/${step.slug}` })),
  ];

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={crumbs} />

      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-2xl h-display md:text-4xl">{translation.name}</h1>
          {node ? (
            <span
              aria-hidden
              className="rounded border border-ink-200 px-2 py-0.5 text-sm font-medium text-ink-500"
            >
              {node.productCount}
            </span>
          ) : null}
        </div>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-800 md:text-lg">
          {translation.description ||
            t("seo.categoryDescription", { name: translation.name, count: node?.productCount ?? 0 })}
        </p>
      </header>

      <CatalogView
        locale={locale}
        searchParams={sp}
        categoryIds={branchIds}
        sections={node?.children.length ? <SubcategoryList categories={node.children} /> : null}
        basePath={`/catalog/${slug}`}
      />
    </div>
  );
}

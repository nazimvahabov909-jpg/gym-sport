import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getBrands } from "@/lib/queries/catalog";
import { alternatesFor, openGraph, samePath } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const title = t("seo.brandsTitle");
  return {
    title,
    description: t("brands.subtitle"),
    alternates: alternatesFor(locale, samePath("/brands")),
    openGraph: openGraph({ title, description: t("brands.subtitle"), locale, path: "/brands" }),
  };
}

export default async function BrandsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, brands] = await Promise.all([getTranslations(), getBrands()]);

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ name: t("brands.title") }]} />
      <h1 className="text-2xl h-display md:text-4xl">{t("brands.title")}</h1>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-800 md:text-lg">{t("brands.subtitle")}</p>

      {/* auto-rows-fr: every card is as tall as the tallest one, across all rows. */}
      <ul className="mt-8 grid auto-rows-fr grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {brands.map((brand) => (
          <li key={brand.id} className="card-3d">
            <Link
              href={`/brands/${brand.slug}`}
              className="card-3d-body flex h-full flex-col items-center overflow-hidden rounded-card bg-white px-4 pb-5 pt-6 text-center md:px-6 md:pb-6 md:pt-8"
            >
              {/* One logo box for all, so wide and compact marks line up. */}
              <span className="relative flex h-16 w-full items-center justify-center md:h-20">
                {brand.logo ? (
                  <Image
                    src={brand.logo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 45vw"
                    className="card-3d-image object-contain"
                  />
                ) : (
                  <span className="font-display text-xl font-bold">{brand.name}</span>
                )}
              </span>
              <span className="mt-auto block pt-5 text-base font-semibold leading-snug text-ink-900 md:text-lg">
                {brand.name}
              </span>
              <span className="mt-1 block text-sm text-ink-500">
                {t("catalog.productCount", { count: brand._count.products })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

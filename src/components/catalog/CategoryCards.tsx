import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { categoryImage } from "@/lib/category-image";
import type { CategoryNode } from "@/lib/queries/catalog";

const CARD =
  "group flex h-full overflow-hidden rounded-card border border-ink-200 bg-white transition hover:border-brand-600 hover:shadow-card";

// Literal class names so Tailwind sees them; picked by how many cards there are.
const COLUMNS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  6: "lg:grid-cols-3",
};

/**
 * Top-level sections, two to a row on phones: the machine over a pale indigo
 * wedge, then the name and how many products are inside. With `allProducts`
 * an odd number of sections is evened out by an "All products" card.
 */
export async function CategoryGrid({
  categories,
  allProducts,
}: {
  categories: CategoryNode[];
  /** Total for the "All products" card; leave out on the catalogue page itself. */
  allProducts?: number;
}) {
  const t = await getTranslations();
  const withAll = allProducts !== undefined && categories.length % 2 === 1;
  const cards = categories.length + (withAll ? 1 : 0);

  return (
    <ul className={`grid grid-cols-2 gap-3 md:gap-5 ${COLUMNS[cards] ?? "md:grid-cols-3 lg:grid-cols-4"}`}>
      {categories.map((category, i) => {
        const image = categoryImage(category);
        // Without the extra card an odd last one would leave a hole on phones.
        const wide = !withAll && categories.length % 2 === 1 && i === categories.length - 1;
        return (
          <li key={category.id} className={wide ? "col-span-2 lg:col-span-1" : ""}>
            <Link href={`/catalog/${category.slug}`} className={`${CARD} flex-col`}>
              <span
                className={`relative block overflow-hidden ${wide ? "aspect-[5/2] lg:aspect-[4/3]" : "aspect-[4/3]"}`}
              >
                <span aria-hidden className="category-wedge" />
                {image ? (
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-contain p-2 mix-blend-multiply transition duration-500 group-hover:scale-105 md:p-4"
                  />
                ) : null}
              </span>
              <CardText
                name={category.name}
                count={t("catalog.productCount", { count: category.productCount })}
              />
            </Link>
          </li>
        );
      })}
      {withAll ? (
        <li>
          <Link href="/catalog" className={`${CARD} flex-col`}>
            <span className="relative grid aspect-[4/3] place-items-center overflow-hidden">
              <span aria-hidden className="category-wedge" />
              <LayoutGrid
                className="relative size-12 text-brand-600 transition duration-500 group-hover:scale-105 md:size-16"
                strokeWidth={1.25}
                aria-hidden
              />
            </span>
            <CardText
              name={t("catalog.allProducts")}
              count={t("catalog.productCount", { count: allProducts ?? 0 })}
            />
          </Link>
        </li>
      ) : null}
    </ul>
  );
}

function CardText({ name, count }: { name: string; count: string }) {
  return (
    <span className="flex flex-1 flex-col p-3 md:p-5">
      <span className="hyphens-auto text-[15px] font-bold leading-snug text-ink-900 [overflow-wrap:anywhere] md:text-lg">
        {name}
      </span>
      <span className="mt-auto pt-1.5 text-xs text-ink-500 md:text-sm">{count}</span>
    </span>
  );
}

/** Subcategories as full-width rows on phones: picture, name, count, arrow. */
export async function SubcategoryList({ categories }: { categories: CategoryNode[] }) {
  const t = await getTranslations();

  return (
    <nav aria-label={t("catalog.subcategories")}>
      <ul className="grid gap-2.5 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {categories.map((category) => {
          const image = categoryImage(category);
          return (
            <li key={category.id}>
              <Link href={`/catalog/${category.slug}`} className={`${CARD} items-center gap-4 p-3 md:p-4`}>
                <span className="relative size-16 shrink-0 md:size-20">
                  {image ? (
                    <Image src={image} alt="" fill sizes="80px" className="object-contain" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug text-ink-900 md:text-lg">
                    {category.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-500 md:text-sm">
                    {t("catalog.productCount", { count: category.productCount })}
                  </span>
                </span>
                <ArrowRight
                  className="mr-1 size-5 shrink-0 text-signal-600 transition group-hover:translate-x-1"
                  strokeWidth={1.75}
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

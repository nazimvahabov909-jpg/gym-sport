import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatMoney } from "@/lib/format";
import type { ProductCardData } from "@/lib/queries/catalog";

/**
 * Product card: white, framed and raised off the page, lifting towards the
 * visitor on hover (.card-3d). The machine on a clean field, centred name and brand, and a framed "View product" button. There is
 * no cart — the site takes enquiries — so the card only ever leads to the
 * product page.
 */
export async function ProductCard({
  product,
  locale,
  currency,
  priority = false,
}: {
  product: ProductCardData;
  locale: Locale;
  currency: string;
  priority?: boolean;
}) {
  const t = await getTranslations();

  return (
    <article className="card-3d group h-full">
      <div className="card-3d-body flex h-full flex-col overflow-hidden rounded-card bg-white">
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-square overflow-hidden bg-white"
          tabIndex={-1}
          aria-hidden
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="card-3d-image object-contain p-4 md:p-6"
            />
          ) : (
            <div className="grid size-full place-items-center text-xs text-ink-300">—</div>
          )}

          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.isNew ? (
              <span className="bg-brand-600 px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">
                new
              </span>
            ) : null}
            {!product.inStock ? (
              <span className="bg-navy-800 px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">
                {t("product.outOfStock")}
              </span>
            ) : null}
          </div>
        </Link>

        <div className="flex flex-1 flex-col items-center px-3 pb-4 pt-2 text-center md:px-5 md:pb-6">
          <h3 className="clamp-2 text-sm font-medium leading-snug text-ink-900 md:text-[15px]">
            <Link href={`/product/${product.slug}`} className="transition hover:text-brand-600">
              {product.name}
            </Link>
          </h3>

          {product.brand ? (
            <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
              {product.brand}
            </p>
          ) : null}

          <div className="mt-auto w-full pt-3">
            {product.priceOnRequest ? null : (
              <p className="mb-3 flex flex-wrap items-baseline justify-center gap-2">
                <span className="text-sm font-bold text-ink-900 md:text-base">
                  {formatMoney(product.price, locale, currency)}
                </span>
                {product.oldPrice && product.oldPrice > product.price ? (
                  <span className="text-xs text-ink-400 line-through">
                    {formatMoney(product.oldPrice, locale, currency)}
                  </span>
                ) : null}
              </p>
            )}

            <Link
              href={`/product/${product.slug}`}
              className="flex h-10 w-full items-center justify-center border border-ink-900 px-2 font-display text-[11px] font-medium uppercase tracking-[0.08em] text-ink-900 transition hover:border-brand-600 hover:bg-brand-600 hover:text-white md:h-11 md:text-[13px]"
            >
              {t("product.view")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export async function ProductGrid({
  products,
  locale,
  currency,
  priorityCount = 0,
  variant = "grid",
}: {
  products: ProductCardData[];
  locale: Locale;
  currency: string;
  priorityCount?: number;
  /** "rail" turns into a swipeable row on phones and a 4-up grid from md. */
  variant?: "grid" | "rail";
}) {
  const layout =
    variant === "rail"
      ? "rail"
      : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:gap-6";

  return (
    <div className={layout}>
      {products.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          locale={locale}
          currency={currency}
          priority={i < priorityCount}
        />
      ))}
    </div>
  );
}

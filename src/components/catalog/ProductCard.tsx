import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ProductCardData } from "@/lib/queries/catalog";

/**
 * Product card: framed and raised, lifting towards the visitor on hover
 * (.card-3d). The machine stands on a pale indigo slope, the brand sits on a
 * slanted tag cut like the logo, and a solid button leads to the product page;
 * the site is for viewing only, so there is no price or cart.
 */
export async function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardData;
  priority?: boolean;
}) {
  const t = await getTranslations();

  return (
    <article className="card-3d group h-full">
      <div className="card-3d-body flex h-full flex-col overflow-hidden rounded-card bg-white">
        <Link
          href={`/product/${product.slug}`}
          className="product-stage relative isolate block aspect-square overflow-hidden"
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
              className="card-3d-image object-contain p-4 mix-blend-multiply md:p-6"
            />
          ) : (
            <div className="grid size-full place-items-center text-xs text-ink-300">—</div>
          )}

          <div className="absolute left-0 top-3 flex flex-col items-start gap-1.5">
            {product.isNew ? (
              <span className="slant bg-signal-600 px-3.5 py-1 font-display text-[12px] font-bold uppercase text-white">
                new
              </span>
            ) : null}
            {product.outOfStock ? (
              <span className="slant bg-ink-800 px-3.5 py-1 font-display text-[12px] font-bold uppercase text-white">
                {t("product.outOfStock")}
              </span>
            ) : null}
          </div>
        </Link>

        <div className="flex flex-1 flex-col items-start p-3 md:p-5">
          {product.brand ? (
            <p className="slant mb-2 max-w-full truncate bg-brand-600 px-3.5 py-1 font-display text-[12px] font-bold uppercase text-white">
              {product.brand}
            </p>
          ) : null}

          <h3 className="clamp-3 text-base font-bold leading-snug text-ink-900 [overflow-wrap:anywhere] md:text-lg">
            <Link href={`/product/${product.slug}`} className="transition hover:text-signal-600">
              {product.name}
            </Link>
          </h3>

          <div className="mt-auto w-full pt-4">
            <Link
              href={`/product/${product.slug}`}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-2 font-display text-sm font-bold text-white transition hover:bg-signal-600 group-hover:bg-signal-600"
            >
              {t("product.view")}
              <ArrowRight
                className="size-4 shrink-0 transition group-hover:translate-x-1"
                strokeWidth={2.5}
                aria-hidden
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export async function ProductGrid({
  products,
  priorityCount = 0,
  variant = "grid",
}: {
  products: ProductCardData[];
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
          priority={i < priorityCount}
        />
      ))}
    </div>
  );
}

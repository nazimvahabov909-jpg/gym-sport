import Image from "next/image";
import { Link } from "@/i18n/navigation";

export type MarqueeBrand = { id: number; name: string; slug: string; logo: string | null };

/**
 * Seamless logo ribbon, plain logos on white as in Core's header strip. The
 * list is rendered twice and the track slides exactly half its width, so the
 * loop has no visible seam and needs no JavaScript.
 *
 * `compact` is the slim strip that runs along the top of the header on phones.
 */
export function BrandMarquee({
  brands,
  compact = false,
}: {
  brands: MarqueeBrand[];
  compact?: boolean;
}) {
  if (brands.length === 0) return null;
  // Short lists would leave a gap before the loop repeats; pad them out.
  const base = brands.length < 6 ? [...brands, ...brands, ...brands] : brands;
  const loop = [...base, ...base];

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent md:w-16"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent md:w-16"
      />

      <ul
        className={`flex w-max items-center animate-[var(--animate-marquee)] hover:[animation-play-state:paused] ${
          compact ? "gap-7" : "gap-10 md:gap-16"
        }`}
      >
        {loop.map((brand, i) => {
          const copy = i >= brands.length;
          return (
            <li key={`${brand.id}-${i}`} aria-hidden={copy}>
              <Link
                href={`/brands/${brand.slug}`}
                tabIndex={copy ? -1 : undefined}
                className={`flex items-center justify-center opacity-90 transition hover:opacity-100 ${
                  compact ? "h-9 w-24" : "h-16 w-32 md:h-20 md:w-40"
                }`}
              >
                {brand.logo ? (
                  <Image
                    src={brand.logo}
                    alt={brand.name}
                    width={160}
                    height={80}
                    sizes={compact ? "96px" : "160px"}
                    className={`w-auto object-contain ${compact ? "max-h-6" : "max-h-10 md:max-h-12"}`}
                  />
                ) : (
                  <span
                    className={`font-display font-bold uppercase tracking-wide text-ink-900 ${
                      compact ? "text-[11px]" : "text-sm"
                    }`}
                  >
                    {brand.name}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

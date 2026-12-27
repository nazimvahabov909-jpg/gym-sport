import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BadgeCheck, ChevronRight, Headset, ShieldCheck, Truck, Wrench } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getSettings } from "@/lib/settings";
import {
  alternatesFor,
  faqJsonLd,
  jsonLdScript,
  openGraph,
  samePath,
  SITE_NAME,
  websiteJsonLd,
} from "@/lib/seo";
import { faqItems } from "@/lib/faq";
import { formatDate } from "@/lib/format";
import { db } from "@/lib/db";
import { buildSafe } from "@/lib/safe-query";
import {
  getBrands,
  getCategoryTree,
  getDiverseProducts,
  getFeaturedProducts,
} from "@/lib/queries/catalog";
import { getPosts, getSlides } from "@/lib/queries/content";
import { HeroVideo } from "@/components/home/HeroVideo";
import { BrandCarousel } from "@/components/home/BrandCarousel";
import { Reveal } from "@/components/home/Reveal";
import { ProductGrid } from "@/components/catalog/ProductCard";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const [t, settings] = await Promise.all([getTranslations({ locale }), getSettings()]);
  const title = `${t("seo.homeTitle")} | ${SITE_NAME}`;
  const description = t("seo.homeDescription");

  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(locale, samePath("")),
    openGraph: openGraph({
      title,
      description,
      locale,
      path: "",
      images: settings.ogImage ? [settings.ogImage] : undefined,
    }),
  };
}

/**
 * The bundled hero clips ship with a first-frame JPEG beside them
 * (hero.mp4 → hero.jpg). Other videos set in admin fall back to a slide.
 */
function stillFor(video: string | null) {
  return video && /^\/media\/hero\/[\w-]+\.mp4$/.test(video) ? video.replace(/\.mp4$/, ".jpg") : null;
}

// Literal class names so Tailwind sees them; picked by how many tiles there are.
const TILE_COLUMNS: Record<number, string> = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-3",
};

/**
 * The home page follows Core Health & Fitness section for section: video hero
 * with a "get started" card, category tiles, the orange-figure stats band,
 * a charcoal split block with a diagonal photo, product cards,
 * a dark list of articles, and a closing call to action.
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, settings, slides, categories, latest, featured, brands, posts, productCount] =
    await Promise.all([
      getTranslations(),
      getSettings(),
      getSlides(locale),
      getCategoryTree(locale),
      getDiverseProducts(locale, 8),
      getFeaturedProducts(locale, 5),
      getBrands(),
      getPosts(locale, 4),
      buildSafe("product count", () => db.product.count({ where: { isActive: true } }), 0),
    ]);

  const benefits = [
    { Icon: Truck, title: t("home.benefits.delivery.title"), text: t("home.benefits.delivery.text") },
    { Icon: ShieldCheck, title: t("home.benefits.warranty.title"), text: t("home.benefits.warranty.text") },
    { Icon: Wrench, title: t("home.benefits.service.title"), text: t("home.benefits.service.text") },
    { Icon: Headset, title: t("home.benefits.support.title"), text: t("home.benefits.support.text") },
  ];

  const faq = faqItems(t);

  // The label agrees in number with the figure, which admin may type by hand.
  const brandsValue = settings.statsBrands || String(brands.length);
  const stats = [
    { value: settings.statsModels || `${productCount}+`, label: t("home.stats.models") },
    {
      value: brandsValue,
      label: t("home.stats.brands", { count: parseInt(brandsValue, 10) || brands.length }),
    },
    { value: settings.statsYears || "10+", label: t("home.stats.years") },
  ];

  const statsImage = settings.statsImage || slides[1]?.image || slides[0]?.image || null;
  const highlightImage =
    settings.turnkeyImage ||
    categories.find((c) => c.image)?.image ||
    slides[2]?.image ||
    slides[0]?.image ||
    null;
  const tiles = categories.slice(0, 6);

  return (
    <>
      <HeroVideo
        video={settings.heroVideo}
        videoMobile={settings.heroVideoMobile}
        poster={settings.heroPoster || stillFor(settings.heroVideo)}
        posterMobile={settings.heroPosterMobile || stillFor(settings.heroVideoMobile)}
        slides={slides}
        headline={t("home.heroTitle")}
        videoLabels={{ pause: t("home.videoPause"), play: t("home.videoPlay") }}
        form={{
          title: t("home.heroFormTitle"),
          text: t("home.heroFormText"),
          name: t("lead.name"),
          phone: t("common.phone"),
          email: t("common.email"),
          submit: t("home.heroFormSubmit"),
          sending: t("common.sending"),
          sent: t("lead.sent"),
          sentText: t("lead.sentText"),
          error: t("common.somethingWrong"),
        }}
      />

      <BrandCarousel brands={brands} label={t("home.brandsTitle")} />

      {/* ── Category tiles ───────────────────────────────────────────── */}
      {tiles.length ? (
        <section className="py-14 md:py-20">
          <div className="container-page">
            <Reveal>
              <SectionHeading
                title={t("home.categoriesTitle")}
                href="/catalog"
                linkLabel={t("common.viewAll")}
              />
            </Reveal>
            <div
              className={`grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 ${
                TILE_COLUMNS[tiles.length] ?? "lg:grid-cols-4"
              }`}
            >
              {tiles.map((category, i) => {
                // An odd count leaves a hole in the two-up phone grid, so the
                // first tile spans the full width there instead.
                const wide = i === 0 && tiles.length % 2 === 1;
                return (
                <Reveal
                  key={category.id}
                  delay={i * 60}
                  className={wide ? "col-span-2 md:col-span-1" : ""}
                >
                  <Link
                    href={`/catalog/${category.slug}`}
                    className={`group relative flex flex-col justify-end overflow-hidden bg-navy-800 ${
                      wide ? "aspect-[16/10] md:aspect-[4/5]" : "aspect-[4/5]"
                    }`}
                  >
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="relative p-4 md:p-5">
                      <p className="h-display hyphens-auto text-sm text-white sm:text-base md:text-xl">
                        {category.name}
                      </p>
                      <p className="mt-1 text-[11px] font-light text-white/75 md:text-xs">
                        {t("catalog.productCount", { count: category.productCount })}
                      </p>
                      <span className="mt-3 block h-[3px] w-8 bg-brand-600 transition-all duration-300 group-hover:w-16" />
                    </div>
                  </Link>
                </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Stats band: navy→blue over a photo, orange figures ───────── */}
      <section className="relative isolate overflow-hidden px-5 py-16 text-center text-white md:py-20">
        {statsImage ? (
          <Image src={statsImage} alt="" fill sizes="100vw" className="-z-20 object-cover" />
        ) : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ocean-900 to-ocean-600 opacity-[0.88]" />
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-[1.75rem] font-light leading-tight md:text-[2.5rem]">
              {t("home.statsTitle")}
            </h2>
          </Reveal>
          <dl className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-12">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 80}>
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-6xl font-bold tracking-[-0.01em] text-accent-500 md:text-[5rem] md:leading-none">
                    {stat.value}
                  </span>
                  <span className="mt-2 block font-display text-xl font-semibold first-letter:uppercase md:mt-4 md:text-[1.75rem] md:leading-tight">
                    {stat.label}
                  </span>
                </dd>
              </Reveal>
            ))}
          </dl>
          <ButtonLink href="/contacts" variant="light" size="lg" className="mt-12">
            {t("home.ctaButton")}
          </ButtonLink>
        </div>
      </section>

      {/* ── Charcoal split with a diagonal photo edge ────────────────── */}
      <section className="bg-navy-800 text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[34rem]">
            {highlightImage ? (
              <Image
                src={highlightImage}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="clip-diagonal-r object-cover"
              />
            ) : null}
          </div>
          <div className="px-5 py-14 sm:px-8 lg:py-20 lg:pl-6 lg:pr-[max(2rem,calc((100vw-82rem)/2+1.5rem))]">
            <Reveal>
              <p className="eyebrow">{t("home.turnkeyEyebrow")}</p>
              <h2 className="h-display mt-3 text-[1.75rem] md:text-[2.5rem]">
                {t("home.turnkeyTitle")}
              </h2>
              <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-white/85">
                {t("home.turnkeyText")}
              </p>

              <ul className="mt-8 grid gap-5 sm:grid-cols-2">
                {benefits.map(({ Icon, title, text }) => (
                  <li key={title} className="flex gap-3">
                    <Icon className="mt-0.5 size-6 shrink-0 text-brand-600" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold uppercase tracking-wide">
                        {title}
                      </span>
                      <span className="mt-1 block text-sm font-light text-white/65">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <Link href="/contacts" className="link-more mt-10 text-white">
                {t("home.talkToUs")}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Featured products ────────────────────────────────────────── */}
      {featured.length ? (
        <section className="py-14 md:py-20">
          <div className="container-page">
            <Reveal>
              <SectionHeading
                title={t("home.featuredTitle")}
                href="/catalog"
                linkLabel={t("common.viewAll")}
              />
            </Reveal>
            <ProductGrid
              products={featured.slice(0, 4)}
              locale={locale}
              currency={settings.currency}
              variant="rail"
            />
          </div>
        </section>
      ) : null}

      {latest.length ? (
        <section className="bg-ink-50 py-14 md:py-20">
          <div className="container-page">
            <Reveal>
              <SectionHeading
                title={t("home.latestTitle")}
                href="/catalog?sort=newest"
                linkLabel={t("common.viewAll")}
              />
            </Reveal>
            <ProductGrid
              products={latest}
              locale={locale}
              currency={settings.currency}
              priorityCount={0}
            />
          </div>
        </section>
      ) : null}

      {/* ── Articles: dark list, image left, "Read more ›" right ─────── */}
      {posts.length ? (
        <section className="bg-[#1f1f1f] py-16 text-white md:py-20">
          <div className="container-page max-w-6xl">
            <h2 className="h-display text-center text-2xl md:text-[2rem]">{t("home.blogTitle")}</h2>
            <ul className="mt-10 space-y-8 md:mt-14 md:space-y-10">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group grid items-center gap-4 sm:grid-cols-[14rem_1fr] md:grid-cols-[20rem_1fr_auto] md:gap-12"
                  >
                    <div className="relative aspect-[2/1] overflow-hidden bg-white/5">
                      {post.image ? (
                        <Image
                          src={post.image}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 320px, (min-width: 640px) 224px, 100vw"
                          className="object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : null}
                    </div>
                    <div>
                      <h3 className="clamp-2 text-lg font-semibold leading-snug transition group-hover:text-brand-400 md:text-2xl">
                        {post.title}
                      </h3>
                      <p className="mt-3 text-sm font-light uppercase tracking-wide text-white/70 md:mt-6">
                        <time dateTime={post.publishedAt.toISOString()}>
                          {formatDate(post.publishedAt, locale)}
                        </time>
                        <span className="ml-2">{t("blog.title")}</span>
                      </p>
                    </div>
                    <span className="link-more hidden md:inline-flex">
                      {t("common.readMore")}
                      <ChevronRight className="size-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-12 text-center">
              <Link href="/blog" className="link-more">
                {t("common.viewAll")}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Closing call to action + SEO copy ────────────────────────── */}
      <section className="py-16 text-center md:py-24">
        <div className="container-page max-w-3xl">
          <Reveal>
            <BadgeCheck className="mx-auto size-10 text-brand-600" aria-hidden />
            <h2 className="h-display mt-4 text-2xl md:text-[2rem]">{t("home.ctaTitle")}</h2>
            <ButtonLink href="/contacts" variant="outline" size="md" className="mt-7">
              {t("home.ctaButton")}
            </ButtonLink>
          </Reveal>
        </div>
        <div className="container-page mt-16 max-w-4xl border-t border-ink-100 pt-12 text-left">
          <h2 className="h-display text-lg md:text-xl">{t("home.seoTitle")}</h2>
          <p className="mt-4 text-sm font-light leading-relaxed text-ink-600 md:text-[15px]">
            {t("home.seoText")}
          </p>

          <h2 className="h-display mt-12 text-lg md:text-xl">{t("faq.title")}</h2>
          <div className="mt-4 divide-y divide-ink-100 border-y border-ink-100">
            {faq.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-ink-900 transition hover:text-brand-600 md:text-[15px] [&::-webkit-details-marker]:hidden">
                  <h3>{item.question}</h3>
                  <ChevronRight
                    className="size-4 shrink-0 text-brand-600 transition group-open:rotate-90"
                    aria-hidden
                  />
                </summary>
                <p className="pb-5 pr-8 text-sm font-light leading-relaxed text-ink-600 md:text-[15px]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd(locale)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd(faq)) }}
      />
    </>
  );
}

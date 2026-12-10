"use client";

import { useEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import { Pause, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { HeroLeadForm, type HeroLeadLabels } from "./HeroLeadForm";

export type HeroSlide = {
  id: number;
  image: string;
  mobileImage?: string | null;
  link: string | null;
  title: string | null;
  subtitle: string | null;
  buttonText: string | null;
};

const INTERVAL = 6500;
const PHONE_QUERY = "(max-width: 767px)";

/**
 * Full-bleed hero in the Core Health & Fitness manner: moving footage edge to
 * edge, a darkened left side for the headline, and a "get started" card on
 * the right on wide screens.
 *
 * The video source is picked on the client — phones get the portrait cut —
 * so the server renders only the poster and no device downloads both files.
 * Without a video the hero crossfades through the admin's slide photos.
 */
export function HeroVideo({
  video,
  videoMobile,
  poster: posterDesktop,
  posterMobile,
  slides,
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  form,
  videoLabels,
}: {
  video: string | null;
  videoMobile: string | null;
  /** First frames of the two cuts, shown until the footage starts. */
  poster?: string | null;
  posterMobile?: string | null;
  slides: HeroSlide[];
  headline: string;
  subheadline: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  form: HeroLeadLabels;
  videoLabels: { pause: string; play: string };
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [index, setIndex] = useState(0);

  const hasVideo = Boolean(video || videoMobile);
  const desktopStill = posterDesktop ?? slides[0]?.image ?? null;
  const mobileStill = posterMobile ?? desktopStill;
  // The poster attribute should match whichever cut is playing.
  const videoPoster = src && src === videoMobile && src !== video ? mobileStill : desktopStill;

  useEffect(() => {
    if (!hasVideo) return;
    const phone = window.matchMedia(PHONE_QUERY);
    const pick = () => setSrc(phone.matches ? videoMobile || video : video || videoMobile);
    pick();
    phone.addEventListener("change", pick);
    return () => phone.removeEventListener("change", pick);
  }, [hasVideo, video, videoMobile]);

  // Reduced motion: show the first frame and let the visitor opt in.
  useEffect(() => {
    if (!src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // The pause event below flips the button to "play".
      ref.current?.pause();
    }
  }, [src]);

  useEffect(() => {
    if (hasVideo || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearInterval(id);
  }, [hasVideo, slides.length]);

  function toggle() {
    const node = ref.current;
    if (!node) return;
    if (node.paused) void node.play();
    else node.pause();
  }

  return (
    <section className="relative isolate overflow-hidden bg-ocean-900 text-white">
      {/* ── Background: video, or crossfading slide photos ─────────────── */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {hasVideo ? (
          <>
            {desktopStill ? (
              <HeroPoster desktop={desktopStill} mobile={mobileStill ?? desktopStill} />
            ) : null}
            {src ? (
              <video
                ref={ref}
                key={src}
                src={src}
                poster={videoPoster ?? undefined}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className="absolute inset-0 size-full object-cover"
              />
            ) : null}
          </>
        ) : (
          slides.map((slide, i) => (
            <Image
              key={slide.id}
              src={slide.image}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className={`object-cover transition-opacity duration-[1200ms] ${
                i === index ? "opacity-100" : "opacity-0"
              }`}
            />
          ))
        )}
        {/* Darken the reading side; keep the footage alive on the other. */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10 lg:bg-gradient-to-r lg:from-black/70 lg:via-black/30 lg:to-transparent" />
      </div>

      <div className="container-page grid min-h-[calc(100svh-7.5rem)] grid-cols-1 items-end gap-10 pb-12 pt-24 md:min-h-[38rem] md:pb-16 lg:min-h-[44rem] lg:grid-cols-[1fr_26rem] lg:items-center lg:py-20 xl:gap-20">
        <div className="min-w-0 max-w-3xl">
          <h1 className="h-display hyphens-auto text-[1.75rem] leading-[1.1] sm:text-5xl lg:text-[3.25rem] xl:text-[3.6rem]">
            {headline}
          </h1>
          <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-white/85 md:text-lg">
            {subheadline}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={primaryCta.href} className={buttonClass("primary", "lg")}>
              {primaryCta.label}
            </Link>
            <Link href={secondaryCta.href} className={buttonClass("light", "lg", "lg:hidden")}>
              {secondaryCta.label}
            </Link>
          </div>

          {!hasVideo && slides.length > 1 ? (
            <div className="mt-10 flex gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`${i + 1}`}
                  aria-current={i === index}
                  className={`h-1 transition-all ${
                    i === index ? "w-10 bg-brand-600" : "w-5 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="hidden lg:block">
          <HeroLeadForm labels={form} />
        </div>
      </div>

      {src ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? videoLabels.pause : videoLabels.play}
          className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur transition hover:bg-black/50 md:bottom-6 md:right-6"
        >
          {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        </button>
      ) : null}
    </section>
  );
}

/**
 * Art-directed still: phones download only the portrait frame, wider screens
 * only the landscape one — two <Image priority> would preload both.
 */
function HeroPoster({ desktop, mobile }: { desktop: string; mobile: string }) {
  const common = { alt: "", sizes: "100vw", quality: 70, priority: true };
  const {
    props: { srcSet: desktopSet },
  } = getImageProps({ ...common, src: desktop, width: 1920, height: 1080 });
  const {
    props: { srcSet: mobileSet, ...rest },
  } = getImageProps({ ...common, src: mobile, width: 1080, height: 1920 });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSet} />
      <source srcSet={mobileSet} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt="" comes from `rest` */}
      <img {...rest} className="absolute inset-0 size-full object-cover" />
    </picture>
  );
}

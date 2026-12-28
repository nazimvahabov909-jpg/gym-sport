import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** Section header used across the home page: eyebrow + title + optional link. */
export function SectionHeading({
  title,
  eyebrow,
  href,
  linkLabel,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 md:mb-8">
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <span aria-hidden className="slant mb-2.5 block h-1.5 w-14 bg-signal-600" />
        <h2 className="h-display text-[1.5rem] sm:text-2xl md:text-[2rem]">{title}</h2>
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="link-more shrink-0 pb-1 text-xs text-ink-900 sm:text-sm transition hover:text-signal-600"
        >
          {linkLabel}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

export function Section({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`py-10 md:py-16 ${className}`}>{children}</section>;
}

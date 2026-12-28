import { Facebook, Instagram, MessageCircle, Send, Youtube, type LucideIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";

type IconProps = { className?: string };

/** Lucide has no TikTok glyph; this is the simple-icons mark, sized like lucide. */
function TikTok({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

type Social = { href: string; label: string; Icon: LucideIcon | typeof TikTok };

/** A bare number in the WhatsApp field becomes a wa.me link. */
function whatsappHref(value: string) {
  if (/^https?:\/\//i.test(value)) return value;
  const digits = value.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

/** The networks filled in under Admin → Настройки, in a fixed order; empty ones are skipped. */
export function socialLinks(settings: SiteSettings): Social[] {
  const all: Array<{ href: string | null; label: string; Icon: Social["Icon"] }> = [
    { href: settings.instagram, label: "Instagram", Icon: Instagram },
    { href: settings.facebook, label: "Facebook", Icon: Facebook },
    { href: settings.tiktok, label: "TikTok", Icon: TikTok },
    { href: settings.youtube, label: "YouTube", Icon: Youtube },
    { href: settings.telegram, label: "Telegram", Icon: Send },
    { href: settings.whatsapp ? whatsappHref(settings.whatsapp) : null, label: "WhatsApp", Icon: MessageCircle },
  ];
  return all.filter((s): s is Social => Boolean(s.href));
}

const VARIANTS = {
  /** Grey glyphs in the header row, indigo on hover. */
  header: {
    list: "flex items-center gap-0.5",
    link: "grid size-8 place-items-center rounded-full text-ink-500 transition hover:text-brand-600",
    icon: "size-[1.125rem]",
  },
  /** Round buttons on the dark footer. */
  footer: {
    list: "flex flex-wrap gap-3",
    link: "grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-signal-600",
    icon: "size-4",
  },
  /** The thin strip above the phone header. */
  strip: {
    list: "flex items-center gap-0.5",
    link: "grid size-8 place-items-center rounded-full text-ink-600 transition hover:text-brand-600",
    icon: "size-4",
  },
  /** On the dark/white strip of the phone menu. */
  menu: {
    list: "flex flex-wrap items-center justify-center gap-2",
    link: "grid size-10 place-items-center rounded-full border border-ink-200 text-ink-700 transition hover:border-brand-600 hover:text-brand-600",
    icon: "size-[1.125rem]",
  },
} as const;

export function SocialLinks({
  links,
  variant,
  className = "",
}: {
  links: Social[];
  variant: keyof typeof VARIANTS;
  className?: string;
}) {
  if (!links.length) return null;
  const v = VARIANTS[variant];
  return (
    <ul className={`${v.list} ${className}`}>
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={v.link}>
            <Icon className={v.icon} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

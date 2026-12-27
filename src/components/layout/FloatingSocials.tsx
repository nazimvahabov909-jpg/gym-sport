import type { SiteSettings } from "@/lib/settings";
import { socialLinks } from "./SocialLinks";

const COLORS: Record<string, string> = {
  Instagram: "bg-[linear-gradient(45deg,#f58529,#dd2a7b_50%,#8134af)]",
  Telegram: "bg-[#229ed9]",
};

/**
 * Round Instagram and Telegram buttons, one above the other, fixed at the
 * right edge clear of the phone tab bar. The addresses come from Admin →
 * Настройки; a network left empty there has no button.
 */
export function FloatingSocials({ settings }: { settings: SiteSettings }) {
  const links = socialLinks(settings).filter((link) => link.label in COLORS);
  if (!links.length) return null;

  return (
    <ul className="fixed bottom-[calc(var(--bottom-nav)+env(safe-area-inset-bottom)+0.75rem)] right-3 z-40 flex flex-col gap-3 lg:bottom-6 lg:right-6">
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={`grid size-12 place-items-center rounded-full text-white shadow-pop transition hover:scale-105 active:scale-95 lg:size-14 ${COLORS[label]}`}
          >
            <Icon className="size-6 lg:size-7" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

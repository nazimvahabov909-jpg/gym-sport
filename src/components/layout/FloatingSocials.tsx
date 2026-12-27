import { Instagram, Send } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";

/** Stands in until the real address is entered in admin. */
const PLACEHOLDER = "#";

/**
 * Round Instagram and Telegram buttons, one above the other, fixed at the
 * right edge clear of the phone tab bar. The addresses come from Admin →
 * Настройки; a network left empty there shows its button without a target.
 */
export function FloatingSocials({ settings }: { settings: SiteSettings }) {
  const links = [
    {
      label: "Instagram",
      href: settings.instagram || PLACEHOLDER,
      Icon: Instagram,
      color: "bg-[linear-gradient(45deg,#f58529,#dd2a7b_50%,#8134af)]",
    },
    {
      label: "Telegram",
      href: settings.telegram || PLACEHOLDER,
      Icon: Send,
      color: "bg-[#229ed9]",
    },
  ];

  return (
    <ul className="fixed bottom-[calc(var(--bottom-nav)+env(safe-area-inset-bottom)+0.75rem)] right-3 z-40 flex flex-col gap-3 lg:bottom-6 lg:right-6">
      {links.map(({ href, label, Icon, color }) => (
        <li key={label}>
          <a
            href={href}
            {...(href === PLACEHOLDER ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            aria-label={label}
            title={label}
            className={`grid size-12 place-items-center rounded-full text-white shadow-pop transition hover:scale-105 active:scale-95 lg:size-14 ${color}`}
          >
            <Icon className="size-6 lg:size-7" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

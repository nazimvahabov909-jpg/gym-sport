"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitLead } from "@/app/actions/lead";
import type { Locale } from "@/i18n/routing";
import { buttonClass } from "@/components/ui/Button";

export type HeroLeadLabels = {
  title: string;
  text: string;
  name: string;
  phone: string;
  email: string;
  submit: string;
  sending: string;
  sent: string;
  sentText: string;
  error: string;
};

const FIELD =
  "mt-1.5 h-11 w-full rounded-none border border-ink-300 bg-white px-3 text-sm text-ink-900 " +
  "placeholder:text-ink-400 transition focus:border-brand-600 focus:outline-none";
const LABEL = "block text-[13px] font-semibold tracking-wide text-ink-900";

/** The "get started" card that sits over the hero footage, as on Core's site. */
export function HeroLeadForm({ labels }: { labels: HeroLeadLabels }) {
  const locale = useLocale() as Locale;
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await submitLead({
        type: "CONTACT",
        name: String(data.get("name") ?? ""),
        phone: String(data.get("phone") ?? ""),
        email: String(data.get("email") ?? ""),
        website: String(data.get("website") ?? ""),
        locale,
      });
      setState(result.ok ? "sent" : "error");
    });
  }

  return (
    <div className="rounded-2xl bg-[#f3f6fb] p-8 text-ink-900 shadow-pop">
      {state === "sent" ? (
        <div className="py-10 text-center">
          <CheckCircle2 className="mx-auto size-12 text-brand-600" aria-hidden />
          <p className="h-display mt-4 text-xl">{labels.sent}</p>
          <p className="mt-2 text-sm font-light leading-relaxed text-ink-600">{labels.sentText}</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate={false}>
          <h2 className="h-display text-center text-2xl">{labels.title}</h2>
          <p className="mt-3 text-[15px] font-light leading-relaxed text-ink-700">{labels.text}</p>

          <div className="mt-6 space-y-4">
            <label className={LABEL}>
              {labels.name} *
              <input name="name" required minLength={2} autoComplete="name" className={FIELD} />
            </label>
            <label className={LABEL}>
              {labels.phone} *
              <input
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                placeholder="+"
                className={FIELD}
              />
            </label>
            <label className={LABEL}>
              {labels.email}
              <input name="email" type="email" autoComplete="email" className={FIELD} />
            </label>
            {/* Honeypot: hidden from people, irresistible to form-filling bots. */}
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              className="absolute -left-[9999px] size-px opacity-0"
            />
          </div>

          {state === "error" ? (
            <p role="alert" className="mt-4 text-sm font-semibold text-red-600">
              {labels.error}
            </p>
          ) : null}

          <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "mt-6")}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {pending ? labels.sending : labels.submit}
          </button>
        </form>
      )}
    </div>
  );
}

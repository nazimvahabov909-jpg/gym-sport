"use client";

import { useTranslations } from "next-intl";
import { Button, ButtonLink } from "@/components/ui/Button";

/** Shown inside the site's header and footer when a page fails to render. */
export default function StorefrontError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("errors");

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="max-w-md text-center">
        <h1 className="text-2xl h-display">{t("serverTitle")}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-600">{t("serverText")}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button size="lg" onClick={reset}>
            {t("retry")}
          </Button>
          <ButtonLink href="/" variant="outline" size="lg">
            {t("goHome")}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

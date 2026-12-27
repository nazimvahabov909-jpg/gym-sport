"use client";

import type { Locale } from "@/i18n/routing";
import { clip, customTitle, SITE_NAME } from "@/lib/seo";
import { Field, Input, Textarea } from "@/components/admin/fields";

/** Roughly where Google cuts a title and a description on a results page. */
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;

function counter(length: number, max: number) {
  return length > max ? `${length} из ${max} — конец обрежется в поиске` : `${length} из ${max}`;
}

/** The two SEO inputs with length hints and a preview of the search result. */
export function SeoFields({
  locale,
  section,
  slug,
  name,
  text,
  metaTitle,
  metaDescription,
  onChange,
}: {
  locale: Locale;
  /** URL section the item lives in: product, catalog, blog… */
  section: string;
  slug: string;
  name: string;
  /** The item's own text, used when the description field is empty. */
  text: string;
  metaTitle: string;
  metaDescription: string;
  onChange: (next: { metaTitle?: string; metaDescription?: string }) => void;
}) {
  const title = customTitle(metaTitle, name) ?? `${name || "Название"} | ${SITE_NAME}`;
  const description =
    clip(metaDescription || text, DESCRIPTION_MAX) ??
    "Описание составится автоматически по SEO-шаблону (Тексты сайта → SEO-шаблоны).";

  return (
    <div className="rounded-lg border border-ink-200 bg-ink-50/50 p-4">
      <div className="grid gap-4">
        <Field
          label="SEO title"
          hint={metaTitle ? counter(metaTitle.length, TITLE_MAX) : "Пусто — составится автоматически по шаблону"}
        >
          <Input value={metaTitle} maxLength={255} onChange={(e) => onChange({ metaTitle: e.target.value })} />
        </Field>
        <Field
          label="SEO description"
          hint={
            metaDescription
              ? counter(metaDescription.length, DESCRIPTION_MAX)
              : "Пусто — возьмём начало текста или шаблон"
          }
        >
          <Textarea
            rows={2}
            value={metaDescription}
            maxLength={500}
            onChange={(e) => onChange({ metaDescription: e.target.value })}
          />
        </Field>
      </div>

      <div className="mt-4 rounded-lg border border-ink-200 bg-white p-4" aria-label="Пример в поиске">
        <p className="truncate text-xs text-ink-500">
          {`${SITE_NAME} › ${locale} › ${section} › ${slug || "…"}`}
        </p>
        <p className="mt-1 truncate text-lg text-[#1a0dab]">{title}</p>
        <p className="clamp-2 mt-1 text-sm text-ink-600">{description}</p>
      </div>
    </div>
  );
}

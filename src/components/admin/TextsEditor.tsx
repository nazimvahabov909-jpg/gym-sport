"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, RotateCcw, Search } from "lucide-react";
import { saveTexts } from "@/app/actions/admin-texts";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/admin/ui";
import { inputClass } from "@/components/admin/fields";

export type TextRow = {
  key: string;
  defaults: Record<string, string>;
  values: Record<string, string>;
};

const LOCALES = [
  { code: "ru", label: "RU" },
  { code: "uz", label: "UZ" },
  { code: "en", label: "EN" },
] as const;

/** Russian names for the first part of each key, in menu order. */
const GROUPS: Record<string, string> = {
  home: "Главная",
  common: "Общее",
  nav: "Меню",
  footer: "Подвал",
  catalog: "Каталог",
  product: "Товар",
  lead: "Заявки",
  brands: "Бренды",
  blog: "Блог",
  contacts: "Контакты",
  search: "Поиск",
  account: "Кабинет",
  errors: "Ошибки",
  faq: "Вопросы и ответы",
  seo: "SEO-шаблоны",
};

const groupOf = (key: string) => key.split(".")[0];

export function TextsEditor({ rows, initialGroup }: { rows: TextRow[]; initialGroup?: string }) {
  const router = useRouter();
  const groups = useMemo(() => {
    const present = new Set(rows.map((r) => groupOf(r.key)));
    const ordered = Object.keys(GROUPS).filter((g) => present.has(g));
    return [...ordered, ...[...present].filter((g) => !GROUPS[g])];
  }, [rows]);

  const [group, setGroup] = useState(initialGroup && groups.includes(initialGroup) ? initialGroup : groups[0]);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState(() =>
    Object.fromEntries(rows.map((r) => [r.key, { ...r.values }])),
  );
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const isChanged = (row: TextRow, locale: string) =>
    (values[row.key][locale] ?? "").trim() !== "" && values[row.key][locale].trim() !== row.defaults[locale];

  const q = query.trim().toLowerCase();
  const visible = rows.filter((row) =>
    q
      ? row.key.toLowerCase().includes(q) ||
        LOCALES.some(({ code }) => (values[row.key][code] ?? "").toLowerCase().includes(q))
      : groupOf(row.key) === group,
  );

  const changedIn = (g: string) =>
    rows.filter((r) => groupOf(r.key) === g && LOCALES.some(({ code }) => isChanged(r, code))).length;

  const set = (key: string, locale: string, text: string) =>
    setValues((v) => ({ ...v, [key]: { ...v[key], [locale]: text } }));

  const save = () =>
    startTransition(async () => {
      setMessage(null);
      const payload = Object.fromEntries(
        LOCALES.map(({ code }) => [code, Object.fromEntries(rows.map((r) => [r.key, values[r.key][code] ?? ""]))]),
      );
      const result = await saveTexts(payload);
      if (!result.ok) {
        setMessage({ tone: "bad", text: result.error });
        return;
      }
      setMessage({ tone: "ok", text: "Тексты сохранены — на сайте они уже обновились" });
      router.refresh();
    });

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center gap-2">
        {groups.map((g) => {
          const changed = changedIn(g);
          return (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGroup(g);
                setQuery("");
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition ${
                g === group && !q
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-ink-200 bg-white text-ink-700 hover:border-ink-400"
              }`}
            >
              {GROUPS[g] ?? g}
              {changed ? (
                <span className={`rounded-full px-1.5 text-[11px] ${g === group && !q ? "bg-white/25" : "bg-brand-50 text-brand-700"}`}>
                  {changed}
                </span>
              ) : null}
            </button>
          );
        })}
        <label className="relative ml-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Найти текст на любом языке…"
            className={`${inputClass} pl-9`}
          />
        </label>
      </div>

      <Card className="divide-y divide-ink-100">
        {visible.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-ink-500">Ничего не найдено</p>
        ) : null}
        {visible.map((row) => {
          const long = Math.max(...LOCALES.map(({ code }) => row.defaults[code].length)) > 70;
          const anyChanged = LOCALES.some(({ code }) => isChanged(row, code));
          return (
            <div key={row.key} className="px-5 py-4">
              <div className="mb-2 flex items-center gap-2">
                <code className="text-[11px] text-ink-400">{row.key}</code>
                {anyChanged ? (
                  <>
                    <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-700">изменено</span>
                    <button
                      type="button"
                      onClick={() => setValues((v) => ({ ...v, [row.key]: { ...row.defaults } }))}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-brand-600"
                    >
                      <RotateCcw className="size-3.5" aria-hidden />
                      Вернуть исходный
                    </button>
                  </>
                ) : null}
              </div>
              <div className={`grid gap-3 ${long ? "" : "lg:grid-cols-3"}`}>
                {LOCALES.map(({ code, label }) => {
                  const changed = isChanged(row, code);
                  const common = {
                    value: values[row.key][code] ?? "",
                    placeholder: row.defaults[code],
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                      set(row.key, code, e.target.value),
                    className: `${inputClass} ${long ? "h-auto py-2 leading-relaxed" : ""} ${changed ? "border-brand-400 bg-brand-50/40" : ""}`,
                    "aria-label": `${row.key} ${label}`,
                  };
                  return (
                    <div key={code} className="flex items-start gap-2">
                      <span className="mt-2.5 w-6 shrink-0 text-[11px] font-bold text-ink-400">{label}</span>
                      {long ? <textarea rows={3} {...common} /> : <input {...common} />}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 backdrop-blur lg:left-64">
        <div className="flex items-center gap-4 px-6 py-3">
          <button type="button" disabled={pending} onClick={save} className={buttonClass("primary", "md")}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            Сохранить тексты
          </button>
          {message ? (
            <span
              className={`flex items-center gap-1.5 text-sm font-semibold ${
                message.tone === "ok" ? "text-emerald-600" : "text-brand-600"
              }`}
            >
              {message.tone === "ok" ? <Check className="size-4" aria-hidden /> : null}
              {message.text}
            </span>
          ) : (
            <span className="text-xs text-ink-400">Текст в фигурных скобках, например {"{count}"}, оставляйте как есть</span>
          )}
        </div>
      </div>
    </div>
  );
}

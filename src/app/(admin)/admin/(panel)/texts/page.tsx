import { locales } from "@/i18n/routing";
import { flattenMessages, getMessageOverrides, loadBaseMessages } from "@/lib/messages";
import { PageHeader } from "@/components/admin/ui";
import { TextsEditor, type TextRow } from "@/components/admin/TextsEditor";

export const metadata = { title: "Тексты сайта" };

export default async function AdminTextsPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const [{ group }, overrides, ...bases] = await Promise.all([
    searchParams,
    getMessageOverrides(),
    ...locales.map((l) => loadBaseMessages(l)),
  ]);
  const defaults = Object.fromEntries(locales.map((l, i) => [l, flattenMessages(bases[i])]));

  const rows: TextRow[] = Object.keys(defaults.ru).map((key) => ({
    key,
    defaults: Object.fromEntries(locales.map((l) => [l, defaults[l][key] ?? ""])),
    values: Object.fromEntries(locales.map((l) => [l, overrides[l]?.[key] ?? defaults[l][key] ?? ""])),
  }));

  return (
    <>
      <PageHeader
        title="Тексты сайта"
        description="Все надписи сайта на трёх языках. Изменённые поля подсвечены; пустое поле возвращает исходный текст."
      />
      <TextsEditor rows={rows} initialGroup={group} />
    </>
  );
}

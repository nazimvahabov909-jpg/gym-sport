"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { locales } from "@/i18n/routing";
import {
  flattenMessages,
  loadBaseMessages,
  MESSAGES_SETTING_KEY,
  placeholders,
  type MessageOverrides,
} from "@/lib/messages";

type Result = { ok: true } | { ok: false; error: string };

/**
 * Saves the edited texts. The form sends every value it shows; only those
 * that differ from the bundled JSON are stored, so an emptied field or one
 * put back to the original simply falls back to the default.
 */
export async function saveTexts(input: Record<string, Record<string, string>>): Promise<Result> {
  try {
    await requireAdmin();
    const stored: MessageOverrides = {};

    for (const locale of locales) {
      const defaults = flattenMessages(await loadBaseMessages(locale));
      const sent = input[locale] ?? {};
      const kept: Record<string, string> = {};
      for (const [key, raw] of Object.entries(sent)) {
        if (!(key in defaults) || typeof raw !== "string") continue;
        const value = raw.trim();
        if (!value || value === defaults[key]) continue;
        if (value.length > 5000) return { ok: false, error: `Слишком длинный текст: ${key}` };
        if (placeholders(value) !== placeholders(defaults[key])) {
          return {
            ok: false,
            error: `${key} (${locale.toUpperCase()}): оставьте в тексте ${defaults[key].match(/\{[^}]*\}/g)?.join(", ") || "фигурные скобки как в оригинале"}`,
          };
        }
        kept[key] = value;
      }
      stored[locale] = kept;
    }

    await db.setting.upsert({
      where: { key: MESSAGES_SETTING_KEY },
      create: { key: MESSAGES_SETTING_KEY, value: stored },
      update: { value: stored },
    });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "Не удалось сохранить тексты" };
  }
}

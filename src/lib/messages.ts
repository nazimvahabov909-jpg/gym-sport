import { cache } from "react";
import { db } from "@/lib/db";
import { locales, type Locale } from "@/i18n/routing";

/**
 * Site texts live in src/messages/<locale>.json; Admin → «Тексты сайта»
 * stores only the ones it changed, as flat "home.heroTitle" keys per locale,
 * in the Setting row "messages". They are laid over the JSON on every request.
 */
export type MessageOverrides = Partial<Record<Locale, Record<string, string>>>;

type Tree = { [key: string]: string | Tree };

export const MESSAGES_SETTING_KEY = "messages";

export async function loadBaseMessages(locale: Locale): Promise<Tree> {
  return (await import(`../messages/${locale}.json`)).default as Tree;
}

export function flattenMessages(tree: Tree, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out[path] = value;
    else Object.assign(out, flattenMessages(value, path));
  }
  return out;
}

/** Copies the tree and sets each override whose key still exists in it. */
export function applyOverrides(tree: Tree, overrides: Record<string, string> | undefined): Tree {
  if (!overrides || !Object.keys(overrides).length) return tree;
  const copy = structuredClone(tree);
  for (const [path, value] of Object.entries(overrides)) {
    const parts = path.split(".");
    let node: Tree | string | undefined = copy;
    for (const part of parts.slice(0, -1)) {
      node = typeof node === "object" ? node[part] : undefined;
    }
    const leaf = parts.at(-1)!;
    if (typeof node === "object" && typeof node[leaf] === "string" && value.trim()) node[leaf] = value;
  }
  return copy;
}

/** Placeholder names such as {count} that a translation must keep. */
export function placeholders(text: string) {
  return [...new Set([...text.matchAll(/\{\s*(\w+)/g)].map((m) => m[1]))].sort().join(",");
}

export const getMessageOverrides = cache(async (): Promise<MessageOverrides> => {
  try {
    const row = await db.setting.findUnique({ where: { key: MESSAGES_SETTING_KEY } });
    const value = row?.value;
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const out: MessageOverrides = {};
    for (const locale of locales) {
      const entries = (value as Record<string, unknown>)[locale];
      if (entries && typeof entries === "object") out[locale] = entries as Record<string, string>;
    }
    return out;
  } catch {
    // The JSON texts are always there to fall back on.
    return {};
  }
});

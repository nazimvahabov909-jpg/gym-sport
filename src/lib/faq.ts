import type { getTranslations } from "next-intl/server";

type Translator = Awaited<ReturnType<typeof getTranslations<never>>>;

const NUMBERS = ["1", "2", "3", "4", "5", "6"] as const;

/** The questions and answers edited under Admin → Тексты сайта → «Вопросы и ответы». */
export function faqItems(t: Translator) {
  return NUMBERS.map((n) => ({ question: t(`faq.q${n}`), answer: t(`faq.a${n}`) }));
}

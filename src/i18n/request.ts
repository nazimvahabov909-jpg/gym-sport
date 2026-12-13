import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { applyOverrides, getMessageOverrides, loadBaseMessages } from "@/lib/messages";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  // Texts edited in Admin → «Тексты сайта» win over the bundled JSON.
  const [base, overrides] = await Promise.all([loadBaseMessages(locale), getMessageOverrides()]);

  return {
    locale,
    messages: applyOverrides(base, overrides[locale]),
    timeZone: "Asia/Tashkent",
  };
});

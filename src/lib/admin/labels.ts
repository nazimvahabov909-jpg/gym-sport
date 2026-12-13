import type {
  LeadStatus,
  LeadType,
  StockStatus,
} from "@/generated/prisma/enums";

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "Новая",
  IN_PROGRESS: "В работе",
  DONE: "Обработана",
  SPAM: "Спам",
};

export const LEAD_TYPE_LABELS: Record<LeadType, string> = {
  CALLBACK: "Обратный звонок",
  PRICE_REQUEST: "Запрос цены",
  CONTACT: "Сообщение",
};

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  IN_STOCK: "В наличии",
  OUT_OF_STOCK: "Нет в наличии",
  PRE_ORDER: "Предзаказ",
  ON_ORDER: "Под заказ",
};

export const LOCALE_LABELS: Record<string, string> = {
  ru: "Русский",
  uz: "O‘zbekcha",
  en: "English",
};

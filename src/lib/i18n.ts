import en from "@/messages/en.json";
import gu from "@/messages/gu.json";

export const supportedLocales = ["en", "gu"] as const;
export type SupportedLocale = (typeof supportedLocales)[number];

const messages = {
  en,
  gu,
};

export function getMessages(locale: string) {
  if (locale in messages) {
    return messages[locale as SupportedLocale];
  }
  return messages.en;
}

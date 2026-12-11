import { enDictionary } from "./en";
import { soDictionary } from "./so";
import type { Dictionary } from "./types";
import type { Locale } from "@/lib/i18n/config";

export type { Dictionary, SpecialtyKey, AnatomyRegionKey } from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en: enDictionary,
  so: soDictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

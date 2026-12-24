import { headers } from "next/headers";

export type Locale = "en" | "ja";

// Equal weights keep the browser's original preference order.
export function selectLocale(acceptLanguage: string | null): Locale {
  let selected: Locale = "en";
  let bestWeight = 0;
  for (const preference of acceptLanguage?.split(",") ?? []) {
    const match = /^([a-z]+)(?:-[a-z0-9]+)*(?:\s*;\s*q\s*=\s*(0(?:\.\d+)?|1(?:\.0+)?))?$/i.exec(
      preference.trim(),
    );
    if (!match) continue;

    const language = match[1].toLowerCase();
    const weight = Number(match[2] ?? 1);
    if ((language === "ja" || language === "en") && weight > bestWeight) {
      selected = language;
      bestWeight = weight;
    }
  }
  return selected;
}

export async function getLocale(): Promise<Locale> {
  return selectLocale((await headers()).get("accept-language"));
}

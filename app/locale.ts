export type Locale = "en" | "ja";

export function selectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.split("-")[0].toLowerCase();
    if (base === "ja" || base === "en") return base;
  }
  return "en";
}

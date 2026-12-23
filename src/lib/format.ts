/**
 * Formats numbers using original Arabic (Western/Latin) digits 0–9
 * in both Arabic and English locales (`ar-EG-u-nu-latn` / `en-US`).
 */
export function formatNumber(
  value: number,
  lang: "ar" | "en",
  options?: Intl.NumberFormatOptions
): string {
  const locale = lang === "ar" ? "ar-EG-u-nu-latn" : "en-US";
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Formats dates consistently with original Arabic digits 0–9
 * in both Arabic and English locales.
 */
export function formatDate(
  date: Date | string | number,
  lang: "ar" | "en",
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  }
): string {
  const locale = lang === "ar" ? "ar-EG-u-nu-latn" : "en-US";
  const parsed = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(locale, options).format(parsed);
}

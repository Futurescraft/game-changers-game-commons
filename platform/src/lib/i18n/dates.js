import { intlLocale } from "./languages.js";

// Dates are given as ISO days and written in the reader's language. Fixed to UTC so the day does not move with the time zone.
export const longDate = (iso, lang, options) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(intlLocale(lang), { ...options, timeZone: "UTC" });

// English keeps the short form ("1pm", "1:30pm"); the other languages follow their own conventions.
export function clock(hhmm, lang) {
  const [h, m] = hhmm.split(":").map(Number);
  if (lang === "en") return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
  return new Date(Date.UTC(2000, 0, 1, h, m)).toLocaleTimeString(intlLocale(lang), { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
}

export const FULL_DAY = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
export const DAY = { day: "numeric", month: "long" };
export const SHORT_DAY = { day: "numeric", month: "short", year: "numeric" };

// "A, B and C" in the reader's language.
export const listOf = (items, lang) => new Intl.ListFormat(intlLocale(lang), { style: "long", type: "conjunction" }).format(items);

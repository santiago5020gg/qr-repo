import type { Locale } from "@/lib/i18n";

type LocaleSwitcherProps = {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
};

export function LocaleSwitcher({ locale, onLocaleChange }: LocaleSwitcherProps) {
  const labels =
    locale === "es"
      ? { english: "Inglés", group: "Seleccionar idioma", spanish: "Español" }
      : { english: "English", group: "Select language", spanish: "Spanish" };

  return (
    <div aria-label={labels.group} className="flex gap-1" role="group">
      <button
        aria-label={labels.spanish}
        aria-pressed={locale === "es"}
        className="rounded px-2 py-1 text-sm font-medium"
        onClick={() => onLocaleChange("es")}
        type="button"
      >
        ES
      </button>
      <button
        aria-label={labels.english}
        aria-pressed={locale === "en"}
        className="rounded px-2 py-1 text-sm font-medium"
        onClick={() => onLocaleChange("en")}
        type="button"
      >
        EN
      </button>
    </div>
  );
}

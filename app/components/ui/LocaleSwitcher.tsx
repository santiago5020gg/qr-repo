import type { Locale } from "@/lib/i18n";

type LocaleSwitcherProps = {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
};

export function LocaleSwitcher({ locale, onLocaleChange }: LocaleSwitcherProps) {
  return (
    <div aria-label="Idioma" className="flex gap-1" role="group">
      <button
        aria-pressed={locale === "es"}
        className="rounded px-2 py-1 text-sm font-medium"
        onClick={() => onLocaleChange("es")}
        type="button"
      >
        ES
      </button>
      <button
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

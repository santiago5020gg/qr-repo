import type { Locale } from "@/lib/i18n";

type CustomerFiltersProps = {
  locale: Locale;
  month: string;
  onMonthChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  query: string;
};

export function CustomerFilters({
  locale,
  month,
  onMonthChange,
  onQueryChange,
  query,
}: CustomerFiltersProps) {
  const search = locale === "es"
    ? "Buscar por nombre, teléfono o correo"
    : "Search by name, phone or email";
  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_12rem]">
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        {search}
        <input
          className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
          onChange={(event) => onQueryChange(event.target.value)}
          type="search"
          value={query}
        />
      </label>
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        {locale === "es" ? "Mes de registro" : "Registration month"}
        <input
          className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
          onChange={(event) => onMonthChange(event.target.value || "all")}
          type="month"
          value={month === "all" ? "" : month}
        />
      </label>
    </div>
  );
}

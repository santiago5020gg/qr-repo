import type { Locale } from "@/lib/i18n";

type CustomerFiltersProps = {
  birthDay: string;
  birthMonth: string;
  locale: Locale;
  month: string;
  onBirthDayChange: (value: string) => void;
  onBirthMonthChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  query: string;
};

const monthNames = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  es: [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ],
};

export function CustomerFilters({
  birthDay,
  birthMonth,
  locale,
  month,
  onBirthDayChange,
  onBirthMonthChange,
  onMonthChange,
  onQueryChange,
  query,
}: CustomerFiltersProps) {
  const search = locale === "es"
    ? "Buscar por nombre, teléfono o correo"
    : "Search by name, phone or email";
  const selectLabel = locale === "es" ? "Seleccione" : "Select";

  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_12rem_8rem]">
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
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        {locale === "es" ? "Mes de cumpleaños" : "Birthday month"}
        <select
          className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
          onChange={(event) => {
            onBirthMonthChange(event.target.value || "all");
            onBirthDayChange("all");
          }}
          value={birthMonth === "all" ? "" : birthMonth}
        >
          <option value="">{selectLabel}</option>
          {monthNames[locale].map((name, index) => (
            <option key={name} value={String(index + 1)}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        {locale === "es" ? "Día de cumpleaños" : "Birthday day"}
        <select
          className="rounded-xl border border-slate-300 px-4 py-3 font-normal disabled:bg-slate-100 disabled:text-slate-500"
          disabled={birthMonth === "all"}
          onChange={(event) => onBirthDayChange(event.target.value || "all")}
          value={birthDay === "all" ? "" : birthDay}
        >
          <option value="">{selectLabel}</option>
          {Array.from({ length: 31 }, (_, index) => (
            <option key={index + 1} value={String(index + 1)}>
              {index + 1}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

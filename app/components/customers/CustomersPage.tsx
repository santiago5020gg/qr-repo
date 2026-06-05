import { CustomerFilters } from "@/components/customers/CustomerFilters";
import { CustomerMobileCards } from "@/components/customers/CustomerMobileCards";
import { CustomerTable } from "@/components/customers/CustomerTable";
import type { Locale } from "@/lib/i18n";
import type { CustomerListItem } from "@/server/customers/customerQueryService";

type CustomersPageProps = {
  birthDay?: string;
  birthMonth?: string;
  items: CustomerListItem[];
  locale: Locale;
  month?: string;
  onBirthDayChange: (value: string) => void;
  onBirthMonthChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onQueryChange: (value: string) => void;
  onSelect: (membershipId: string) => void;
  page: number;
  query?: string;
  total: number;
};

export function CustomersPage({
  birthDay = "all",
  birthMonth = "all",
  items,
  locale,
  month = "all",
  onBirthDayChange,
  onBirthMonthChange,
  onMonthChange,
  onPageChange,
  onQueryChange,
  onSelect,
  page,
  query = "",
  total,
}: CustomersPageProps) {
  const hasNextPage = page * 20 < total;
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-3xl font-bold">{locale === "es" ? "Clientes" : "Customers"}</h1>
        <p className="mt-1 text-sm text-slate-600">{total} {locale === "es" ? "clientes registrados" : "registered customers"}</p>
      </div>
      <CustomerFilters
        birthDay={birthDay}
        birthMonth={birthMonth}
        locale={locale}
        month={month}
        onBirthDayChange={onBirthDayChange}
        onBirthMonthChange={onBirthMonthChange}
        onMonthChange={onMonthChange}
        onQueryChange={onQueryChange}
        query={query}
      />
      {items.length ? (
        <>
          <CustomerTable items={items} onSelect={onSelect} />
          <CustomerMobileCards items={items} onSelect={onSelect} />
        </>
      ) : <p className="rounded-2xl bg-white p-5 text-sm text-slate-600">{locale === "es" ? "No hay clientes para mostrar." : "No customers to show."}</p>}
      <div className="flex justify-end gap-2">
        <button className="rounded-xl border border-slate-300 px-4 py-2 disabled:opacity-50" disabled={page <= 1} onClick={() => onPageChange(page - 1)} type="button">
          {locale === "es" ? "Anterior" : "Previous"}
        </button>
        <button className="rounded-xl border border-slate-300 px-4 py-2 disabled:opacity-50" disabled={!hasNextPage} onClick={() => onPageChange(page + 1)} type="button">
          {locale === "es" ? "Siguiente" : "Next"}
        </button>
      </div>
    </div>
  );
}

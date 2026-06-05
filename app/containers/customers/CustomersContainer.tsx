import { useEffect, useState } from "react";

import { CustomersPage } from "@/components/customers/CustomersPage";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { CustomerDetailContainer } from "@/containers/customers/CustomerDetailContainer";
import { useBusiness } from "@/hooks/useBusiness";
import { useCustomers } from "@/hooks/useCustomers";
import { useLocale } from "@/hooks/useLocale";
import { DEFAULT_BRAND_COLOR } from "@/lib/brandTheme";

export function CustomersContainer() {
  const { locale } = useLocale();
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState("all");
  const [birthMonth, setBirthMonth] = useState("all");
  const [birthDay, setBirthDay] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string>();
  const business = useBusiness();
  const { data, error, isLoading } = useCustomers({ birthDay, birthMonth, month, page, query });
  const primaryColor = business.data?.business?.primaryColor ?? DEFAULT_BRAND_COLOR;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setQuery(queryInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [queryInput]);

  if (isLoading) return <LoadingState message={locale === "es" ? "Cargando clientes..." : "Loading customers..."} />;
  if (error || !data) return <ErrorState message={locale === "es" ? "No se pudieron cargar los clientes." : "Could not load customers."} />;

  return (
    <>
      <CustomersPage
        birthDay={birthDay}
        birthMonth={birthMonth}
        items={data.items}
        locale={locale}
        onBirthDayChange={(value) => { setBirthDay(value); setPage(1); }}
        onBirthMonthChange={(value) => {
          setBirthMonth(value);
          setBirthDay("all");
          setPage(1);
        }}
        month={month}
        onMonthChange={(value) => { setMonth(value); setPage(1); }}
        onPageChange={setPage}
        onQueryChange={setQueryInput}
        onSelect={setSelectedId}
        page={data.page}
        query={queryInput}
        total={data.total}
      />
      {selectedId ? (
        <CustomerDetailContainer
          membershipId={selectedId}
          onClose={() => setSelectedId(undefined)}
          primaryColor={primaryColor}
        />
      ) : null}
    </>
  );
}

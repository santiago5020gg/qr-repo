import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useBusiness } from "@/hooks/useBusiness";
import { useDashboard } from "@/hooks/useDashboard";
import { useLocale } from "@/hooks/useLocale";

export function DashboardContainer() {
  const dashboard = useDashboard();
  const business = useBusiness();
  const { locale } = useLocale();

  if (dashboard.isLoading || business.isLoading) {
    return <LoadingState message={locale === "es" ? "Cargando dashboard..." : "Loading dashboard..."} />;
  }
  if (dashboard.error || business.error || !dashboard.data || !business.data?.business) {
    return <ErrorState message={locale === "es" ? "No se pudo cargar el dashboard." : "Could not load dashboard."} />;
  }

  return (
    <DashboardPage
      locale={locale}
      metrics={dashboard.data.metrics}
      primaryColor={business.data.business.primaryColor}
      program={dashboard.data.program}
    />
  );
}

import { MetricCard } from "@/components/dashboard/MetricCard";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RewardRuleCard } from "@/components/dashboard/RewardRuleCard";
import type { Locale } from "@/lib/i18n";
import type { DashboardMetrics } from "@/server/dashboard/dashboardService";

type DashboardPageProps = {
  locale: Locale;
  metrics: DashboardMetrics;
  primaryColor: string;
  program: {
    requiredStamps: number;
    rewardText: string;
  };
};

export function DashboardPage({
  locale,
  metrics,
  primaryColor,
  program,
}: DashboardPageProps) {
  const labels = locale === "es"
    ? {
        customers: "Clientes totales",
        rewards: "Premios entregados",
        stamps: "Sellos totales",
        title: "Dashboard",
        today: "Visitas hoy",
        week: "Visitas esta semana",
      }
    : {
        customers: "Total customers",
        rewards: "Delivered rewards",
        stamps: "Total stamps",
        title: "Dashboard",
        today: "Visits today",
        week: "Visits this week",
      };

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl font-bold text-slate-950">{labels.title}</h1>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label={labels.customers} value={metrics.totalCustomers} />
        <MetricCard label={labels.today} value={metrics.visitsToday} />
        <MetricCard label={labels.week} value={metrics.visitsThisWeek} />
        <MetricCard label={labels.stamps} value={metrics.totalStamps} />
        <MetricCard label={labels.rewards} value={metrics.deliveredRewards} />
      </section>
      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <QuickActions locale={locale} primaryColor={primaryColor} />
        <RewardRuleCard
          locale={locale}
          primaryColor={primaryColor}
          requiredStamps={program.requiredStamps}
          rewardText={program.rewardText}
        />
      </div>
    </div>
  );
}

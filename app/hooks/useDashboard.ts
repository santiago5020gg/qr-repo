import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";
import type { DashboardMetrics } from "@/server/dashboard/dashboardService";

export type DashboardPayload = {
  metrics: DashboardMetrics;
  program: {
    requiredStamps: number;
    rewardText: string;
  };
};

export function useDashboard() {
  return useSWR<DashboardPayload>("/api/owner/dashboard", fetcher);
}

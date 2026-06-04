import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";

export type MembershipCard = {
  activity: Array<{
    id: string;
    occurredAt: string;
    type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
  }>;
  activityPagination: {
    page: number;
    pageSize: 30;
    total: number;
    totalPages: number;
  };
  businessName: string;
  currentStamps: number;
  logoUrl?: string | null;
  primaryColor: string;
  qrValue: string;
  requiredStamps: number;
  rewardText: string;
};

export function useMembership(token: string | undefined, activityPage = 1) {
  return useSWR<MembershipCard>(
    token ? `/api/customer/membership/${token}?activityPage=${activityPage}` : null,
    fetcher,
  );
}

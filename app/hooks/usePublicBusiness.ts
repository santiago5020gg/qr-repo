import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";

export type PublicBusiness = {
  logoUrl: string | null;
  name: string;
  primaryColor: string;
  loyaltyProgram: {
    requiredStamps: number;
    rewardText: string;
  } | null;
};

export function usePublicBusiness(token: string | undefined) {
  return useSWR<{ business: PublicBusiness }>(
    token ? `/api/public/business/${token}` : null,
    fetcher,
  );
}

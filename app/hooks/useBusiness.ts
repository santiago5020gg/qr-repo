import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";

export type Business = {
  address: string;
  contactEmail: string;
  id: string;
  instagram: string;
  logoUrl: string | null;
  name: string;
  phoneCountryCode: string;
  phoneNumber: string;
  primaryColor: string;
  registrationToken: string;
  loyaltyProgram: {
    requiredStamps: number;
    rewardText: string;
  } | null;
};

type BusinessPayload = {
  business: Business | null;
};

export function useBusiness() {
  return useSWR<BusinessPayload>("/api/business", fetcher);
}

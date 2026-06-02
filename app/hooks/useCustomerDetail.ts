import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";
import type { CustomerDetail } from "@/server/customers/customerQueryService";

export function useCustomerDetail(membershipId: string | undefined) {
  return useSWR<{ customer: CustomerDetail }>(
    membershipId ? ["/api/owner/customers", membershipId] as const : null,
    ([url, id]: readonly [string, string]) => fetcher(`${url}/${encodeURIComponent(id)}`),
  );
}

import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";
import type { CustomerDetail } from "@/server/customers/customerQueryService";

export function useCustomerDetail(membershipId: string | undefined, activityPage = 1) {
  return useSWR<{ customer: CustomerDetail }>(
    membershipId ? ["/api/owner/customers", membershipId, activityPage] as const : null,
    ([url, id, page]: readonly [string, string, number]) => (
      fetcher(`${url}/${encodeURIComponent(id)}?activityPage=${page}`)
    ),
  );
}

import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";
import type { CustomerListItem } from "@/server/customers/customerQueryService";

export type CustomersPayload = {
  items: CustomerListItem[];
  page: number;
  pageSize: number;
  total: number;
};

export type CustomerFilters = {
  birthDay: string;
  birthMonth: string;
  month: string;
  page: number;
  query: string;
};

export function useCustomers(filters: CustomerFilters) {
  return useSWR<CustomersPayload>(
    ["/api/owner/customers", filters] as const,
    ([url, parameters]: readonly [string, CustomerFilters]) => fetcher(`${url}?${new URLSearchParams({
      birthDay: parameters.birthDay,
      birthMonth: parameters.birthMonth,
      month: parameters.month,
      page: String(parameters.page),
      query: parameters.query,
    })}`),
  );
}

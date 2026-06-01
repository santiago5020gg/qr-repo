import useSWR from "swr";

import { fetcher } from "@/lib/fetcher";

type HealthResponse = {
  status: "ok";
};

export function useHealth() {
  return useSWR<HealthResponse>("/api/health", fetcher);
}

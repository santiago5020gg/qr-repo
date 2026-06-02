import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const { useSWR } = vi.hoisted(() => ({ useSWR: vi.fn() }));

vi.mock("swr", () => ({ default: useSWR }));

import { useCustomerDetail } from "@/hooks/useCustomerDetail";

it("uses the activity page in the SWR key and request URL", async () => {
  useSWR.mockReturnValue({});
  renderHook(() => useCustomerDetail("membership/1", 2));

  const [key, fetchCustomer] = useSWR.mock.calls[0];
  expect(key).toEqual(["/api/owner/customers", "membership/1", 2]);
  expect(fetchCustomer).toBeTypeOf("function");

  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    json: async () => ({ customer: {} }),
    ok: true,
  }));
  await fetchCustomer(key);
  expect(fetch).toHaveBeenCalledWith("/api/owner/customers/membership%2F1?activityPage=2");
});

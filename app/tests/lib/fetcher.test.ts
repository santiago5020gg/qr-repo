import { fetcher } from "@/lib/fetcher";
import { expect, it, vi } from "vitest";

it("throws the API message for failed requests", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Database unavailable" }),
    }),
  );

  await expect(fetcher("/api/health")).rejects.toThrow("Database unavailable");
});

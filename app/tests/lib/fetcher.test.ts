import { fetcher } from "@/lib/fetcher";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("returns JSON for successful requests", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: "ok" }),
    }),
  );

  await expect(fetcher("/api/health")).resolves.toEqual({ status: "ok" });
});

it("rejects successful responses with invalid JSON", async () => {
  const parseError = new SyntaxError("Unexpected end of JSON input");

  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => {
        throw parseError;
      },
    }),
  );

  await expect(fetcher("/api/health")).rejects.toThrow(parseError);
});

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

it("throws an HTTP fallback for failed non-JSON requests", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      statusText: "Bad Gateway",
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    }),
  );

  await expect(fetcher("/api/health")).rejects.toThrow(
    "HTTP 502 Bad Gateway",
  );
});

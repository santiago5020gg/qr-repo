import type { NextApiRequest, NextApiResponse } from "next";
import { beforeEach, expect, it, vi } from "vitest";

const { getPrisma, queryRaw } = vi.hoisted(() => {
  const queryRaw = vi.fn();

  return {
    getPrisma: vi.fn(() => ({
      $queryRaw: queryRaw,
    })),
    queryRaw,
  };
});

vi.mock("@/server/db", () => ({
  getPrisma,
}));

import handler from "@/pages/api/health";

type HealthResponse = { status: "ok" } | { message: string };

function createResponse() {
  const response = {
    setHeader: vi.fn(),
    status: vi.fn(),
    json: vi.fn(),
  };

  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);

  return response as unknown as NextApiResponse<HealthResponse>;
}

beforeEach(() => {
  queryRaw.mockReset();
  getPrisma.mockClear();
});

it("returns ok when the database query succeeds", async () => {
  queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);
  const response = createResponse();

  await handler({ method: "GET" } as NextApiRequest, response);

  expect(getPrisma).toHaveBeenCalledOnce();
  expect(queryRaw).toHaveBeenCalledOnce();
  expect(response.status).toHaveBeenCalledWith(200);
  expect(response.json).toHaveBeenCalledWith({ status: "ok" });
});

it("returns 405 and advertises GET for unsupported methods", async () => {
  const response = createResponse();

  await handler({ method: "POST" } as NextApiRequest, response);

  expect(getPrisma).not.toHaveBeenCalled();
  expect(response.setHeader).toHaveBeenCalledWith("Allow", "GET");
  expect(response.status).toHaveBeenCalledWith(405);
  expect(response.json).toHaveBeenCalledWith({ message: "Method not allowed" });
});

it("returns 503 when the database query fails", async () => {
  queryRaw.mockRejectedValueOnce(new Error("connection refused"));
  const response = createResponse();

  await handler({ method: "GET" } as NextApiRequest, response);

  expect(response.status).toHaveBeenCalledWith(503);
  expect(response.json).toHaveBeenCalledWith({
    message: "Database unavailable",
  });
});

it("returns 503 when database configuration is missing", async () => {
  getPrisma.mockImplementationOnce(() => {
    throw new Error("DATABASE_URL is not configured");
  });
  const response = createResponse();

  await handler({ method: "GET" } as NextApiRequest, response);

  expect(response.status).toHaveBeenCalledWith(503);
  expect(response.json).toHaveBeenCalledWith({
    message: "Database unavailable",
  });
});

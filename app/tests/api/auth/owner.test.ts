import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getPrisma, prisma, hashPassword, rateLimit, verifyPassword } = vi.hoisted(() => {
  const prisma = {
    owner: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
    ownerSession: {
      create: vi.fn(),
      findFirst: vi.fn(),
      deleteMany: vi.fn(),
    },
  };

  return {
    getPrisma: vi.fn(() => prisma),
    prisma,
    hashPassword: vi.fn(async () => "hashed-password"),
    rateLimit: {
      consumeAuthRateLimit: vi.fn(async () => true),
      getClientIp: vi.fn(() => "127.0.0.1"),
    },
    verifyPassword: vi.fn(async () => true),
  };
});

vi.mock("@/server/db", () => ({
  getPrisma,
}));

vi.mock("@/server/auth/password", () => ({
  hashPassword,
  verifyPassword,
}));

vi.mock("@/server/security/rateLimit", () => rateLimit);

import register from "@/pages/api/auth/owner/register";
import login from "@/pages/api/auth/owner/login";
import logout from "@/pages/api/auth/owner/logout";
import me from "@/pages/api/auth/owner/me";

function createResponse() {
  const response = {
    setHeader: vi.fn(),
    status: vi.fn(),
    json: vi.fn(),
    end: vi.fn(),
  };

  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  response.end.mockReturnValue(response);

  return response as unknown as NextApiResponse;
}

function createRequest(
  method: string,
  body?: Record<string, unknown>,
  cookie?: string,
) {
  return {
    method,
    body,
    headers: cookie ? { cookie } : {},
  } as NextApiRequest;
}

beforeEach(() => {
  getPrisma.mockClear();
  hashPassword.mockReset();
  verifyPassword.mockReset();
  prisma.owner.create.mockReset();
  prisma.owner.findUnique.mockReset();
  prisma.ownerSession.create.mockReset();
  prisma.ownerSession.findFirst.mockReset();
  prisma.ownerSession.deleteMany.mockReset();
  rateLimit.consumeAuthRateLimit.mockReset();
  rateLimit.consumeAuthRateLimit.mockResolvedValue(true);
  rateLimit.getClientIp.mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("owner auth register", () => {
  it("creates an owner session and returns owner plus businessConfigured", async () => {
    prisma.owner.create.mockResolvedValueOnce({
      id: "owner_1",
      email: "admin@example.com",
      locale: "es",
    });
    prisma.ownerSession.create.mockResolvedValueOnce({
      id: "session_1",
      tokenHash: "token_hash",
      ownerId: "owner_1",
      expiresAt: new Date("2026-07-01T00:00:00.000Z"),
    });

    const response = createResponse();

    await register(
      createRequest("POST", {
        email: "Admin@Example.com",
        password: "supersecret",
        locale: "es",
      }),
      response,
    );

    expect(prisma.owner.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: "admin@example.com",
          locale: "es",
          passwordHash: "hashed-password",
        }),
      }),
    );
    expect(prisma.ownerSession.create).toHaveBeenCalledOnce();
    expect(response.setHeader).toHaveBeenCalledWith(
      "Set-Cookie",
      expect.stringContaining("owner_session="),
    );
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith({
      owner: {
        id: "owner_1",
        email: "admin@example.com",
        locale: "es",
      },
      businessConfigured: false,
    });
  });

  it("returns 409 when the email already exists", async () => {
    prisma.owner.create.mockRejectedValueOnce({ code: "P2002" });

    const response = createResponse();

    await register(
      createRequest("POST", {
        email: "Admin@Example.com",
        password: "supersecret",
        locale: "es",
      }),
      response,
    );

    expect(response.status).toHaveBeenCalledWith(409);
    expect(response.json).toHaveBeenCalledWith({
      message: "Email already registered",
    });
  });
});

describe("owner auth login", () => {
  it("returns 429 when the login rate limit is exhausted", async () => {
    rateLimit.consumeAuthRateLimit.mockResolvedValueOnce(false);
    const response = createResponse();

    await login(
      createRequest("POST", {
        email: "admin@example.com",
        password: "wrong-password",
      }),
      response,
    );

    expect(response.status).toHaveBeenCalledWith(429);
    expect(prisma.owner.findUnique).not.toHaveBeenCalled();
  });

  it("creates a session for valid credentials", async () => {
    prisma.owner.findUnique.mockResolvedValueOnce({
      id: "owner_1",
      email: "admin@example.com",
      passwordHash: "argon2-hash",
      locale: "en",
      business: null,
    });
    prisma.ownerSession.create.mockResolvedValueOnce({
      id: "session_1",
      tokenHash: "token_hash",
      ownerId: "owner_1",
      expiresAt: new Date("2026-07-01T00:00:00.000Z"),
    });

    const response = createResponse();

    await login(
      createRequest("POST", {
        email: "admin@example.com",
        password: "supersecret",
      }),
      response,
    );

    expect(prisma.owner.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: "admin@example.com" },
      }),
    );
    expect(prisma.ownerSession.create).toHaveBeenCalledOnce();
    expect(response.setHeader).toHaveBeenCalledWith(
      "Set-Cookie",
      expect.stringContaining("owner_session="),
    );
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      owner: {
        id: "owner_1",
        email: "admin@example.com",
        locale: "en",
      },
      businessConfigured: false,
    });
  });

  it("returns 401 for wrong credentials", async () => {
    prisma.owner.findUnique.mockResolvedValueOnce({
      id: "owner_1",
      email: "admin@example.com",
      passwordHash: "argon2-hash",
      locale: "en",
      business: null,
    });
    verifyPassword.mockResolvedValueOnce(false);

    const response = createResponse();

    await login(
      createRequest("POST", {
        email: "admin@example.com",
        password: "wrong-password",
      }),
      response,
    );

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      message: "Invalid email or password",
    });
  });
});

describe("owner auth me and logout", () => {
  it("returns the current owner and businessConfigured", async () => {
    prisma.ownerSession.findFirst.mockResolvedValueOnce({
      id: "session_1",
      tokenHash: "token_hash",
      ownerId: "owner_1",
      expiresAt: new Date("2026-07-01T00:00:00.000Z"),
      owner: {
        id: "owner_1",
        email: "admin@example.com",
        locale: "en",
        business: { id: "business_1" },
      },
    });

    const response = createResponse();

    await me(
      createRequest("GET", undefined, "owner_session=opaque-token"),
      response,
    );

    expect(prisma.ownerSession.findFirst).toHaveBeenCalledOnce();
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      owner: {
        id: "owner_1",
        email: "admin@example.com",
        locale: "en",
      },
      businessConfigured: true,
    });
  });

  it("invalidates the session and clears the cookie on logout", async () => {
    prisma.ownerSession.deleteMany.mockResolvedValueOnce({ count: 1 });

    const response = createResponse();

    await logout(
      createRequest("POST", undefined, "owner_session=opaque-token"),
      response,
    );

    expect(prisma.ownerSession.deleteMany).toHaveBeenCalledWith({
      where: { tokenHash: expect.any(String) },
    });
    expect(response.setHeader).toHaveBeenCalledWith(
      "Set-Cookie",
      expect.stringContaining("owner_session="),
    );
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.end).toHaveBeenCalledOnce();
  });
});

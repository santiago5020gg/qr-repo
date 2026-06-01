# Owner Authentication And Business Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add owner email/password authentication, secure sessions, two-step business onboarding, Vercel Blob logo upload, Instagram validation, and editable settings.

**Architecture:** Owner credentials and sessions are server-owned. API Routes validate requests with Zod and delegate to services. Pages compose containers, while forms remain presentational and reusable between onboarding and settings.

**Tech Stack:** Next.js API Routes, Prisma, PostgreSQL, Argon2, Zod, SWR, Vercel Blob, Testing Library, Vitest

---

## Working Directory

Run commands from `app/`. Application file paths below are relative to `app/`.

## File Map

```text
prisma/schema.prisma                     owner, session, business, program
server/auth/password.ts                  password hashing
server/auth/ownerSession.ts              cookie session lifecycle
server/business/instagram.ts             Instagram validation
server/business/businessService.ts       create and update business
pages/api/auth/owner/*                   register, login, logout, me
pages/api/business/index.ts              get and update owner business
pages/api/business/logo.ts               logo upload
components/auth/*                        owner auth forms
components/business/*                    onboarding and settings forms
containers/auth/*                        auth state and mutations
containers/business/*                    onboarding and settings state
pages/registro.tsx                       owner signup
pages/ingresar.tsx                       owner login
pages/configurar-negocio.tsx             owner onboarding
pages/panel/ajustes.tsx                  protected settings
```

## Task 1: Model Owners, Sessions, Businesses, And Programs

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/*`

- [ ] **Step 1: Extend Prisma schema**

Add models with these essential fields:

```prisma
model Owner {
  id           String         @id @default(cuid())
  email        String         @unique
  passwordHash String
  locale       String         @default("es")
  sessions     OwnerSession[]
  business     Business?
  createdAt    DateTime       @default(now())
}

model OwnerSession {
  id        String   @id @default(cuid())
  tokenHash String   @unique
  ownerId   String
  expiresAt DateTime
  owner     Owner    @relation(fields: [ownerId], references: [id], onDelete: Cascade)
}

model Business {
  id                String          @id @default(cuid())
  ownerId           String          @unique
  name              String
  logoUrl           String?
  primaryColor      String          @default("#6366F1")
  phoneCountryCode  String
  phoneNumber       String
  contactEmail      String
  instagram         String
  address           String
  registrationToken String          @unique
  locale            String          @default("es")
  owner             Owner           @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  loyaltyProgram    LoyaltyProgram?
}

model LoyaltyProgram {
  id            String   @id @default(cuid())
  businessId    String   @unique
  requiredStamps Int
  rewardText    String
  business      Business @relation(fields: [businessId], references: [id], onDelete: Cascade)
}
```

- [ ] **Step 2: Create migration**

Run: `npx prisma migrate dev --name owner_business`

Expected: migration succeeds.

- [ ] **Step 3: Commit**

```powershell
git add prisma
git commit -m "feat: model owners businesses and loyalty programs"
```

## Task 2: Add Instagram Validation

**Files:**
- Create: `server/business/instagram.ts`
- Test: `tests/server/business/instagram.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { normalizeInstagram } from "@/server/business/instagram";

it.each([
  ["@cofeina.pa", "cofeina.pa"],
  ["https://instagram.com/cofeina.pa/", "cofeina.pa"],
])("normalizes %s", (input, expected) => {
  expect(normalizeInstagram(input)).toBe(expected);
});

it("rejects malformed handles", () => {
  expect(() => normalizeInstagram("instagram no valido")).toThrow("Instagram no válido");
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/server/business/instagram.test.ts`

Expected: FAIL because `normalizeInstagram` does not exist.

- [ ] **Step 3: Implement normalization**

Accept `@username` or `instagram.com/username`, strip trailing slash, and validate with:

```ts
const HANDLE = /^[A-Za-z0-9._]{1,30}$/;
```

Throw `new Error("Instagram no válido")` for invalid input.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- tests/server/business/instagram.test.ts
git add server/business tests/server/business
git commit -m "feat: validate instagram profiles"
```

## Task 3: Implement Owner Sessions

**Files:**
- Create: `server/auth/password.ts`
- Create: `server/auth/ownerSession.ts`
- Create: `pages/api/auth/owner/register.ts`
- Create: `pages/api/auth/owner/login.ts`
- Create: `pages/api/auth/owner/logout.ts`
- Create: `pages/api/auth/owner/me.ts`
- Test: `tests/server/auth/password.test.ts`
- Test: `tests/api/auth/owner.test.ts`

- [ ] **Step 1: Write failing password test**

```ts
import { hashPassword, verifyPassword } from "@/server/auth/password";

it("hashes and verifies a password", async () => {
  const hash = await hashPassword("correct horse battery staple");
  expect(hash).not.toContain("correct horse battery staple");
  await expect(verifyPassword(hash, "correct horse battery staple")).resolves.toBe(true);
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/server/auth/password.test.ts`

Expected: FAIL because password helpers do not exist.

- [ ] **Step 3: Implement authentication**

Install `argon2` and `cookie`. Implement password helpers and opaque session cookies named `owner_session`. Store only a SHA-256 token hash. Use `httpOnly`, `secure` in production, `sameSite: "lax"`, and a 30-day expiration.

API behavior:

```text
POST /api/auth/owner/register { email, password, locale }
POST /api/auth/owner/login    { email, password }
POST /api/auth/owner/logout
GET  /api/auth/owner/me
```

- [ ] **Step 4: Add API integration tests**

Cover duplicate email, wrong password, successful cookie creation, and logout invalidation.

- [ ] **Step 5: Verify and commit**

```powershell
npm test -- tests/server/auth tests/api/auth
npm run typecheck
git add server/auth pages/api/auth tests
git commit -m "feat: add owner password authentication"
```

## Task 4: Build Owner Registration And Login Screens

**Files:**
- Create: `components/auth/OwnerRegisterForm.tsx`
- Create: `components/auth/OwnerLoginForm.tsx`
- Create: `containers/auth/OwnerRegisterContainer.tsx`
- Create: `containers/auth/OwnerLoginContainer.tsx`
- Create: `pages/registro.tsx`
- Create: `pages/ingresar.tsx`
- Test: `tests/components/auth/OwnerRegisterForm.test.tsx`

- [ ] **Step 1: Write failing form test**

```tsx
it("disables signup when password confirmation differs", async () => {
  render(<OwnerRegisterForm locale="es" onSubmit={vi.fn()} />);
  await user.type(screen.getByLabelText("Correo electrónico"), "owner@example.com");
  await user.type(screen.getByLabelText("Contraseña"), "12345678");
  await user.type(screen.getByLabelText("Confirmar contraseña"), "87654321");
  expect(screen.getByRole("button", { name: "Crear cuenta" })).toBeDisabled();
});
```

- [ ] **Step 2: Implement forms and containers**

Submit registration to `/api/auth/owner/register`, login to `/api/auth/owner/login`, and redirect authenticated owners without a business to `/configurar-negocio`.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/components/auth
npm run typecheck
git add components/auth containers/auth pages/registro.tsx pages/ingresar.tsx tests/components/auth
git commit -m "feat: add owner registration and login screens"
```

## Task 5: Add Business Creation, Logo Upload, And Settings

**Files:**
- Create: `server/business/businessSchemas.ts`
- Create: `server/business/businessService.ts`
- Create: `pages/api/business/index.ts`
- Create: `pages/api/business/logo.ts`
- Create: `hooks/useBusiness.ts`
- Create: `components/business/BusinessIdentityStep.tsx`
- Create: `components/business/BusinessProgramStep.tsx`
- Create: `components/business/BusinessSettingsForm.tsx`
- Create: `containers/business/BusinessOnboardingContainer.tsx`
- Create: `containers/business/BusinessSettingsContainer.tsx`
- Create: `pages/configurar-negocio.tsx`
- Create: `pages/panel/ajustes.tsx`
- Test: `tests/components/business/BusinessProgramStep.test.tsx`
- Test: `tests/api/business.test.ts`

- [ ] **Step 1: Write failing Instagram UI test**

```tsx
it("shows the Instagram error and disables create business", async () => {
  render(<BusinessProgramStep initialValues={validValues} onSubmit={vi.fn()} />);
  await user.clear(screen.getByLabelText("Instagram"));
  await user.type(screen.getByLabelText("Instagram"), "perfil invalido");
  expect(screen.getByText("Instagram no válido")).toBeVisible();
  expect(screen.getByRole("button", { name: "Crear negocio" })).toBeDisabled();
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/components/business/BusinessProgramStep.test.tsx`

Expected: FAIL because the form does not exist.

- [ ] **Step 3: Implement service and API**

Create and update businesses through `businessService`. Generate `registrationToken` with `crypto.randomBytes(32).toString("base64url")`. Validate `requiredStamps` as an integer from `2` through `20`.

Install `@vercel/blob`. Make `/api/business/logo` accept image uploads only, enforce a 2 MB limit, upload with `put(pathname, file, { access: "public" })`, and return `{ url }`. Public access is intentional because logos render directly in public registration and card screens.

- [ ] **Step 4: Implement onboarding and settings UI**

Use a two-step onboarding container. Reuse field components in settings. `useBusiness()` reads `/api/business` through SWR and calls `mutate()` after updates.

- [ ] **Step 5: Verify and commit**

```powershell
npm test -- tests/components/business tests/api/business.test.ts
npm run lint
npm run typecheck
npm run build
git add server/business pages/api/business hooks components/business containers/business pages/configurar-negocio.tsx pages/panel tests
git commit -m "feat: add business onboarding and settings"
```

## Completion Check

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: owner signup, login, onboarding, logo upload, Instagram validation, and settings work end-to-end against PostgreSQL.

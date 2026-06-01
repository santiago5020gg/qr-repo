# End To End Verification And Vercel Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harden the complete application with seed data, end-to-end coverage, responsive checks, security controls, deployment documentation, and Vercel configuration.

**Architecture:** This plan verifies the integrated modular monolith rather than adding new product scope. Production configuration remains environment-driven. Test fixtures use deterministic seed data and a mailbox adapter so E2E tests can retrieve OTP codes without weakening production behavior.

**Tech Stack:** Playwright, Prisma, PostgreSQL, Next.js, Vercel, Resend, Vercel Blob

---

## Working Directory

Run commands from `app/`. Application file paths below are relative to `app/`. In Vercel, set Root Directory to `app`.

## File Map

```text
prisma/seed.ts                          deterministic local and E2E data
server/email/emailService.ts            test mailbox adapter
server/security/rateLimit.ts            OTP and login throttling
tests/e2e/*                             browser workflows
playwright.config.ts                    E2E configuration
vercel.json                             deployment commands
docs/deployment.md                      environment and release guide
.env.example                            complete environment contract
README.md                               local setup and scripts
```

## Task 1: Add Deterministic Seed And E2E Mailbox

**Files:**
- Create: `prisma/seed.ts`
- Modify: `package.json`
- Modify: `server/email/emailService.ts`
- Create: `pages/api/test/mailbox.ts`
- Test: `tests/server/email/testMailbox.test.ts`

- [ ] **Step 1: Write failing mailbox test**

```ts
it("exposes OTP only when E2E mailbox mode is enabled", async () => {
  process.env.E2E_MAILBOX_ENABLED = "true";
  await sendOtpEmail(customer, "123456");
  expect(readLatestOtp(customer.email)).toBe("123456");
});
```

- [ ] **Step 2: Implement test-only mailbox**

Add an in-memory mailbox adapter enabled only when `E2E_MAILBOX_ENABLED === "true"` and `NODE_ENV !== "production"`. Make `/api/test/mailbox?email=` return `404` unless both conditions are satisfied.

Seed one owner, one configured business, and one customer membership with a known active cycle.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/server/email/testMailbox.test.ts
npx prisma db seed
git add prisma package.json server/email pages/api/test tests/server/email
git commit -m "test: add deterministic seed and e2e mailbox"
```

## Task 2: Add Login And OTP Rate Limits

**Files:**
- Create: `server/security/rateLimit.ts`
- Modify: `pages/api/auth/owner/login.ts`
- Modify: `pages/api/auth/customer/request-otp.ts`
- Test: `tests/server/security/rateLimit.test.ts`

- [ ] **Step 1: Write failing limiter test**

```ts
it("blocks the sixth OTP request within ten minutes", async () => {
  for (let count = 0; count < 5; count += 1) {
    expect(await limiter.consume("otp:client@example.com", now)).toBe(true);
  }
  expect(await limiter.consume("otp:client@example.com", now)).toBe(false);
});
```

- [ ] **Step 2: Implement limiter**

Implement a PostgreSQL-backed fixed-window limiter so Vercel instances share state. Add a Prisma `RateLimitBucket` model keyed by action and identity. Enforce:

```prisma
model RateLimitBucket {
  id          String   @id @default(cuid())
  key         String   @unique
  count       Int
  windowEndsAt DateTime
  updatedAt   DateTime @updatedAt
}
```

Enforce:

```text
Owner login: 10 attempts per 15 minutes per normalized email and IP.
OTP request: 5 requests per 10 minutes per normalized email and IP.
```

- [ ] **Step 3: Migrate, verify, and commit**

```powershell
npx prisma migrate dev --name rate_limit_buckets
npm test -- tests/server/security/rateLimit.test.ts
git add prisma server/security pages/api/auth tests/server/security
git commit -m "feat: rate limit authentication endpoints"
```

## Task 3: Add Critical Playwright Workflows

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/owner-onboarding.spec.ts`
- Create: `tests/e2e/customer-registration.spec.ts`
- Create: `tests/e2e/stamp-cycle.spec.ts`
- Create: `tests/e2e/settings-locales.spec.ts`

- [ ] **Step 1: Configure Playwright**

Start the application with:

```ts
webServer: {
  command: "npm run dev",
  url: "http://127.0.0.1:3000",
  reuseExistingServer: !process.env.CI,
}
```

- [ ] **Step 2: Add owner onboarding workflow**

Test registration, login cookie, two onboarding steps, invalid Instagram blocking, valid creation, and dashboard redirect.

- [ ] **Step 3: Add customer workflow**

Test QR registration URL, reward summary, required email, three birth dropdowns, Law 81 consent gating, OTP retrieval from the E2E mailbox, and card display.

- [ ] **Step 4: Add stamp workflow**

Test manual lookup fallback, tap-to-add stamps, confirmed removal, final stamp reward record, email record, and fresh zero-stamp cycle.

- [ ] **Step 5: Add locale and settings workflow**

Test Spanish-English switching, persistence after navigation, business settings updates, and invalid Instagram blocking.

- [ ] **Step 6: Run and commit**

```powershell
npx playwright install chromium
npm run test:e2e
git add playwright.config.ts tests/e2e
git commit -m "test: cover critical loyalty workflows end to end"
```

## Task 4: Add Responsive Browser Checks

**Files:**
- Create: `tests/e2e/responsive.spec.ts`

- [ ] **Step 1: Add viewport coverage**

Use Playwright viewports:

```ts
const viewports = {
  mobile: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 1000 },
};
```

At each width verify landing, onboarding, dashboard, QR page, scanner fallback, customers, settings, registration, and card have no horizontal overflow and expose their primary action.

- [ ] **Step 2: Run and commit**

```powershell
npm run test:e2e -- tests/e2e/responsive.spec.ts
git add tests/e2e/responsive.spec.ts
git commit -m "test: verify responsive loyalty screens"
```

## Task 5: Document And Configure Vercel Deployment

**Files:**
- Modify: `.env.example`
- Create: `vercel.json`
- Create: `docs/deployment.md`
- Modify: `README.md`

- [ ] **Step 1: Complete environment contract**

Document:

```dotenv
DATABASE_URL=""
NEXT_PUBLIC_APP_URL=""
OWNER_SESSION_SECRET=""
CUSTOMER_SESSION_SECRET=""
OTP_SECRET=""
RESEND_API_KEY=""
EMAIL_FROM=""
BLOB_READ_WRITE_TOKEN=""
E2E_MAILBOX_ENABLED="false"
```

- [ ] **Step 2: Add deployment configuration**

Create `vercel.json`:

```json
{
  "buildCommand": "npx prisma generate && npm run build"
}
```

Document Vercel Root Directory `app`, managed PostgreSQL provisioning, Prisma migration execution with `npx prisma migrate deploy`, Resend sender verification, Vercel Blob token configuration, environment separation, and post-deploy smoke checks.

- [ ] **Step 3: Verify production build**

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Expected: all commands exit `0`.

- [ ] **Step 4: Commit**

```powershell
git add .env.example vercel.json docs/deployment.md README.md
git commit -m "docs: add vercel deployment guide"
```

## Task 6: Run Final Release Verification

**Files:**
- No file changes expected

- [ ] **Step 1: Reset and migrate the verification database**

Run against a disposable verification database:

```powershell
npx prisma migrate deploy
npx prisma db seed
```

Expected: migration and seed succeed.

- [ ] **Step 2: Run the complete release gate**

```powershell
npm test
npm run lint
npm run typecheck
npm run build
npm run test:e2e
git status --short
```

Expected: tests, lint, typecheck, build, and E2E pass. `git status --short` is empty.

- [ ] **Step 3: Record the release baseline**

```powershell
git log --oneline --decorate -12
```

Expected: recent commits show foundation, owner, customer, stamps, dashboard, tests, and deployment documentation.

## Completion Check

The application is ready for Vercel deployment when the complete release gate passes against a disposable PostgreSQL database and production environment variables are configured.

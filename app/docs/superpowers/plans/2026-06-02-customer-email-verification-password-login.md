# Customer Email Verification and Password Login Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver first-registration email verification with a four-digit OTP, global customer password setup, business-specific customer login, reliable Resend failure handling, OTP resend, and complete customer card progress.

**Architecture:** Keep `Customer` as the global account and `Membership` as the business-specific card. Reuse the existing OTP, Argon2, customer-session, and stamp-progress services; add narrow Pages Router APIs and containers for each transition so OTP verification, password setup, and password login remain independently testable.

**Tech Stack:** Next.js 16.2.6 Pages Router, React 19, TypeScript, Prisma 7, PostgreSQL, Zod, Argon2, Resend, Vitest, Testing Library, Playwright.

---

## File Structure

- Modify `prisma/schema.prisma` and create `prisma/migrations/20260602000100_customer_email_verification_password/migration.sql` for nullable customer verification and password fields plus single-use password setup grants.
- Modify `server/otp/otpService.ts` for four-digit OTP generation.
- Modify `server/email/emailService.ts` for resolved Resend error detection.
- Modify `server/customer/customerService.ts` so registration reports the customer's account-completion state.
- Modify `pages/api/public/register/[token].ts` so first registration sends OTP while existing completed accounts proceed to business login.
- Modify `pages/api/auth/customer/verify-otp.ts` so successful OTP verification marks the email verified and creates a customer session.
- Create `server/customer/customerPasswordSetupGrant.ts` so successful OTP verification issues a short-lived HTTP-only grant and password setup consumes it before creating a regular session.
- Create `pages/api/auth/customer/set-password.ts`, `components/customer/CustomerPasswordSetupForm.tsx`, `containers/customer/CustomerPasswordSetupContainer.tsx`, and `pages/cliente/crear-contrasena.tsx` for authenticated password setup.
- Create `pages/api/auth/customer/login/[token].ts`, `components/customer/CustomerLoginForm.tsx`, `containers/customer/CustomerLoginContainer.tsx`, and `pages/negocio/[token]/cliente/iniciar-sesion.tsx` for business-specific password login.
- Modify `components/customer/OtpVerificationForm.tsx` and `containers/customer/OtpVerificationContainer.tsx` for four-digit input and OTP resend.
- Modify `server/stamps/stampService.ts`, `pages/api/customer/membership/[token].ts`, and `components/customer/DigitalStampCard.tsx` for total and remaining visits.
- Modify focused unit, API, component, and E2E tests alongside each production change.

## Task 1: Read Pages Router Guides and Add Customer Account Fields

**Files:**
- Read: `node_modules/next/dist/docs/`
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20260602000100_customer_email_verification_password/migration.sql`
- Test: generated Prisma client via `npx prisma generate`

- [ ] **Step 1: Locate and read the local Pages Router routing and API route guides**

Run:

```powershell
rg --files node_modules/next/dist/docs | rg "pages|api-routes|dynamic-routes|routing"
```

Read the matched Pages Router files that cover dynamic pages and API routes before creating route files. Confirm that this repository uses `pages/` and `pages/api/`, not App Router conventions.

- [ ] **Step 2: Add nullable account-completion fields to Prisma schema**

Add these fields to `Customer` after `consentedAt`:

```prisma
  emailVerifiedAt  DateTime?
  passwordHash     String?
```

Add a `CustomerPasswordSetupGrant` model with a unique SHA-256 `tokenHash`, `membershipId`, `expiresAt`, nullable `usedAt`, and a relation to `Membership`. Derive the customer through the membership so the grant cannot reference mismatched customer and membership records.

- [ ] **Step 3: Create the tracked migration**

Create `prisma/migrations/20260602000100_customer_email_verification_password/migration.sql`:

```sql
ALTER TABLE "Customer"
ADD COLUMN "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN "passwordHash" TEXT;

CREATE TABLE "CustomerPasswordSetupGrant" (
  "id" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "membershipId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  CONSTRAINT "CustomerPasswordSetupGrant_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CustomerPasswordSetupGrant_tokenHash_key"
ON "CustomerPasswordSetupGrant"("tokenHash");

ALTER TABLE "CustomerPasswordSetupGrant"
ADD CONSTRAINT "CustomerPasswordSetupGrant_membershipId_fkey"
FOREIGN KEY ("membershipId") REFERENCES "Membership"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

- [ ] **Step 4: Regenerate the Prisma client**

Run:

```powershell
npx prisma generate
```

Expected: Prisma client generation completes successfully and `generated/prisma/` reflects the two nullable fields.

- [ ] **Step 5: Commit**

```powershell
git add prisma/schema.prisma prisma/migrations/20260602000100_customer_email_verification_password generated/prisma
git commit -m "feat: add customer account verification fields"
```

## Task 2: Generate Four-Digit OTP Codes

**Files:**
- Modify: `server/otp/otpService.ts`
- Modify: `tests/server/otp/otpService.test.ts`

- [ ] **Step 1: Change the OTP service test to require four digits**

In `tests/server/otp/otpService.test.ts`, change the issuance test to:

```ts
it("issues a normalized four-digit OTP that expires after ten minutes", async () => {
  prisma.otpChallenge.create.mockImplementationOnce(({ data }) => ({
    id: "otp_1",
    ...data,
  }));

  const challenge = await issueOtp(prisma as never, " CLIENT@Example.com ", now);

  expect(challenge.code).toMatch(/^\d{4}$/);
  expect(prisma.otpChallenge.create).toHaveBeenCalledWith({
    data: expect.objectContaining({
      email: "client@example.com",
      expiresAt: new Date("2026-06-02T12:10:00.000Z"),
    }),
  });
  expect(prisma.otpChallenge.create.mock.calls[0][0].data.codeHash).not.toBe(
    challenge.code,
  );
});
```

Update valid fixture codes from `"123456"` to `"1234"` and invalid fixture codes from `"000000"` to `"0000"` in the same file.

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
npm test -- tests/server/otp/otpService.test.ts
```

Expected: FAIL because `issueOtp()` still returns six digits.

- [ ] **Step 3: Implement four-digit generation**

In `server/otp/otpService.ts`, replace the random range:

```ts
const code = String(randomInt(1000, 10000));
```

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run:

```powershell
npm test -- tests/server/otp/otpService.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add server/otp/otpService.ts tests/server/otp/otpService.test.ts
git commit -m "feat: issue four digit customer OTP codes"
```

## Task 3: Treat Resend Resolved Errors as Failed Delivery

**Files:**
- Modify: `server/email/emailService.ts`
- Modify: `tests/server/email/emailService.test.ts`
- Modify: `tests/server/email/testMailbox.test.ts`

- [ ] **Step 1: Add the failing provider-response test**

Add to `tests/server/email/emailService.test.ts`:

```ts
it("records a failed OTP email when Resend resolves with an error", async () => {
  resend.emails.send.mockResolvedValue({
    data: null,
    error: { message: "sender domain is not verified" },
  });

  await expect(
    sendOtpEmail(prisma as never, resend as never, customer, "1234"),
  ).rejects.toThrow("sender domain is not verified");
  expect(prisma.notification.update).toHaveBeenCalledWith({
    where: { id: "notification_1" },
    data: {
      error: "sender domain is not verified",
      status: "FAILED",
    },
  });
});
```

Change OTP examples in both email test files from `"123456"` to `"1234"`.

- [ ] **Step 2: Run the email tests and confirm RED**

Run:

```powershell
npm test -- tests/server/email/emailService.test.ts tests/server/email/testMailbox.test.ts
```

Expected: FAIL because a resolved `{ error }` response is currently recorded as `SENT`.

- [ ] **Step 3: Add a narrow Resend response guard**

In `server/email/emailService.ts`, add:

```ts
type EmailSendResult = {
  error?: {
    message?: string;
  } | null;
};

function assertEmailAccepted(result: unknown) {
  const error = (result as EmailSendResult | null)?.error;
  if (error) {
    throw new Error(error.message ?? "Email provider rejected request");
  }
}
```

Then change the provider call inside `sendEmail()`:

```ts
const result = await emailClient.emails.send({
  from: getEmailFrom(),
  html: template.html,
  subject: template.subject,
  to: customer.email,
});
assertEmailAccepted(result);
```

- [ ] **Step 4: Run the email tests and confirm GREEN**

Run:

```powershell
npm test -- tests/server/email/emailService.test.ts tests/server/email/testMailbox.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add server/email/emailService.ts tests/server/email/emailService.test.ts tests/server/email/testMailbox.test.ts
git commit -m "fix: surface rejected Resend email responses"
```

## Task 4: Branch Registration by Global Customer Account State

**Files:**
- Modify: `server/customer/customerService.ts`
- Modify: `pages/api/public/register/[token].ts`
- Modify: `containers/customer/CustomerRegistrationContainer.tsx`
- Modify: `tests/server/customer/customerService.test.ts`
- Modify: `tests/api/customerRegistration.test.ts`

- [ ] **Step 1: Add failing API tests for first registration and an existing completed account**

In `tests/api/customerRegistration.test.ts`, use four-digit fixtures and assert explicit flows:

```ts
it("sends an OTP for an account that still needs email verification", async () => {
  customerService.registerCustomer.mockResolvedValue({
    customer: {
      email: "client@example.com",
      emailVerifiedAt: null,
      id: "customer_1",
      passwordHash: null,
    },
    membership: { qrToken: "membership-token" },
  });
  otpService.issueOtp.mockResolvedValue({ code: "1234", id: "otp_1" });

  const response = createResponse();
  await registerHandler(createRequest(validCustomer), response);

  expect(emailService.sendOtpEmail).toHaveBeenCalled();
  expect(response.json).toHaveBeenCalledWith({
    challengeId: "otp_1",
    email: "client@example.com",
    flow: "VERIFY_EMAIL",
    membershipToken: "membership-token",
  });
});

it("sends an existing completed account to business login without an OTP", async () => {
  customerService.registerCustomer.mockResolvedValue({
    customer: {
      email: "client@example.com",
      emailVerifiedAt: new Date("2026-06-02T12:00:00.000Z"),
      id: "customer_1",
      passwordHash: "hash",
    },
    membership: { qrToken: "membership-token" },
  });

  const response = createResponse();
  await registerHandler(createRequest(validCustomer), response);

  expect(otpService.issueOtp).not.toHaveBeenCalled();
  expect(emailService.sendOtpEmail).not.toHaveBeenCalled();
  expect(response.json).toHaveBeenCalledWith({
    flow: "LOGIN",
  });
});
```

- [ ] **Step 2: Run the registration API tests and confirm RED**

Run:

```powershell
npm test -- tests/api/customerRegistration.test.ts
```

Expected: FAIL because the API always issues OTP and does not return `flow`.

- [ ] **Step 3: Return the customer completion fields from the registration service and branch the API**

Keep the existing upsert and membership creation in `server/customer/customerService.ts`. In `pages/api/public/register/[token].ts`, branch after `registerCustomer()`:

```ts
if (customer.emailVerifiedAt && customer.passwordHash) {
  return response.status(200).json({ flow: "LOGIN" });
}

const challenge = await issueOtp(prisma, customer.email);
await sendOtpEmail(prisma, createEmailClient(), customer, challenge.code);
return response.status(201).json({
  challengeId: challenge.id,
  email: customer.email,
  flow: "VERIFY_EMAIL",
  membershipToken: membership.qrToken,
});
```

- [ ] **Step 4: Route the registration container according to `flow`**

In `containers/customer/CustomerRegistrationContainer.tsx`, parse:

```ts
type RegistrationResponse = {
  challengeId?: string;
  email?: string;
  flow?: "LOGIN" | "VERIFY_EMAIL";
  membershipToken?: string;
  message?: string;
};
```

After a successful response:

```ts
if (payload.flow === "LOGIN") {
  await router.push(`/negocio/${token}/cliente/iniciar-sesion`);
  return;
}
if (!payload.challengeId || !payload.email || !payload.membershipToken) {
  throw new Error(payload.message ?? "No se pudo completar el registro");
}
await router.push({
  pathname: "/cliente/verificar",
  query: {
    challengeId: payload.challengeId,
    email: payload.email,
    locale: values.locale,
    membershipToken: payload.membershipToken,
  },
});
```

- [ ] **Step 5: Run service and API tests and confirm GREEN**

Run:

```powershell
npm test -- tests/server/customer/customerService.test.ts tests/api/customerRegistration.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add server/customer/customerService.ts pages/api/public/register/[token].ts containers/customer/CustomerRegistrationContainer.tsx tests/server/customer/customerService.test.ts tests/api/customerRegistration.test.ts
git commit -m "feat: branch customer registration by account state"
```

## Task 5: Verify Email and Require Password Setup

**Files:**
- Modify: `pages/api/auth/customer/verify-otp.ts`
- Create: `pages/api/auth/customer/set-password.ts`
- Create: `components/customer/CustomerPasswordSetupForm.tsx`
- Create: `containers/customer/CustomerPasswordSetupContainer.tsx`
- Create: `pages/cliente/crear-contrasena.tsx`
- Modify: `containers/customer/OtpVerificationContainer.tsx`
- Create: `server/customer/customerPasswordSetupGrant.ts`
- Create: `tests/server/customer/customerPasswordSetupGrant.test.ts`
- Create: `tests/api/auth/customerVerifyOtp.test.ts`
- Create: `tests/api/auth/customerSetPassword.test.ts`
- Modify: `tests/api/customerMembership.test.ts`
- Create: `tests/components/customer/CustomerPasswordSetupForm.test.tsx`

- [ ] **Step 1: Add failing API tests for verified email and authenticated password setup**

Create `tests/api/auth/customerVerifyOtp.test.ts` with mocks for `verifyOtp`, `getPrisma`, and password setup grants. Assert that successful verification performs:

```ts
expect(prisma.customer.update).toHaveBeenCalledWith({
  where: { id: "customer_1" },
  data: { emailVerifiedAt: expect.any(Date) },
});
expect(createCustomerPasswordSetupGrant).toHaveBeenCalledWith(
  prisma,
  "customer_1",
  "membership_1",
);
expect(response.json).toHaveBeenCalledWith({
  membershipToken: "membership-token",
  requiresPassword: true,
});
```

Create `tests/api/auth/customerSetPassword.test.ts` and assert:

```ts
expect(hashPassword).toHaveBeenCalledWith("Client123!");
expect(prisma.customer.update).toHaveBeenCalledWith({
  where: { id: "customer_1" },
  data: { passwordHash: "password-hash" },
});
expect(response.json).toHaveBeenCalledWith({
  membershipToken: "membership-token",
});
```

Also assert `401` when no valid password setup grant exists, `404` when the requested membership does not match the grant, and `409` when the customer already has a password.

- [ ] **Step 2: Run new API tests and confirm RED**

Run:

```powershell
npm test -- tests/api/auth/customerVerifyOtp.test.ts tests/api/auth/customerSetPassword.test.ts tests/server/customer/customerPasswordSetupGrant.test.ts
```

Expected: FAIL because verification does not issue a setup grant and the grant service and password API do not exist.

- [ ] **Step 3: Update OTP verification**

Change `code` validation in `pages/api/auth/customer/verify-otp.ts`:

```ts
code: z.string().regex(/^\d{4}$/),
```

After finding the membership, add:

```ts
await prisma.customer.update({
  where: { id: customer.id },
  data: { emailVerifiedAt: new Date() },
});
```

Issue the setup grant, serialize its dedicated cookie, and return:

```ts
return response.status(200).json({
  membershipToken: membership.qrToken,
  requiresPassword: !customer.passwordHash,
});
```

- [ ] **Step 4: Create the temporary password setup grant service**

Create `server/customer/customerPasswordSetupGrant.ts`. Store only a SHA-256 token hash, serialize an HTTP-only `customer_password_setup` cookie with a short max age, require an unexpired unused grant, and expose a consume function that sets `usedAt`.

- [ ] **Step 5: Create the grant-authorized password API**

Create `pages/api/auth/customer/set-password.ts` with:

```ts
import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

import { hashPassword } from "@/server/auth/password";
import { createCustomerSession, serializeCustomerSessionCookie } from "@/server/customer/customerSession";
import {
  consumeCustomerPasswordSetupGrant,
  readCustomerPasswordSetupToken,
  requireCustomerPasswordSetupGrant,
  serializeClearedCustomerPasswordSetupCookie,
} from "@/server/customer/customerPasswordSetupGrant";
import { getPrisma } from "@/server/db";

const schema = z.object({
  membershipToken: z.string().min(1),
  password: z.string().min(8),
});

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ message: "Invalid request body" });

  const prisma = getPrisma();
  const grant = await requireCustomerPasswordSetupGrant(prisma, readCustomerPasswordSetupToken(request));
  if (!grant) return response.status(401).json({ message: "Not authenticated" });
  if (grant.customer.passwordHash) return response.status(409).json({ message: "Password already configured" });
  const membership = await prisma.membership.findFirst({
    where: { id: grant.membershipId, customerId: grant.customer.id, qrToken: parsed.data.membershipToken },
  });
  if (!membership) return response.status(404).json({ message: "Tarjeta no encontrada" });
  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.customer.update({
    where: { id: grant.customer.id },
    data: { passwordHash },
  });
  await consumeCustomerPasswordSetupGrant(prisma, grant.id);
  const session = await createCustomerSession(prisma, grant.customer.id);
  response.setHeader("Set-Cookie", [
    serializeCustomerSessionCookie(session.token),
    serializeClearedCustomerPasswordSetupCookie(),
  ]);
  return response.status(200).json({ membershipToken: membership.qrToken });
}
```

- [ ] **Step 6: Add password setup UI**

Create `components/customer/CustomerPasswordSetupForm.tsx` with two password fields, localized labels, minimum length `8`, matching-password validation, and `onSubmit(password)`.

Create `containers/customer/CustomerPasswordSetupContainer.tsx` that reads `membershipToken`, posts `{ membershipToken, password }` to `/api/auth/customer/set-password`, and pushes `/cliente/tarjeta/${membershipToken}` after success.

Create `pages/cliente/crear-contrasena.tsx`:

```tsx
import { CustomerPasswordSetupContainer } from "@/containers/customer/CustomerPasswordSetupContainer";

export default function CustomerPasswordSetupPage() {
  return <main className="min-h-screen bg-slate-100 px-4 py-8"><CustomerPasswordSetupContainer /></main>;
}
```

- [ ] **Step 7: Route verified first registrations to password setup**

In `containers/customer/OtpVerificationContainer.tsx`, parse `requiresPassword` and replace the successful redirect with:

```ts
if (payload.requiresPassword) {
  await router.push({
    pathname: "/cliente/crear-contrasena",
    query: { membershipToken: payload.membershipToken },
  });
  return;
}
await router.push(`/cliente/tarjeta/${payload.membershipToken}`);
```

- [ ] **Step 8: Run focused tests and confirm GREEN**

Run:

```powershell
npm test -- tests/api/auth/customerVerifyOtp.test.ts tests/api/auth/customerSetPassword.test.ts tests/server/customer/customerPasswordSetupGrant.test.ts tests/components/customer/CustomerPasswordSetupForm.test.tsx
```

Expected: PASS.

- [ ] **Step 9: Commit**

```powershell
git add pages/api/auth/customer/verify-otp.ts pages/api/auth/customer/set-password.ts components/customer/CustomerPasswordSetupForm.tsx containers/customer/CustomerPasswordSetupContainer.tsx pages/cliente/crear-contrasena.tsx containers/customer/OtpVerificationContainer.tsx server/customer/customerPasswordSetupGrant.ts tests/api/auth/customerVerifyOtp.test.ts tests/api/auth/customerSetPassword.test.ts tests/server/customer/customerPasswordSetupGrant.test.ts tests/components/customer/CustomerPasswordSetupForm.test.tsx
git commit -m "feat: require customer password after OTP verification"
```

## Task 6: Add Business-Specific Customer Login

**Files:**
- Create: `pages/api/auth/customer/login/[token].ts`
- Create: `components/customer/CustomerLoginForm.tsx`
- Create: `containers/customer/CustomerLoginContainer.tsx`
- Create: `pages/negocio/[token]/cliente/iniciar-sesion.tsx`
- Create: `tests/api/auth/customerLogin.test.ts`
- Create: `tests/components/customer/CustomerLoginForm.test.tsx`

- [ ] **Step 1: Add failing login API tests**

Create `tests/api/auth/customerLogin.test.ts` with mocks for Prisma, `verifyPassword`, rate limiting, and session creation. Cover:

```ts
it("creates a session for verified credentials scoped to the business", async () => {
  prisma.business.findUnique.mockResolvedValue({ id: "business_1" });
  prisma.customer.findUnique.mockResolvedValue({
    emailVerifiedAt: new Date(),
    id: "customer_1",
    passwordHash: "hash",
  });
  prisma.membership.findUnique.mockResolvedValue({ qrToken: "membership-token" });
  verifyPassword.mockResolvedValue(true);

  await handler(createRequest(), response);

  expect(prisma.membership.findUnique).toHaveBeenCalledWith({
    where: {
      customerId_businessId: {
        businessId: "business_1",
        customerId: "customer_1",
      },
    },
    select: { qrToken: true },
  });
  expect(response.json).toHaveBeenCalledWith({ membershipToken: "membership-token" });
});
```

Also test `401` with the same `{ message: "Correo o contraseña inválidos" }` for an unknown customer, unverified customer, missing membership, and invalid password; test `429` when the login rate limit is exhausted.

- [ ] **Step 2: Run login API tests and confirm RED**

Run:

```powershell
npm test -- tests/api/auth/customerLogin.test.ts
```

Expected: FAIL because the dynamic login API does not exist.

- [ ] **Step 3: Create the login API**

Create `pages/api/auth/customer/login/[token].ts` following `pages/api/auth/owner/login.ts`. Use:

```ts
const schema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1),
});
```

Load the business by `registrationToken`, load the customer by email, require `emailVerifiedAt` and `passwordHash`, verify the password, load the unique membership, create the customer session cookie, and return `{ membershipToken }`. Return the same `401` body for every credential mismatch.

- [ ] **Step 4: Add the login form, container, and dynamic page**

Create `components/customer/CustomerLoginForm.tsx` using the owner login form's email validation pattern, localized labels, and `onSubmit({ email, password })`.

Create `containers/customer/CustomerLoginContainer.tsx` that reads the business token from the router, posts to `/api/auth/customer/login/${token}`, and pushes `/cliente/tarjeta/${membershipToken}`.

Create `pages/negocio/[token]/cliente/iniciar-sesion.tsx`:

```tsx
import { CustomerLoginContainer } from "@/containers/customer/CustomerLoginContainer";

export default function CustomerLoginPage() {
  return <main className="min-h-screen bg-slate-100 px-4 py-8"><CustomerLoginContainer /></main>;
}
```

- [ ] **Step 5: Add form tests and run focused tests**

In `tests/components/customer/CustomerLoginForm.test.tsx`, assert invalid emails disable submission, valid email plus password submits normalized values, and API error text remains visible.

Run:

```powershell
npm test -- tests/api/auth/customerLogin.test.ts tests/components/customer/CustomerLoginForm.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add pages/api/auth/customer/login/[token].ts components/customer/CustomerLoginForm.tsx containers/customer/CustomerLoginContainer.tsx pages/negocio/[token]/cliente/iniciar-sesion.tsx tests/api/auth/customerLogin.test.ts tests/components/customer/CustomerLoginForm.test.tsx
git commit -m "feat: add business scoped customer password login"
```

## Task 7: Add Four-Digit OTP Form and Resend

**Files:**
- Modify: `components/customer/OtpVerificationForm.tsx`
- Modify: `containers/customer/OtpVerificationContainer.tsx`
- Modify: `pages/api/auth/customer/request-otp.ts`
- Create: `tests/components/customer/OtpVerificationForm.test.tsx`
- Modify: `tests/api/auth/customerRequestOtp.test.ts`

- [ ] **Step 1: Add failing form tests**

Create `tests/components/customer/OtpVerificationForm.test.tsx`:

```tsx
it("submits a four-digit OTP and offers resend", async () => {
  const onSubmit = vi.fn();
  const onResend = vi.fn();
  render(<OtpVerificationForm locale="es" onResend={onResend} onSubmit={onSubmit} />);

  await userEvent.type(screen.getByLabelText("Código OTP"), "1234");
  await userEvent.click(screen.getByRole("button", { name: "Verificar correo" }));
  await userEvent.click(screen.getByRole("button", { name: "Reenviar código" }));

  expect(onSubmit).toHaveBeenCalledWith("1234");
  expect(onResend).toHaveBeenCalledOnce();
  expect(screen.getByText(/cuatro dígitos/)).toBeVisible();
});
```

- [ ] **Step 2: Add failing resend API test**

In `tests/api/auth/customerRequestOtp.test.ts`, assert:

```ts
it("issues and emails a replacement OTP", async () => {
  prisma.customer.findUnique.mockResolvedValue({ email: "client@example.com" });
  otpService.issueOtp.mockResolvedValue({ code: "1234", id: "otp_2" });

  await requestOtp(createRequest(), response);

  expect(emailService.sendOtpEmail).toHaveBeenCalled();
  expect(response.json).toHaveBeenCalledWith({ challengeId: "otp_2" });
});
```

- [ ] **Step 3: Run focused tests and confirm RED**

Run:

```powershell
npm test -- tests/components/customer/OtpVerificationForm.test.tsx tests/api/auth/customerRequestOtp.test.ts
```

Expected: FAIL because the form requires six digits and has no resend action.

- [ ] **Step 4: Update OTP form**

Add `onResend` and `resending` props. Replace six-digit checks with `/^\d{4}$/`, set `maxLength={4}`, change copy to `cuatro dígitos` / `four-digit`, label the primary action `Verificar correo` / `Verify email`, and add:

```tsx
<Button disabled={resending} onClick={() => void onResend()} type="button">
  {spanish ? "Reenviar código" : "Resend code"}
</Button>
```

- [ ] **Step 5: Wire resend into the container**

In `containers/customer/OtpVerificationContainer.tsx`, keep `challengeId` in local state initialized from the query, read `email` from the query, and add:

```ts
const handleResend = async () => {
  setResending(true);
  setError(null);
  try {
    const response = await fetch("/api/auth/customer/request-otp", {
      body: JSON.stringify({ email }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    const payload = await response.json() as { challengeId?: string; message?: string };
    if (!response.ok || !payload.challengeId) throw new Error(payload.message ?? "No se pudo reenviar el código");
    setChallengeId(payload.challengeId);
    setNotice("Enviamos un nuevo código a tu correo.");
  } catch (resendError) {
    setError(resendError instanceof Error ? resendError.message : "No se pudo reenviar el código");
  } finally {
    setResending(false);
  }
};
```

Pass `notice`, `onResend`, and `resending` to the form.

- [ ] **Step 6: Run focused tests and confirm GREEN**

Run:

```powershell
npm test -- tests/components/customer/OtpVerificationForm.test.tsx tests/api/auth/customerRequestOtp.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit**

```powershell
git add components/customer/OtpVerificationForm.tsx containers/customer/OtpVerificationContainer.tsx pages/api/auth/customer/request-otp.ts tests/components/customer/OtpVerificationForm.test.tsx tests/api/auth/customerRequestOtp.test.ts
git commit -m "feat: support OTP resend during email verification"
```

## Task 8: Show Total and Remaining Visits on the Customer Card

**Files:**
- Modify: `server/stamps/stampService.ts`
- Modify: `pages/api/customer/membership/[token].ts`
- Modify: `components/customer/DigitalStampCard.tsx`
- Modify: `tests/server/stamps/stampService.test.ts`
- Modify: `tests/api/customerMembership.test.ts`
- Modify: `tests/components/customer/DigitalStampCard.test.tsx`

- [ ] **Step 1: Add failing progress and card assertions**

Add a `getMembershipProgress()` test that supplies ADD, REMOVE, and completed-cycle events and expects net visits:

```ts
expect(result).toEqual(expect.objectContaining({
  currentStamps: 1,
  totalVisits: 3,
}));
```

Update `tests/components/customer/DigitalStampCard.test.tsx` props:

```tsx
totalVisits={3}
visitsRemaining={5}
```

Add assertions:

```ts
expect(screen.getByText("3 visitas acumuladas")).toBeVisible();
expect(screen.getByText("5 visitas para obtener tu recompensa")).toBeVisible();
```

- [ ] **Step 2: Run focused tests and confirm RED**

Run:

```powershell
npm test -- tests/server/stamps/stampService.test.ts tests/api/customerMembership.test.ts tests/components/customer/DigitalStampCard.test.tsx
```

Expected: FAIL because card progress does not expose total or remaining visits.

- [ ] **Step 3: Extend stamp progress**

In `server/stamps/stampService.ts`, extend:

```ts
export type MembershipProgress = {
  activity: StampActivity[];
  currentStamps: number;
  totalVisits: number;
};
```

Return net visits:

```ts
totalVisits: cycles.flatMap((cycle) => cycle.events).reduce(
  (count, event) => count + (event.type === "ADD" ? 1 : -1),
  0,
),
```

- [ ] **Step 4: Return card metrics from membership API**

In `pages/api/customer/membership/[token].ts`, add:

```ts
totalVisits: progress.totalVisits,
visitsRemaining: Math.max(
  membership.business.loyaltyProgram.requiredStamps - progress.currentStamps,
  0,
),
```

- [ ] **Step 5: Render card metrics**

Add `totalVisits: number` and `visitsRemaining: number` to `DigitalStampCardProps`. Render localized text:

```tsx
<p>{props.totalVisits} {spanish ? "visitas acumuladas" : "total visits"}</p>
<p>{props.visitsRemaining} {spanish ? "visitas para obtener tu recompensa" : "visits until your reward"}</p>
```

- [ ] **Step 6: Run focused tests and confirm GREEN**

Run:

```powershell
npm test -- tests/server/stamps/stampService.test.ts tests/api/customerMembership.test.ts tests/components/customer/DigitalStampCard.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```powershell
git add server/stamps/stampService.ts pages/api/customer/membership/[token].ts components/customer/DigitalStampCard.tsx tests/server/stamps/stampService.test.ts tests/api/customerMembership.test.ts tests/components/customer/DigitalStampCard.test.tsx
git commit -m "feat: show customer card visit progress"
```

## Task 9: Update E2E Journey and Seed Compatibility

**Files:**
- Modify: `prisma/seed.ts`
- Modify: `tests/e2e/helpers.ts`
- Modify: `tests/e2e/customer-registration.spec.ts`
- Create: `tests/e2e/customer-login.spec.ts`

- [ ] **Step 1: Mark the seeded customer account complete**

In `prisma/seed.ts`, import `hashPassword`:

```ts
import { hashPassword } from "../server/auth/password";
```

Hash a known E2E customer password and set:

```ts
emailVerifiedAt: new Date("2026-06-02T00:00:00.000Z"),
passwordHash: await hashPassword("Customer123!"),
```

Apply those values in both `create` and `update` for `customer.e2e@example.com`.

- [ ] **Step 2: Update registration E2E helper**

After OTP verification in `tests/e2e/helpers.ts`, expect `/cliente/crear-contrasena`, fill:

```ts
await page.getByLabel("Contraseña").fill("Customer123!");
await page.getByLabel("Confirmar contraseña").fill("Customer123!");
await page.getByRole("button", { name: "Guardar contraseña y abrir tarjeta" }).click();
```

Then expect `/cliente/tarjeta/`.

- [ ] **Step 3: Add business login E2E test**

Create `tests/e2e/customer-login.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("logs a verified customer into one business with email and password", async ({ page }) => {
  await page.goto("/negocio/business-e2e-token/cliente/iniciar-sesion");
  await page.getByLabel("Correo electrónico").fill("customer.e2e@example.com");
  await page.getByLabel("Contraseña").fill("Customer123!");
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page).toHaveURL(/\/cliente\/tarjeta\//);
  await expect(page.getByText("Cafe gratis")).toBeVisible();
});
```

- [ ] **Step 4: Extend registration card assertions**

In `tests/e2e/customer-registration.spec.ts`, add:

```ts
await expect(page.getByText("0 visitas acumuladas")).toBeVisible();
await expect(page.getByText("3 visitas para obtener tu recompensa")).toBeVisible();
```

- [ ] **Step 5: Run E2E against disposable PostgreSQL**

Set the disposable test environment described in `docs/deployment.md`, then run:

```powershell
npm run test:e2e
```

Expected: PASS, including first registration, mailbox OTP retrieval, password setup, business-scoped login, and card metrics.

- [ ] **Step 6: Commit**

```powershell
git add prisma/seed.ts tests/e2e/helpers.ts tests/e2e/customer-registration.spec.ts tests/e2e/customer-login.spec.ts
git commit -m "test: cover customer registration and password login journey"
```

## Task 10: Full Verification

**Files:**
- Verify all modified files

- [ ] **Step 1: Check formatting and accidental whitespace**

Run:

```powershell
git diff --check
```

Expected: no output.

- [ ] **Step 2: Run unit and integration tests**

Run:

```powershell
npm test
```

Expected: PASS.

- [ ] **Step 3: Run lint**

Run:

```powershell
npm run lint
```

Expected: PASS.

- [ ] **Step 4: Run type checking**

Run:

```powershell
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Run production build**

Run:

```powershell
npm run build
```

Expected: PASS.

- [ ] **Step 6: Confirm E2E evidence**

Run against disposable PostgreSQL:

```powershell
npm run test:e2e
```

Expected: PASS.

- [ ] **Step 7: Review final status**

Run:

```powershell
git status --short
git log --oneline -12
```

Expected: only pre-existing unrelated user changes remain unstaged; implementation commits are visible.

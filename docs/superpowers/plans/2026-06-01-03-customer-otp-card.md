# Customer Registration OTP And Card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add customer registration from a business QR, Panama Law 81 consent, Resend email OTP authentication, and a branded mobile-first digital loyalty card.

**Architecture:** Customer identity is canonical by normalized email and can join multiple businesses through memberships. Public registration resolves a non-guessable business token. Customer sessions are separate from owner sessions.

**Tech Stack:** Prisma, PostgreSQL, Resend, Zod, SWR, Next.js API Routes, Vitest, Testing Library

---

## Working Directory

Run commands from `app/`. Application file paths below are relative to `app/`.

## File Map

```text
prisma/schema.prisma                         customer, membership, OTP, notifications
server/customer/customerService.ts           registration and membership lookup
server/customer/customerSession.ts           customer cookie lifecycle
server/otp/otpService.ts                     issue and verify OTP
server/email/emailService.ts                 Resend adapter and notification records
pages/api/public/business/[token].ts          public business summary
pages/api/public/register/[token].ts          customer registration
pages/api/auth/customer/request-otp.ts        OTP issue
pages/api/auth/customer/verify-otp.ts         OTP verification
pages/api/customer/membership/[token].ts      authenticated card data
components/customer/*                        public registration, OTP, card
containers/customer/*                        customer screen behavior
pages/unirme/[token].tsx                      registration route
pages/cliente/verificar.tsx                   OTP route
pages/cliente/tarjeta/[token].tsx             card route
```

## Task 1: Model Customers, Memberships, OTP, And Notifications

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/*`

- [ ] **Step 1: Extend schema**

Add:

```prisma
model Customer {
  id               String         @id @default(cuid())
  email            String         @unique
  fullName         String
  phoneCountryCode String
  phoneNumber      String
  birthDate        DateTime
  locale           String         @default("es")
  consentedAt      DateTime
  memberships      Membership[]
}

model Membership {
  id        String   @id @default(cuid())
  customerId String
  businessId String
  qrToken   String   @unique
  customer  Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  business  Business @relation(fields: [businessId], references: [id], onDelete: Cascade)
  @@unique([customerId, businessId])
}

model CustomerSession {
  id         String   @id @default(cuid())
  tokenHash  String   @unique
  customerId String
  expiresAt  DateTime
  customer   Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
}

model OtpChallenge {
  id         String    @id @default(cuid())
  email      String
  codeHash   String
  attempts   Int       @default(0)
  expiresAt  DateTime
  usedAt     DateTime?
  createdAt  DateTime  @default(now())
}

model Notification {
  id          String   @id @default(cuid())
  customerId  String
  type        String
  status      String
  locale      String
  recipient   String
  error       String?
  createdAt   DateTime @default(now())
  customer    Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
}
```

Add the required reverse relations to `Business` and `Customer`.

- [ ] **Step 2: Migrate and commit**

```powershell
npx prisma migrate dev --name customer_membership_otp
git add prisma
git commit -m "feat: model customer memberships and otp"
```

## Task 2: Implement OTP Rules

**Files:**
- Create: `server/otp/otpService.ts`
- Test: `tests/server/otp/otpService.test.ts`

- [ ] **Step 1: Write failing rule tests**

```ts
it("rejects an OTP after five failed attempts", async () => {
  const challenge = await issueOtp("client@example.com", now);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await expect(verifyOtp(challenge.id, "000000", now)).rejects.toThrow();
  }
  await expect(verifyOtp(challenge.id, challenge.code, now)).rejects.toThrow("OTP bloqueado");
});

it("rejects an OTP after ten minutes", async () => {
  const challenge = await issueOtp("client@example.com", now);
  await expect(verifyOtp(challenge.id, challenge.code, addMinutes(now, 11))).rejects.toThrow("OTP expirado");
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/server/otp/otpService.test.ts`

Expected: FAIL because OTP service does not exist.

- [ ] **Step 3: Implement OTP issue and verification**

Generate six digits with `crypto.randomInt(100000, 1000000)`, hash with SHA-256 plus `OTP_SECRET`, expire after 10 minutes, reject after 5 failed attempts, and mark a successful challenge used.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- tests/server/otp/otpService.test.ts
git add server/otp tests/server/otp
git commit -m "feat: add expiring customer otp challenges"
```

## Task 3: Add Resend Email Adapter

**Files:**
- Create: `server/email/emailService.ts`
- Create: `server/email/templates.ts`
- Modify: `.env.example`
- Test: `tests/server/email/emailService.test.ts`

- [ ] **Step 1: Write failing failure-persistence test**

```ts
it("records a failed OTP email without hiding the provider error", async () => {
  resend.emails.send.mockRejectedValue(new Error("provider unavailable"));
  await expect(sendOtpEmail(customer, "123456")).rejects.toThrow("provider unavailable");
  expect(prisma.notification.create).toHaveBeenCalledWith(expect.objectContaining({
    data: expect.objectContaining({ type: "OTP", status: "FAILED" }),
  }));
});
```

- [ ] **Step 2: Implement Resend adapter**

Install `resend`. Add:

```dotenv
RESEND_API_KEY=""
EMAIL_FROM="Loyalty App <no-reply@example.com>"
OTP_SECRET=""
```

Implement bilingual templates and persist `Notification` records with `PENDING`, `SENT`, or `FAILED`.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/server/email/emailService.test.ts
git add server/email tests/server/email .env.example package.json package-lock.json
git commit -m "feat: send bilingual emails through resend"
```

## Task 4: Implement Public Registration And Customer Sessions

**Files:**
- Create: `server/customer/customerService.ts`
- Create: `server/customer/customerSession.ts`
- Create: `pages/api/public/business/[token].ts`
- Create: `pages/api/public/register/[token].ts`
- Create: `pages/api/auth/customer/request-otp.ts`
- Create: `pages/api/auth/customer/verify-otp.ts`
- Test: `tests/api/customerRegistration.test.ts`

- [ ] **Step 1: Write failing consent test**

```ts
it("rejects registration without Law 81 consent", async () => {
  const response = await request(app)
    .post(`/api/public/register/${business.registrationToken}`)
    .send({ ...validCustomer, consent: false });
  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Debes aceptar el tratamiento de datos personales");
});
```

- [ ] **Step 2: Implement registration**

Normalize email to lowercase. Upsert the canonical customer and create the membership only if missing. Generate membership `qrToken` with 32 random bytes. Store consent timestamp. Issue and send OTP after registration.

Implement a separate customer session cookie named `customer_session`, using hashed opaque tokens and 30-day expiration.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/api/customerRegistration.test.ts
npm run typecheck
git add server/customer pages/api/public pages/api/auth/customer tests/api/customerRegistration.test.ts
git commit -m "feat: register customers and verify email otp"
```

## Task 5: Build Registration, Verification, And Card Screens

**Files:**
- Create: `hooks/usePublicBusiness.ts`
- Create: `hooks/useMembership.ts`
- Create: `components/customer/CustomerRegistrationForm.tsx`
- Create: `components/customer/OtpVerificationForm.tsx`
- Create: `components/customer/DigitalStampCard.tsx`
- Create: `containers/customer/CustomerRegistrationContainer.tsx`
- Create: `containers/customer/OtpVerificationContainer.tsx`
- Create: `containers/customer/DigitalStampCardContainer.tsx`
- Create: `pages/unirme/[token].tsx`
- Create: `pages/cliente/verificar.tsx`
- Create: `pages/cliente/tarjeta/[token].tsx`
- Create: `pages/api/customer/membership/[token].ts`
- Test: `tests/components/customer/CustomerRegistrationForm.test.tsx`

- [ ] **Step 1: Write failing registration UI test**

```tsx
it("requires consent and uses separate birth-date dropdowns", () => {
  render(<CustomerRegistrationForm business={business} locale="es" onSubmit={vi.fn()} />);
  expect(screen.getByLabelText("Año")).toBeVisible();
  expect(screen.getByLabelText("Mes")).toBeVisible();
  expect(screen.getByLabelText("Día")).toBeVisible();
  expect(screen.getByRole("button", { name: "Registrarme y obtener mi tarjeta" })).toBeDisabled();
});
```

- [ ] **Step 2: Build mobile-first screens**

Show reward summary before the form. Require full name, phone prefix, phone, email, valid date, and consent. After OTP verification, redirect to `/cliente/tarjeta/[membershipToken]`.

`DigitalStampCard` accepts:

```ts
type DigitalStampCardProps = {
  businessName: string;
  logoUrl?: string;
  primaryColor: string;
  rewardText: string;
  requiredStamps: number;
  currentStamps: number;
  qrValue: string;
  activity: Array<{
    id: string;
    type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
    occurredAt: string;
  }>;
  locale: "es" | "en";
};
```

Make `/api/customer/membership/[token]` require the `customer_session` cookie and verify that the requested membership belongs to that customer. Return recent immutable stamp and reward activity for the card history.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/components/customer
npm run lint
npm run typecheck
npm run build
git add hooks components/customer containers/customer pages tests/components/customer
git commit -m "feat: add customer qr registration and digital card"
```

## Completion Check

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: scanning a business URL allows customer registration, email OTP verification, and branded digital-card access.

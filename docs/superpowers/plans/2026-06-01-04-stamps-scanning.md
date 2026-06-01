# Stamp Cycles And QR Scanning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add auditable stamp cycles, automatic reward delivery, customer QR scanning, and manual customer lookup fallback.

**Architecture:** Stamp state is derived from immutable events grouped into cycles. The final-stamp path runs in one PostgreSQL transaction and queues email without rolling back the loyalty operation if delivery fails. Camera decoding stays in the browser; lookup and mutations stay server-authorized.

**Tech Stack:** Prisma transactions, PostgreSQL, SWR optimistic mutation, html5-qrcode, qrcode, Resend, Vitest, Testing Library

---

## Working Directory

Run commands from `app/`. Application file paths below are relative to `app/`.

## File Map

```text
prisma/schema.prisma                         stamp cycles, stamp events, rewards
server/stamps/stampService.ts                add, remove, progress, cycle rollover
server/stamps/stampSchemas.ts                mutation validation
server/email/emailService.ts                 stamp and reward emails
pages/api/owner/memberships/[id]/stamps.ts   authorized stamp mutations
pages/api/owner/memberships/lookup.ts         token/manual lookup
components/scanner/QrScanner.tsx             camera presentational component
components/scanner/ManualCustomerSearch.tsx  fallback search UI
components/stamps/StampEditor.tsx             tappable circles and removal confirm
containers/scanner/ScannerContainer.tsx      lookup state
containers/stamps/StampEditorContainer.tsx   optimistic mutations
pages/panel/escanear.tsx                     scanner route
```

## Task 1: Model Stamp Cycles, Events, And Rewards

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/*`

- [ ] **Step 1: Extend schema**

```prisma
enum StampEventType {
  ADD
  REMOVE
}

model StampCycle {
  id           String        @id @default(cuid())
  membershipId String
  sequence     Int
  completedAt  DateTime?
  membership   Membership    @relation(fields: [membershipId], references: [id], onDelete: Cascade)
  events       StampEvent[]
  reward       RewardEvent?
  @@unique([membershipId, sequence])
}

model StampEvent {
  id        String         @id @default(cuid())
  cycleId   String
  type      StampEventType
  ownerId   String
  createdAt DateTime       @default(now())
  cycle     StampCycle     @relation(fields: [cycleId], references: [id], onDelete: Cascade)
}

model RewardEvent {
  id          String     @id @default(cuid())
  cycleId     String     @unique
  rewardText  String
  deliveredAt DateTime   @default(now())
  cycle       StampCycle @relation(fields: [cycleId], references: [id], onDelete: Cascade)
}
```

Add `cycles StampCycle[]` to `Membership`.

- [ ] **Step 2: Migrate and commit**

```powershell
npx prisma migrate dev --name stamp_cycles_rewards
git add prisma
git commit -m "feat: model auditable stamp cycles"
```

## Task 2: Implement Atomic Stamp Rules

**Files:**
- Create: `server/stamps/stampService.ts`
- Test: `tests/server/stamps/stampService.test.ts`

- [ ] **Step 1: Write failing rollover test**

```ts
it("delivers a reward and creates a fresh cycle on the final stamp", async () => {
  const membership = await fixture.membership({ requiredStamps: 3, activeStamps: 2 });
  const result = await addStamp({ membershipId: membership.id, ownerId: fixture.owner.id });
  expect(result.completedReward?.rewardText).toBe("Café gratis");
  expect(result.activeCycle.currentStamps).toBe(0);
  expect(await fixture.rewardCount(membership.id)).toBe(1);
});
```

- [ ] **Step 2: Write failing removal test**

```ts
it("removes only from the active cycle and never reverses a delivered reward", async () => {
  const membership = await fixture.membershipWithCompletedRewardAndActiveStamps(1);
  await removeStamp({ membershipId: membership.id, ownerId: fixture.owner.id });
  expect(await fixture.activeStampCount(membership.id)).toBe(0);
  expect(await fixture.rewardCount(membership.id)).toBe(1);
});
```

- [ ] **Step 3: Implement transactional rules**

Expose:

```ts
export async function addStamp(input: { membershipId: string; ownerId: string }): Promise<StampMutationResult>;
export async function removeStamp(input: { membershipId: string; ownerId: string }): Promise<StampMutationResult>;
export async function getMembershipProgress(membershipId: string): Promise<MembershipProgress>;
```

Within `prisma.$transaction`, verify ownership, create the active cycle when absent, append `ADD` or `REMOVE`, and create reward plus next cycle when the total reaches `requiredStamps`. Reject removal when the active cycle has zero stamps.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- tests/server/stamps/stampService.test.ts
git add server/stamps tests/server/stamps
git commit -m "feat: add atomic stamp cycle rules"
```

## Task 3: Add Authorized Stamp APIs And Emails

**Files:**
- Create: `server/stamps/stampSchemas.ts`
- Create: `pages/api/owner/memberships/[id]/stamps.ts`
- Modify: `server/email/emailService.ts`
- Test: `tests/api/stamps.test.ts`

- [ ] **Step 1: Write failing authorization test**

```ts
it("rejects adding a stamp to another owner's membership", async () => {
  const response = await ownerRequest(otherOwner)
    .post(`/api/owner/memberships/${membership.id}/stamps`)
    .send({ action: "ADD" });
  expect(response.status).toBe(404);
});
```

- [ ] **Step 2: Implement API**

Accept:

```ts
const stampMutationSchema = z.object({
  action: z.enum(["ADD", "REMOVE"]),
});
```

Call the matching stamp service. After commit, send a stamp-added email or reward-completed email. Persist failures through the email adapter and return the successful stamp result even if email delivery fails.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/api/stamps.test.ts
npm run typecheck
git add server pages/api/owner tests/api/stamps.test.ts
git commit -m "feat: expose authorized stamp mutations"
```

## Task 4: Generate Business And Customer QR Codes

**Files:**
- Create: `lib/qr.ts`
- Modify: `components/customer/DigitalStampCard.tsx`
- Create: `components/business/BusinessQrCard.tsx`
- Create: `containers/business/BusinessQrContainer.tsx`
- Create: `pages/panel/mi-qr.tsx`
- Test: `tests/lib/qr.test.ts`

- [ ] **Step 1: Write failing URL tests**

```ts
expect(buildBusinessRegistrationUrl("abc")).toBe("https://app.example.com/unirme/abc");
expect(buildMembershipQrUrl("xyz")).toBe("https://app.example.com/panel/escanear?token=xyz");
```

- [ ] **Step 2: Implement QR helpers and UI**

Install `qrcode`. Build URLs from `NEXT_PUBLIC_APP_URL`, render QR PNG data URLs with optional logo overlay, display the business QR in a branded card, and add a PNG download button.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/lib/qr.test.ts
npm run typecheck
git add lib/qr.ts components containers pages/panel/mi-qr.tsx tests/lib/qr.test.ts package.json package-lock.json
git commit -m "feat: add downloadable business and customer qr codes"
```

## Task 5: Build Camera Scanner And Manual Lookup

**Files:**
- Create: `pages/api/owner/memberships/lookup.ts`
- Create: `components/scanner/QrScanner.tsx`
- Create: `components/scanner/ManualCustomerSearch.tsx`
- Create: `containers/scanner/ScannerContainer.tsx`
- Create: `pages/panel/escanear.tsx`
- Test: `tests/components/scanner/ScannerContainer.test.tsx`

- [ ] **Step 1: Write failing fallback test**

```tsx
it("shows manual search when camera permission fails", async () => {
  render(<ScannerContainer scanner={deniedScanner} />);
  expect(await screen.findByLabelText("Buscar por nombre, teléfono o correo")).toBeVisible();
});
```

- [ ] **Step 2: Implement lookup API**

Support `?token=` for exact QR lookup and `?query=` for manual search. Require an owner session and scope results to the owner's business. Return membership summaries only.

- [ ] **Step 3: Implement scanner UI**

Install `html5-qrcode`. Start camera only after the owner clicks `Iniciar cámara`. On permission error, preserve the page and reveal manual search. On successful token lookup, open the stamp editor.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- tests/components/scanner
npm run lint
npm run typecheck
git add pages/api/owner components/scanner containers/scanner pages/panel/escanear.tsx tests/components/scanner package.json package-lock.json
git commit -m "feat: scan customer qr with manual lookup fallback"
```

## Task 6: Build Optimistic Stamp Editor

**Files:**
- Create: `components/stamps/StampEditor.tsx`
- Create: `containers/stamps/StampEditorContainer.tsx`
- Test: `tests/components/stamps/StampEditor.test.tsx`

- [ ] **Step 1: Write failing confirmation test**

```tsx
it("requires confirmation before removing an active stamp", async () => {
  render(<StampEditor {...props} currentStamps={2} />);
  await user.click(screen.getByRole("button", { name: "Quitar sello 2" }));
  expect(screen.getByRole("dialog", { name: "Confirmar eliminación" })).toBeVisible();
});
```

- [ ] **Step 2: Implement editor**

Render one circle per required stamp. Empty-circle taps add one stamp immediately. Filled-circle taps open a confirmation dialog before removal. Use SWR optimistic mutation with rollback and revalidate membership, customer list, and dashboard keys.

- [ ] **Step 3: Verify and commit**

```powershell
npm test -- tests/components/stamps
npm run lint
npm run typecheck
npm run build
git add components/stamps containers/stamps tests/components/stamps
git commit -m "feat: add optimistic auditable stamp editor"
```

## Completion Check

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: owners can scan or search for a customer, add and remove stamps, and complete a reward cycle without losing audit history.

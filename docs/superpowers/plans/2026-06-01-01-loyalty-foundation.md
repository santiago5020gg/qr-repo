# Loyalty App Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a tested Next.js Pages Router foundation with TypeScript, Prisma, PostgreSQL, SWR, bilingual UI primitives, and responsive owner/customer shells.

**Architecture:** This is the shared base for all later plans. Pages compose containers, containers own data access, components stay presentational, and server code owns persistence. Keep the project deployable after every task.

**Tech Stack:** Next.js stable Pages Router, React, TypeScript, Tailwind CSS, Prisma, PostgreSQL, SWR, Vitest, Testing Library, Playwright, Zod

---

## Working Directory

The repository already contains design documents and visual references. Create the deployable Next.js project under `app/`. All application paths and commands below are relative to `app/` unless a step explicitly says otherwise. Configure Vercel Root Directory as `app`.

## File Map

```text
pages/_app.tsx                         global providers and styles
pages/index.tsx                        public owner landing route
pages/api/health.ts                    database health endpoint
components/layout/AppShell.tsx         reusable responsive shell
components/landing/LandingPage.tsx     presentational landing UI
components/ui/*                        buttons, fields, loading, errors
containers/landing/LandingContainer.tsx landing composition
hooks/useLocale.ts                     browser locale state
hooks/useHealth.ts                     SWR health query
lib/fetcher.ts                         typed JSON fetch helper
lib/i18n.ts                            bilingual dictionary
server/db.ts                           Prisma singleton
prisma/schema.prisma                   initial schema
tests/*                                unit and component tests
```

## Task 1: Scaffold The Application

**Files:**
- Create: `app/package.json`
- Create: `app/tsconfig.json`
- Create: `app/next.config.mjs`
- Create: `app/pages/_app.tsx`
- Create: `app/pages/index.tsx`
- Create: `app/styles/globals.css`
- Create: `app/.env.example`

- [ ] **Step 1: Create the Next.js Pages Router project**

Run from the repository root:

```powershell
npm view next version
npx create-next-app@latest app --typescript --tailwind --eslint --pages --src-dir=false --import-alias "@/*"
Set-Location app
npm ls next
npm install swr zod @prisma/client
npm install -D prisma vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test
```

Expected: the installed `next` version matches the stable version reported by `npm view next version`; `pages/`, `styles/`, `package.json`, and Tailwind configuration exist.

- [ ] **Step 2: Add test scripts**

Edit `package.json` scripts to include:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test",
  "typecheck": "tsc --noEmit"
}
```

- [ ] **Step 3: Add environment contract**

Create `.env.example`:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/loyalty"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- [ ] **Step 4: Verify the scaffold**

Run:

```powershell
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit `0`.

- [ ] **Step 5: Commit**

```powershell
git add app
git commit -m "chore: scaffold nextjs loyalty application"
```

## Task 2: Configure Vitest And Shared UI Primitives

**Files:**
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `components/ui/Button.tsx`
- Create: `components/ui/TextField.tsx`
- Create: `components/ui/LoadingState.tsx`
- Create: `components/ui/ErrorState.tsx`
- Test: `tests/components/ui/Button.test.tsx`

- [ ] **Step 1: Write the failing button test**

```tsx
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/Button";

it("disables the button while loading", () => {
  render(<Button loading>Guardar</Button>);
  expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
});
```

- [ ] **Step 2: Run the test and verify failure**

Run: `npm test -- tests/components/ui/Button.test.tsx`

Expected: FAIL because `Button` does not exist.

- [ ] **Step 3: Implement the UI primitives**

Implement `Button` with this public interface:

```tsx
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger";
};
```

Implement `TextField` with `label`, `error`, and native input props. Implement loading and error components with accessible status roles.

- [ ] **Step 4: Run verification**

Run:

```powershell
npm test -- tests/components/ui/Button.test.tsx
npm run typecheck
```

Expected: PASS and exit `0`.

- [ ] **Step 5: Commit**

```powershell
git add vitest.config.ts tests components/ui
git commit -m "feat: add tested ui primitives"
```

## Task 3: Add Bilingual Locale Support

**Files:**
- Create: `lib/i18n.ts`
- Create: `hooks/useLocale.ts`
- Create: `components/ui/LocaleSwitcher.tsx`
- Test: `tests/lib/i18n.test.ts`

- [ ] **Step 1: Write failing translation tests**

```ts
import { translate } from "@/lib/i18n";

it("returns Spanish and English labels", () => {
  expect(translate("es", "nav.dashboard")).toBe("Dashboard");
  expect(translate("en", "nav.settings")).toBe("Settings");
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/lib/i18n.test.ts`

Expected: FAIL because `translate` does not exist.

- [ ] **Step 3: Implement locale support**

Define:

```ts
export type Locale = "es" | "en";
export type TranslationKey =
  | "nav.dashboard"
  | "nav.qr"
  | "nav.scan"
  | "nav.customers"
  | "nav.settings"
  | "actions.login"
  | "actions.register";

export function translate(locale: Locale, key: TranslationKey): string;
```

Implement `useLocale()` with a `loyalty_locale` cookie and browser-language fallback. Implement `LocaleSwitcher` as a controlled presentational component.

- [ ] **Step 4: Verify**

Run:

```powershell
npm test -- tests/lib/i18n.test.ts
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add lib/i18n.ts hooks/useLocale.ts components/ui/LocaleSwitcher.tsx tests/lib/i18n.test.ts
git commit -m "feat: add bilingual locale support"
```

## Task 4: Add Prisma And Health Endpoint

**Files:**
- Create: `prisma/schema.prisma`
- Create: `server/db.ts`
- Create: `pages/api/health.ts`
- Create: `lib/fetcher.ts`
- Create: `hooks/useHealth.ts`
- Test: `tests/lib/fetcher.test.ts`

- [ ] **Step 1: Write failing fetcher test**

```ts
import { fetcher } from "@/lib/fetcher";

it("throws the API message for failed requests", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: false,
    json: async () => ({ message: "Database unavailable" }),
  }));
  await expect(fetcher("/api/health")).rejects.toThrow("Database unavailable");
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/lib/fetcher.test.ts`

Expected: FAIL because `fetcher` does not exist.

- [ ] **Step 3: Implement persistence foundation**

Create the Prisma datasource and generator:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Implement a development-safe Prisma singleton in `server/db.ts`, `fetcher<T>(url): Promise<T>`, `useHealth()` backed by SWR, and `GET /api/health` returning `{ status: "ok" }` after `prisma.$queryRaw\`SELECT 1\``.

- [ ] **Step 4: Generate and verify**

Run:

```powershell
npx prisma generate
npm test -- tests/lib/fetcher.test.ts
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add prisma server pages/api lib/fetcher.ts hooks/useHealth.ts tests/lib/fetcher.test.ts
git commit -m "feat: add prisma and health endpoint"
```

## Task 5: Build The Public Landing And Responsive Shell

**Files:**
- Create: `components/layout/AppShell.tsx`
- Create: `components/landing/LandingPage.tsx`
- Create: `containers/landing/LandingContainer.tsx`
- Modify: `pages/index.tsx`
- Test: `tests/components/landing/LandingPage.test.tsx`

- [ ] **Step 1: Write failing landing test**

```tsx
import { render, screen } from "@testing-library/react";
import { LandingPage } from "@/components/landing/LandingPage";

it("shows owner entry actions", () => {
  render(<LandingPage locale="es" />);
  expect(screen.getByRole("link", { name: "Registrarse" })).toHaveAttribute("href", "/registro");
  expect(screen.getByRole("link", { name: "Ingresar" })).toHaveAttribute("href", "/ingresar");
});
```

- [ ] **Step 2: Verify failure**

Run: `npm test -- tests/components/landing/LandingPage.test.tsx`

Expected: FAIL because `LandingPage` does not exist.

- [ ] **Step 3: Implement landing and shell**

Build a responsive public landing with a strong loyalty-program headline, short supporting copy, visual card preview, and the two owner actions. Build `AppShell` with slots for brand, navigation, content, and logout so later owner pages share one responsive layout.

- [ ] **Step 4: Verify foundation**

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit `0`.

- [ ] **Step 5: Commit**

```powershell
git add components containers pages tests
git commit -m "feat: add responsive landing and application shell"
```

## Completion Check

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit `0`. The public landing renders and `/api/health` succeeds against a configured PostgreSQL database.

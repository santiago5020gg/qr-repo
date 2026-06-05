# Owner Brand Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the owner auth, onboarding, and dashboard screens visually consistent with the landing page while using the configured business `primaryColor` for dashboard actions, QR color, and stamp controls.

**Architecture:** Add a small client-safe brand color utility, then thread the normalized color through existing owner containers and components. Keep route files thin; use `containers/` for data/color propagation, `components/` for rendering, and `lib/` for shared color and QR helpers.

**Tech Stack:** Next.js Pages Router, React 19, TypeScript, Tailwind CSS, SWR, qrcode.react, qrcode, Vitest, Testing Library.

---

## File Structure

- Create `lib/brandTheme.ts`: validate hex colors and derive soft/background/border CSS values used by components.
- Modify `components/ui/Button.tsx`: support `brandColor` for primary buttons while preserving current variants.
- Modify `tests/components/ui/Button.test.tsx`: cover loading behavior and brand color style.
- Modify `components/layout/AppShell.tsx`: apply landing-like owner shell background and accept optional `brandColor`.
- Modify `tests/components/layout/AppShell.test.tsx`: cover CSS variable/theme application.
- Modify `containers/layout/OwnerShellContainer.tsx`: pass `primaryColor` into `AppShell`; use brand styles for active nav and logout.
- Modify `components/dashboard/DashboardPage.tsx`: pass `primaryColor` into quick actions.
- Modify `components/dashboard/QuickActions.tsx`: style primary quick action with the brand color.
- Modify `tests/components/dashboard/DashboardPage.test.tsx`: verify quick action brand style.
- Modify `components/business/BusinessQrCard.tsx`: use `primaryColor` as QR foreground.
- Create `tests/components/business/BusinessQrCard.test.tsx`: verify visible QR receives the brand color and download link remains.
- Modify `lib/qr.ts`: add QR PNG foreground color support with validation fallback.
- Modify `tests/lib/qr.test.ts`: mock `qrcode` and verify PNG generation passes the configured color.
- Modify `containers/business/BusinessQrContainer.tsx`: pass business color into `createQrPngDataUrl`.
- Modify `components/stamps/StampEditor.tsx`: accept `primaryColor` and apply it to earned/pending stamp controls.
- Modify `tests/components/stamps/StampEditor.test.tsx`: verify stamp button styles use brand color.
- Modify `containers/stamps/StampEditorContainer.tsx`: accept and pass `primaryColor`.
- Modify `containers/customers/CustomerDetailContainer.tsx`: accept `primaryColor` and pass it into `StampEditorContainer`.
- Modify `containers/customers/CustomersContainer.tsx`: accept `primaryColor` and pass it into detail modal.
- Modify `pages/panel/clientes.tsx`: get business color from owner shell context indirectly is not available, so update `OwnerShellContainer` render-prop is too broad; instead let `CustomersContainer` call `useBusiness` or pass the color from a new prop if owner shell API is changed. Preferred implementation: `CustomersContainer` calls `useBusiness` and falls back to default color.
- Modify `components/auth/OwnerLoginForm.tsx` and `components/auth/OwnerRegisterForm.tsx`: apply landing-like warm surface and default platform brand button color.
- Modify `components/business/BusinessSettingsForm.tsx`: use warm auth/onboarding surface and draft `primaryColor` for primary actions.

## Task 1: Brand Color Utility

**Files:**
- Create: `lib/brandTheme.ts`
- Test: `tests/lib/brandTheme.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `tests/lib/brandTheme.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import {
  DEFAULT_BRAND_COLOR,
  getBrandTheme,
  normalizeBrandColor,
} from "@/lib/brandTheme";

describe("brand theme", () => {
  it("normalizes valid hex colors", () => {
    expect(normalizeBrandColor("#abc123")).toBe("#ABC123");
  });

  it("falls back when the color is invalid", () => {
    expect(normalizeBrandColor("rebeccapurple")).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor(undefined)).toBe(DEFAULT_BRAND_COLOR);
  });

  it("derives reusable css color values", () => {
    expect(getBrandTheme("#123456")).toEqual({
      brandColor: "#123456",
      brandColorSoft: "rgba(18, 52, 86, 0.12)",
      brandColorBorder: "rgba(18, 52, 86, 0.28)",
      brandColorHover: "rgba(18, 52, 86, 0.9)",
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
npm test -- tests/lib/brandTheme.test.ts
```

Expected: FAIL because `@/lib/brandTheme` does not exist.

- [ ] **Step 3: Implement the utility**

Create `lib/brandTheme.ts`:

```ts
export const DEFAULT_BRAND_COLOR = "#6366F1";

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function hexToRgb(hexColor: string) {
  const value = hexColor.replace("#", "");
  return {
    blue: Number.parseInt(value.slice(4, 6), 16),
    green: Number.parseInt(value.slice(2, 4), 16),
    red: Number.parseInt(value.slice(0, 2), 16),
  };
}

function rgba(hexColor: string, alpha: number) {
  const rgb = hexToRgb(hexColor);
  return `rgba(${rgb.red}, ${rgb.green}, ${rgb.blue}, ${alpha})`;
}

export function normalizeBrandColor(color?: string | null) {
  const normalized = color?.trim().toUpperCase();
  return normalized && HEX_COLOR_PATTERN.test(normalized)
    ? normalized
    : DEFAULT_BRAND_COLOR;
}

export function getBrandTheme(color?: string | null) {
  const brandColor = normalizeBrandColor(color);
  return {
    brandColor,
    brandColorSoft: rgba(brandColor, 0.12),
    brandColorBorder: rgba(brandColor, 0.28),
    brandColorHover: rgba(brandColor, 0.9),
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run:

```bash
npm test -- tests/lib/brandTheme.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/brandTheme.ts tests/lib/brandTheme.test.ts
git commit -m "feat: add owner brand theme utility"
```

## Task 2: Themed Button

**Files:**
- Modify: `components/ui/Button.tsx`
- Modify: `tests/components/ui/Button.test.tsx`

- [ ] **Step 1: Write the failing test**

Append this test to `tests/components/ui/Button.test.tsx`:

```ts
it("uses a provided brand color for primary buttons", () => {
  render(<Button brandColor="#123456">Guardar</Button>);

  expect(screen.getByRole("button", { name: "Guardar" })).toHaveStyle({
    backgroundColor: "#123456",
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/components/ui/Button.test.tsx
```

Expected: FAIL because `brandColor` is not a valid `Button` prop.

- [ ] **Step 3: Implement minimal button support**

Replace `components/ui/Button.tsx` with:

```tsx
import type { ButtonHTMLAttributes } from "react";

import { normalizeBrandColor } from "@/lib/brandTheme";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  brandColor?: string;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger";
};

const variantClasses = {
  primary: "text-white hover:opacity-90",
  secondary: "border border-slate-300 bg-white/80 text-slate-950 hover:border-slate-500",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({
  "aria-busy": ariaBusy,
  brandColor,
  className = "",
  disabled,
  loading = false,
  style,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  const themedStyle =
    variant === "primary"
      ? { backgroundColor: normalizeBrandColor(brandColor), ...style }
      : style;

  return (
    <button
      className={`rounded-full px-5 py-3 font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
      disabled={disabled || loading}
      style={themedStyle}
      type={type}
      {...props}
      aria-busy={loading || ariaBusy}
    />
  );
}
```

- [ ] **Step 4: Run tests**

Run:

```bash
npm test -- tests/components/ui/Button.test.tsx tests/lib/brandTheme.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/ui/Button.tsx tests/components/ui/Button.test.tsx
git commit -m "feat: theme primary buttons with brand color"
```

## Task 3: Owner Shell Visual Theme and Navigation

**Files:**
- Modify: `components/layout/AppShell.tsx`
- Modify: `containers/layout/OwnerShellContainer.tsx`
- Modify: `tests/components/layout/AppShell.test.tsx`

- [ ] **Step 1: Write failing AppShell test**

Append to `tests/components/layout/AppShell.test.tsx`:

```tsx
it("exposes the owner brand color as a css variable", () => {
  render(
    <AppShell
      brand={<span>Acme Coffee</span>}
      brandColor="#123456"
      navigation={<a href="/dashboard">Dashboard</a>}
    >
      <h1>Customers</h1>
    </AppShell>,
  );

  expect(screen.getByTestId("owner-shell")).toHaveStyle({
    "--owner-brand": "#123456",
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/components/layout/AppShell.test.tsx
```

Expected: FAIL because `brandColor` and `data-testid="owner-shell"` are not implemented.

- [ ] **Step 3: Update AppShell**

Replace `components/layout/AppShell.tsx` with:

```tsx
import { useState, type CSSProperties, type ReactNode } from "react";

import { getBrandTheme } from "@/lib/brandTheme";

type AppShellProps = {
  brand: ReactNode;
  brandColor?: string;
  navigation: ReactNode;
  children: ReactNode;
  logout?: ReactNode;
};

export function AppShell({
  brand,
  brandColor,
  navigation,
  children,
  logout,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = getBrandTheme(brandColor);
  const shellStyle = {
    "--owner-brand": theme.brandColor,
    "--owner-brand-soft": theme.brandColorSoft,
    "--owner-brand-border": theme.brandColorBorder,
  } as CSSProperties;

  return (
    <div
      className="min-h-screen bg-[#f7f3ec] text-slate-950"
      data-testid="owner-shell"
      style={shellStyle}
    >
      <header className="border-b border-black/5 bg-white/85 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          {brand}
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Cerrar menu" : "Abrir menu"}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            Menu
          </button>
        </div>
        <div className={`${menuOpen ? "block" : "hidden"} border-t border-slate-100 px-5 py-4`}>
          <nav>{navigation}</nav>
          {logout ? <div className="mt-4">{logout}</div> : null}
        </div>
      </header>

      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-black/5 bg-white/85 px-5 py-7 shadow-xl shadow-amber-950/5 backdrop-blur lg:flex lg:flex-col">
          <div>{brand}</div>
          <nav className="mt-10 flex-1">{navigation}</nav>
          {logout ? <div className="mt-8">{logout}</div> : null}
        </aside>
        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Update OwnerShellContainer navigation styling**

In `containers/layout/OwnerShellContainer.tsx`, import the brand utility:

```ts
import { getBrandTheme } from "@/lib/brandTheme";
```

After the loading guard, add:

```ts
  const theme = getBrandTheme(business.data.business.primaryColor);
```

Replace active link class/style block with:

```tsx
          <Link
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              active ? "" : "text-slate-700 hover:bg-white/70"
            }`}
            href={href}
            key={href}
            style={
              active
                ? {
                    backgroundColor: theme.brandColorSoft,
                    color: theme.brandColor,
                  }
                : undefined
            }
          >
            {translate(locale, label)}
          </Link>
```

Replace the logout button class with:

```tsx
      className="w-full rounded-full border border-slate-300 bg-white/70 px-4 py-2 text-left text-sm font-bold text-slate-800 transition hover:border-slate-500"
```

Replace the return opening tag with:

```tsx
    <AppShell
      brand={<strong>{business.data.business.name}</strong>}
      brandColor={theme.brandColor}
      logout={logout}
      navigation={navigation}
    >
```

- [ ] **Step 5: Run tests**

Run:

```bash
npm test -- tests/components/layout/AppShell.test.tsx
```

Expected: PASS. If the existing mobile test expects `Abrir menÃº`, update it to `Abrir menu` because this plan normalizes mojibake text in that label.

- [ ] **Step 6: Commit**

```bash
git add components/layout/AppShell.tsx containers/layout/OwnerShellContainer.tsx tests/components/layout/AppShell.test.tsx
git commit -m "feat: apply brand theme to owner shell"
```

## Task 4: Dashboard Quick Actions and Owner Cards

**Files:**
- Modify: `components/dashboard/DashboardPage.tsx`
- Modify: `components/dashboard/QuickActions.tsx`
- Modify: `components/dashboard/MetricCard.tsx`
- Modify: `components/dashboard/RewardRuleCard.tsx`
- Modify: `tests/components/dashboard/DashboardPage.test.tsx`

- [ ] **Step 1: Write failing dashboard test**

Append to `tests/components/dashboard/DashboardPage.test.tsx`:

```tsx
it("uses the business primary color for the primary quick action", () => {
  render(
    <DashboardPage
      locale="es"
      metrics={{
        deliveredRewards: 1,
        totalCustomers: 2,
        totalStamps: 8,
        visitsThisWeek: 5,
        visitsToday: 3,
      }}
      primaryColor="#123456"
      program={{ requiredStamps: 8, rewardText: "Cafe gratis" }}
    />,
  );

  expect(screen.getByRole("link", { name: "Escanear QR de cliente" })).toHaveStyle({
    backgroundColor: "#123456",
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/components/dashboard/DashboardPage.test.tsx
```

Expected: FAIL because `QuickActions` does not receive/use `primaryColor`.

- [ ] **Step 3: Update DashboardPage**

Change:

```tsx
        <QuickActions locale={locale} />
```

to:

```tsx
        <QuickActions locale={locale} primaryColor={primaryColor} />
```

- [ ] **Step 4: Update QuickActions**

Replace `components/dashboard/QuickActions.tsx` with:

```tsx
import Link from "next/link";

import { getBrandTheme } from "@/lib/brandTheme";
import type { Locale } from "@/lib/i18n";

export function QuickActions({
  locale,
  primaryColor,
}: {
  locale: Locale;
  primaryColor: string;
}) {
  const theme = getBrandTheme(primaryColor);
  const labels = locale === "es"
    ? {
        qr: "Ver mi QR de registro",
        scan: "Escanear QR de cliente",
        title: "Acciones rapidas",
      }
    : {
        qr: "View my registration QR",
        scan: "Scan customer QR",
        title: "Quick actions",
      };

  return (
    <section>
      <h2 className="text-lg font-bold text-slate-950">{labels.title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link
          className="rounded-2xl px-5 py-4 font-bold text-white shadow-lg shadow-slate-900/10 transition hover:opacity-90"
          href="/panel/escanear"
          style={{ backgroundColor: theme.brandColor }}
        >
          {labels.scan}
        </Link>
        <Link
          className="rounded-2xl border bg-white/85 px-5 py-4 font-bold text-slate-950 transition hover:border-slate-500"
          href="/panel/mi-qr"
          style={{ borderColor: theme.brandColorBorder }}
        >
          {labels.qr}
        </Link>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Update owner cards**

In `components/dashboard/MetricCard.tsx`, change the article class to:

```tsx
    <article className="rounded-2xl border border-black/5 bg-white/85 p-5 shadow-sm shadow-amber-950/5">
```

In `components/dashboard/RewardRuleCard.tsx`, change the section class to:

```tsx
    <section className="rounded-2xl border border-black/5 bg-white/85 p-5 shadow-sm shadow-amber-950/5">
```

- [ ] **Step 6: Run tests**

Run:

```bash
npm test -- tests/components/dashboard/DashboardPage.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add components/dashboard/DashboardPage.tsx components/dashboard/QuickActions.tsx components/dashboard/MetricCard.tsx components/dashboard/RewardRuleCard.tsx tests/components/dashboard/DashboardPage.test.tsx
git commit -m "feat: theme dashboard quick actions"
```

## Task 5: QR Foreground Color for SVG and PNG

**Files:**
- Modify: `components/business/BusinessQrCard.tsx`
- Create: `tests/components/business/BusinessQrCard.test.tsx`
- Modify: `lib/qr.ts`
- Modify: `tests/lib/qr.test.ts`
- Modify: `containers/business/BusinessQrContainer.tsx`

- [ ] **Step 1: Write BusinessQrCard test**

Create `tests/components/business/BusinessQrCard.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("qrcode.react", () => ({
  QRCodeSVG: ({ fgColor, value }: { fgColor?: string; value: string }) => (
    <svg data-fg-color={fgColor} data-testid="registration-qr">
      <title>{value}</title>
    </svg>
  ),
}));

import { BusinessQrCard } from "@/components/business/BusinessQrCard";

it("renders the registration qr with the business primary color", () => {
  render(
    <BusinessQrCard
      businessName="Cafe Norte"
      downloadUrl="data:image/png;base64,test"
      primaryColor="#123456"
      qrValue="https://app.example.com/unirme/token"
    />,
  );

  expect(screen.getByTestId("registration-qr")).toHaveAttribute("data-fg-color", "#123456");
  expect(screen.getByRole("link", { name: "Descargar QR PNG" })).toHaveAttribute(
    "download",
    "Cafe Norte-registro-qr.png",
  );
});
```

- [ ] **Step 2: Extend QR utility tests**

In `tests/lib/qr.test.ts`, add this mock above imports:

```ts
import QRCode from "qrcode";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn(),
  },
}));
```

Update the existing import from Vitest so it is not duplicated. Add this test inside `describe("qr urls", ...)`:

```ts
  it("passes a configured foreground color to generated qr pngs", async () => {
    vi.mocked(QRCode.toDataURL).mockResolvedValue("data:image/png;base64,qr");

    await createQrPngDataUrl("registration-url", null, "#123456");

    expect(QRCode.toDataURL).toHaveBeenCalledWith("registration-url", {
      color: {
        dark: "#123456",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "H",
      margin: 2,
      width: 720,
    });
  });
```

Also add before each:

```ts
beforeEach(() => {
  vi.mocked(QRCode.toDataURL).mockReset();
});
```

And include `createQrPngDataUrl` in the import from `@/lib/qr`.

- [ ] **Step 3: Run tests to verify they fail**

Run:

```bash
npm test -- tests/components/business/BusinessQrCard.test.tsx tests/lib/qr.test.ts
```

Expected: FAIL because QR foreground support is not implemented yet.

- [ ] **Step 4: Update BusinessQrCard**

In `components/business/BusinessQrCard.tsx`, import:

```ts
import { normalizeBrandColor } from "@/lib/brandTheme";
```

Inside the component body, add:

```ts
  const qrColor = normalizeBrandColor(primaryColor);
```

Add `fgColor={qrColor}` to `QRCodeSVG`:

```tsx
        <QRCodeSVG
          fgColor={qrColor}
          imageSettings={logoUrl ? { excavate: true, height: 40, src: logoUrl, width: 40 } : undefined}
          level="H"
          size={240}
          value={qrValue}
        />
```

Change the download link style to use `qrColor`:

```tsx
        style={{ backgroundColor: qrColor }}
```

- [ ] **Step 5: Update QR PNG generation**

In `lib/qr.ts`, import:

```ts
import { normalizeBrandColor } from "@/lib/brandTheme";
```

Change the function signature and QR options:

```ts
export async function createQrPngDataUrl(
  value: string,
  logoUrl?: string | null,
  foregroundColor?: string | null,
) {
  const qrColor = normalizeBrandColor(foregroundColor);
  const qrDataUrl = await QRCode.toDataURL(value, {
    color: {
      dark: qrColor,
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "H",
    margin: 2,
    width: 720,
  });
```

- [ ] **Step 6: Pass color from BusinessQrContainer**

In `containers/business/BusinessQrContainer.tsx`, replace:

```ts
    void createQrPngDataUrl(qrValue, business?.logoUrl).then(setDownloadUrl);
```

with:

```ts
    void createQrPngDataUrl(qrValue, business?.logoUrl, business?.primaryColor).then(setDownloadUrl);
```

Update the effect dependency from:

```ts
  }, [business?.logoUrl, qrValue]);
```

to:

```ts
  }, [business?.logoUrl, business?.primaryColor, qrValue]);
```

- [ ] **Step 7: Run tests**

Run:

```bash
npm test -- tests/components/business/BusinessQrCard.test.tsx tests/lib/qr.test.ts
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add components/business/BusinessQrCard.tsx containers/business/BusinessQrContainer.tsx lib/qr.ts tests/components/business/BusinessQrCard.test.tsx tests/lib/qr.test.ts
git commit -m "feat: use brand color for registration qr"
```

## Task 6: Brand-Colored Stamp Editor

**Files:**
- Modify: `components/stamps/StampEditor.tsx`
- Modify: `tests/components/stamps/StampEditor.test.tsx`
- Modify: `containers/stamps/StampEditorContainer.tsx`
- Modify: `containers/customers/CustomerDetailContainer.tsx`
- Modify: `containers/customers/CustomersContainer.tsx`
- Modify: `tests/containers/customers/CustomerDetailContainer.test.tsx`

- [ ] **Step 1: Write failing stamp style test**

Append to `tests/components/stamps/StampEditor.test.tsx`:

```tsx
it("styles earned and pending stamps with the brand color", () => {
  render(
    <StampEditor
      currentStamps={1}
      onAdd={vi.fn()}
      onRemove={vi.fn()}
      primaryColor="#123456"
      requiredStamps={2}
    />,
  );

  expect(screen.getByRole("button", { name: "Quitar sello 1" })).toHaveStyle({
    backgroundColor: "#123456",
    borderColor: "#123456",
  });
  expect(screen.getByRole("button", { name: "Agregar sello 2" })).toHaveStyle({
    borderColor: "#123456",
    color: "#123456",
  });
});
```

- [ ] **Step 2: Update container test mock**

In `tests/containers/customers/CustomerDetailContainer.test.tsx`, replace the stamp editor mock with:

```tsx
vi.mock("@/containers/stamps/StampEditorContainer", () => ({
  StampEditorContainer: ({ primaryColor }: { primaryColor?: string }) => (
    <div>Editor {primaryColor}</div>
  ),
}));
```

Add this test:

```tsx
it("passes the business primary color into the stamp editor", () => {
  useCustomerDetail.mockReturnValue({ data: { customer }, error: undefined, isLoading: false });

  render(
    <CustomerDetailContainer
      membershipId="membership_1"
      onClose={() => undefined}
      primaryColor="#123456"
    />,
  );

  expect(screen.getByText("Editor #123456")).toBeVisible();
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run:

```bash
npm test -- tests/components/stamps/StampEditor.test.tsx tests/containers/customers/CustomerDetailContainer.test.tsx
```

Expected: FAIL because `primaryColor` is not supported or passed.

- [ ] **Step 4: Update StampEditor**

In `components/stamps/StampEditor.tsx`, import:

```ts
import { getBrandTheme } from "@/lib/brandTheme";
```

Add prop:

```ts
  primaryColor?: string;
```

Add it to destructuring:

```ts
  primaryColor,
```

After `confirmRemoval`, add:

```ts
  const theme = getBrandTheme(primaryColor);
```

Replace the stamp button class/style with:

```tsx
              className="aspect-square rounded-full border-2 font-black transition disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
              key={stampNumber}
              onClick={() => earned ? setConfirmingRemoval(true) : onAdd()}
              style={{
                backgroundColor: earned ? theme.brandColor : "transparent",
                borderColor: theme.brandColor,
                color: earned ? "#FFFFFF" : theme.brandColor,
              }}
              type="button"
```

- [ ] **Step 5: Update StampEditorContainer**

In `containers/stamps/StampEditorContainer.tsx`, change the exported props to:

```tsx
export function StampEditorContainer({
  membership,
  primaryColor,
}: {
  membership: StampEditorMembership;
  primaryColor?: string;
}) {
```

Pass the prop into `StampEditor`:

```tsx
        primaryColor={primaryColor}
```

- [ ] **Step 6: Update customer containers**

In `containers/customers/CustomerDetailContainer.tsx`, change signature:

```tsx
export function CustomerDetailContainer({
  membershipId,
  onClose,
  primaryColor,
}: {
  membershipId: string;
  onClose: () => void;
  primaryColor?: string;
}) {
```

Change editor:

```tsx
      editor={<StampEditorContainer membership={customer} primaryColor={primaryColor} />}
```

In `containers/customers/CustomersContainer.tsx`, import:

```ts
import { useBusiness } from "@/hooks/useBusiness";
import { DEFAULT_BRAND_COLOR } from "@/lib/brandTheme";
```

Inside the component, add:

```ts
  const business = useBusiness();
  const primaryColor = business.data?.business.primaryColor ?? DEFAULT_BRAND_COLOR;
```

Change detail render:

```tsx
      {selectedId ? (
        <CustomerDetailContainer
          membershipId={selectedId}
          onClose={() => setSelectedId(undefined)}
          primaryColor={primaryColor}
        />
      ) : null}
```

- [ ] **Step 7: Run tests**

Run:

```bash
npm test -- tests/components/stamps/StampEditor.test.tsx tests/containers/customers/CustomerDetailContainer.test.tsx tests/containers/stamps/StampEditorContainer.test.tsx
```

Expected: PASS. If `StampEditorContainer.test.tsx` renders `StampEditorContainer`, update its render call to include no `primaryColor`; the prop is optional.

- [ ] **Step 8: Commit**

```bash
git add components/stamps/StampEditor.tsx containers/stamps/StampEditorContainer.tsx containers/customers/CustomerDetailContainer.tsx containers/customers/CustomersContainer.tsx tests/components/stamps/StampEditor.test.tsx tests/containers/customers/CustomerDetailContainer.test.tsx
git commit -m "feat: theme customer stamp controls"
```

## Task 7: Owner Auth and Business Form Visual Consistency

**Files:**
- Modify: `components/auth/OwnerLoginForm.tsx`
- Modify: `components/auth/OwnerRegisterForm.tsx`
- Modify: `components/business/BusinessSettingsForm.tsx`
- Modify: existing tests only if class/name assertions break

- [ ] **Step 1: Write focused auth visual tests**

Add this test to `tests/components/auth/OwnerLoginForm.test.tsx` if the file exists; otherwise create it using existing auth test patterns:

```tsx
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { OwnerLoginForm } from "@/components/auth/OwnerLoginForm";

it("renders the owner login form on the warm branded surface", () => {
  render(<OwnerLoginForm locale="es" onSubmit={vi.fn()} />);

  expect(screen.getByRole("form")).toHaveClass("bg-white/90");
});
```

If there is no explicit form role in the component, add `aria-label="Ingreso de dueno"` to the form in Step 3 and query it with:

```tsx
screen.getByRole("form", { name: "Ingreso de dueno" })
```

- [ ] **Step 2: Run auth test to verify it fails**

Run:

```bash
npm test -- tests/components/auth/OwnerLoginForm.test.tsx
```

Expected: FAIL because the form does not yet use `bg-white/90` or the added accessible form name.

- [ ] **Step 3: Update login/register surfaces**

In `components/auth/OwnerLoginForm.tsx`, change the section class to:

```tsx
    <section className="flex min-h-screen w-full items-center justify-center bg-[#f7f3ec] px-6 py-12">
```

Change the form opening tag to:

```tsx
      <form
        aria-label="Ingreso de dueno"
        className="w-full max-w-md rounded-3xl border border-black/5 bg-white/90 p-8 shadow-2xl shadow-amber-950/10"
        onSubmit={handleSubmit}
      >
```

Change the `Button` to:

```tsx
        <Button brandColor="#065F46" className="mt-6 w-full" loading={loading} type="submit" disabled={!canSubmit}>
```

In `components/auth/OwnerRegisterForm.tsx`, make the same section/form/card changes with `aria-label="Registro de dueno"` and the submit `Button`:

```tsx
        <Button brandColor="#065F46" className="mt-6 w-full" loading={loading} type="submit" disabled={!validation.canSubmit}>
```

- [ ] **Step 4: Update business settings surface**

In `components/business/BusinessSettingsForm.tsx`, add:

```ts
import { normalizeBrandColor } from "@/lib/brandTheme";
```

Inside the component after state declarations, add:

```ts
  const brandColor = normalizeBrandColor(draft.primaryColor);
```

For both identity and program outer section/form classes, use:

```tsx
className="mx-auto max-w-3xl rounded-3xl border border-black/5 bg-white/90 p-6 shadow-2xl shadow-amber-950/10 sm:p-8"
```

For the identity "Siguiente" button:

```tsx
          brandColor={brandColor}
```

For the submit button:

```tsx
        <Button brandColor={brandColor} disabled={!validation.valid} loading={loading} type="submit">
```

- [ ] **Step 5: Run focused tests**

Run:

```bash
npm test -- tests/components/auth/OwnerLoginForm.test.tsx tests/components/auth/OwnerRegisterForm.test.tsx tests/components/business/BusinessSettingsForm.test.tsx
```

Expected: PASS. If an auth test file does not exist, run the files that exist and the newly created login test.

- [ ] **Step 6: Commit**

```bash
git add components/auth/OwnerLoginForm.tsx components/auth/OwnerRegisterForm.tsx components/business/BusinessSettingsForm.tsx tests/components/auth/OwnerLoginForm.test.tsx
git commit -m "feat: align owner forms with landing style"
```

## Task 8: Final Verification and Visual Runtime Check

**Files:**
- No planned source edits.

- [ ] **Step 1: Check worktree**

Run:

```bash
git status --short
```

Expected: only intentional changes are present. Existing unrelated user changes may still appear and must not be reverted.

- [ ] **Step 2: Run unit tests**

Run:

```bash
npm test
```

Expected: PASS.

- [ ] **Step 3: Run lint**

Run:

```bash
npm run lint
```

Expected: PASS.

- [ ] **Step 4: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Run production build**

Run:

```bash
npm run build
```

Expected: PASS. If `DATABASE_URL` is required, use the same local placeholder pattern already approved in prior project work:

```powershell
$env:DATABASE_URL='postgresql://user:pass@localhost:5432/loyaltyapp?schema=public'; npm run build
```

- [ ] **Step 6: Optional browser workflow check**

If the dev server is not running, run:

```bash
npm run dev
```

Open/check:

- `http://localhost:3000/ingresar`
- `http://localhost:3000/registro`
- `http://localhost:3000/configurar-negocio`
- `http://localhost:3000/panel`
- `http://localhost:3000/panel/mi-qr`
- `http://localhost:3000/panel/clientes`

Expected:

- Warm background and polished surfaces are visible.
- Primary owner actions use the business color.
- Registration QR is no longer black when `primaryColor` differs from black.
- Customer stamp circles use the business color.

## Self-Review

- Spec coverage: all scoped owner pages are covered by shell/forms/dashboard tasks; QR foreground and PNG download color are covered by Task 5; stamp color is covered by Task 6.
- Placeholder scan: no `TBD`, `TODO`, or undefined implementation steps remain.
- Type consistency: `brandColor`, `primaryColor`, `normalizeBrandColor`, and `getBrandTheme` are introduced before later tasks use them.
- Constraint check: execution should be inline because the user explicitly disallowed delegation to subagents.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-06-05-owner-brand-dashboard.md`.

Two execution options:

1. Inline Execution (recommended for this request): execute tasks in this session using `superpowers:executing-plans`, with checkpoints and no subagent delegation.
2. Subagent-Driven: normally recommended by the planning framework, but not appropriate here because the user explicitly requested no delegated subagents.


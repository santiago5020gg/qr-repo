# Dashboard And Customer Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the protected owner dashboard, SWR-cached customer management, detail views, filters, settings navigation, and polished responsive behavior.

**Architecture:** Dashboard and customer screens read purpose-built query endpoints. Containers build SWR keys from URL parameters so revisits reuse cached data. Presentational components render loading, empty, error, desktop, and mobile states.

**Tech Stack:** Next.js Pages Router, Prisma, SWR, TypeScript, Testing Library, Vitest

---

## Working Directory

Run commands from `app/`. Application file paths below are relative to `app/`.

## File Map

```text
server/dashboard/dashboardService.ts         metrics aggregation
server/customers/customerQueryService.ts     list and detail queries
pages/api/owner/dashboard.ts                 dashboard endpoint
pages/api/owner/customers/index.ts           filtered customer endpoint
pages/api/owner/customers/[id].ts            detail endpoint
hooks/useDashboard.ts                        SWR dashboard hook
hooks/useCustomers.ts                        parameterized SWR list hook
hooks/useCustomerDetail.ts                   SWR detail hook
components/dashboard/*                       metrics and quick actions
components/customers/*                       filters, table, cards, detail modal
containers/dashboard/*                       dashboard composition
containers/customers/*                       customer list and detail composition
pages/panel/index.tsx                        dashboard route
pages/panel/clientes.tsx                     customers route
```

## Task 1: Add Dashboard Metrics Query

**Files:**
- Create: `server/dashboard/dashboardService.ts`
- Create: `pages/api/owner/dashboard.ts`
- Create: `hooks/useDashboard.ts`
- Test: `tests/server/dashboard/dashboardService.test.ts`

- [x] **Step 1: Write failing metric test**

```ts
it("counts customers, today visits, weekly visits, stamps and rewards", async () => {
  const metrics = await getDashboardMetrics(business.id, mondayNoon);
  expect(metrics).toEqual({
    totalCustomers: 2,
    visitsToday: 3,
    visitsThisWeek: 5,
    totalStamps: 8,
    deliveredRewards: 1,
  });
});
```

- [x] **Step 2: Implement query**

Count unique memberships, `ADD` events today, `ADD` events from Monday through now, all `ADD` events, and delivered rewards. Scope every query to the authenticated business.

- [x] **Step 3: Verify and commit**

```powershell
npm test -- tests/server/dashboard
git add server/dashboard pages/api/owner/dashboard.ts hooks/useDashboard.ts tests/server/dashboard
git commit -m "feat: add owner dashboard metrics"
```

## Task 2: Build Dashboard UI

**Files:**
- Create: `components/dashboard/MetricCard.tsx`
- Create: `components/dashboard/QuickActions.tsx`
- Create: `components/dashboard/RewardRuleCard.tsx`
- Create: `components/dashboard/DashboardPage.tsx`
- Create: `containers/dashboard/DashboardContainer.tsx`
- Create: `pages/panel/index.tsx`
- Test: `tests/components/dashboard/DashboardPage.test.tsx`

- [x] **Step 1: Write failing dashboard test**

```tsx
it("renders dashboard metrics and shortcuts", () => {
  render(<DashboardPage metrics={metrics} program={program} locale="es" />);
  expect(screen.getByText("Clientes totales")).toBeVisible();
  expect(screen.getByText("Escanear QR de cliente")).toBeVisible();
  expect(screen.getByText("Ver mi QR de registro")).toBeVisible();
});
```

- [x] **Step 2: Implement responsive dashboard**

Follow the reference layout: metric cards, quick actions, and loyalty rule card. Use the configured business color for accents while retaining accessible text contrast.

- [x] **Step 3: Verify and commit**

```powershell
npm test -- tests/components/dashboard
npm run typecheck
git add components/dashboard containers/dashboard pages/panel/index.tsx tests/components/dashboard
git commit -m "feat: add responsive owner dashboard"
```

## Task 3: Add Filtered Customer Queries

**Files:**
- Create: `server/customers/customerQueryService.ts`
- Create: `pages/api/owner/customers/index.ts`
- Create: `pages/api/owner/customers/[id].ts`
- Create: `hooks/useCustomers.ts`
- Create: `hooks/useCustomerDetail.ts`
- Test: `tests/server/customers/customerQueryService.test.ts`

- [x] **Step 1: Write failing search test**

```ts
it("filters customers by normalized phone, email or name", async () => {
  const result = await listCustomers({
    businessId: business.id,
    query: "santiago",
    month: "all",
    page: 1,
  });
  expect(result.items.map((item) => item.fullName)).toEqual(["Santiago Restrepo Burgos"]);
});
```

- [x] **Step 2: Implement list and detail**

Return paginated list items:

```ts
type CustomerListItem = {
  membershipId: string;
  fullName: string;
  phone: string;
  email: string;
  currentStamps: number;
  requiredStamps: number;
  totalVisits: number;
  birthDate: string;
  lastVisitAt: string | null;
};
```

Filter by query and optional registration month. Detail additionally includes active-cycle progress and recent immutable events.

- [x] **Step 3: Implement stable SWR keys**

Use:

```ts
["/api/owner/customers", { query, month, page }]
["/api/owner/customers", membershipId]
```

Serialize list parameters consistently before fetching.

- [x] **Step 4: Verify and commit**

```powershell
npm test -- tests/server/customers
npm run typecheck
git add server/customers pages/api/owner/customers hooks tests/server/customers
git commit -m "feat: add cached customer list and detail queries"
```

## Task 4: Build Customer List And Detail UI

**Files:**
- Create: `components/customers/CustomerFilters.tsx`
- Create: `components/customers/CustomerTable.tsx`
- Create: `components/customers/CustomerMobileCards.tsx`
- Create: `components/customers/CustomerDetailDialog.tsx`
- Create: `components/customers/CustomersPage.tsx`
- Create: `containers/customers/CustomersContainer.tsx`
- Create: `containers/customers/CustomerDetailContainer.tsx`
- Create: `pages/panel/clientes.tsx`
- Test: `tests/components/customers/CustomersPage.test.tsx`

- [x] **Step 1: Write failing list test**

```tsx
it("renders filters and opens a customer detail", async () => {
  render(<CustomersPage items={[customer]} total={1} onSelect={onSelect} locale="es" />);
  expect(screen.getByLabelText("Buscar por nombre, teléfono o correo")).toBeVisible();
  await user.click(screen.getByText("Santiago Restrepo Burgos"));
  expect(onSelect).toHaveBeenCalledWith(customer.membershipId);
});
```

- [x] **Step 2: Implement list**

Use a desktop table matching the reference and stacked mobile cards below tablet width. Show name, phone, stamps, visits, birthday, and last visit. Debounce search input by 250 ms in the container and preserve filter parameters in the SWR key.

- [x] **Step 3: Implement detail dialog**

Show customer contact data, progress, visits, last visit, recent activity, and the reusable `StampEditorContainer`.

- [x] **Step 4: Verify and commit**

```powershell
npm test -- tests/components/customers
npm run lint
npm run typecheck
npm run build
git add components/customers containers/customers pages/panel/clientes.tsx tests/components/customers
git commit -m "feat: add customer management screens"
```

## Task 5: Complete Owner Shell Navigation And Responsive Pass

**Files:**
- Modify: `components/layout/AppShell.tsx`
- Create: `containers/layout/OwnerShellContainer.tsx`
- Test: `tests/components/layout/AppShell.test.tsx`

- [x] **Step 1: Write failing mobile-navigation test**

```tsx
it("shows compact owner navigation on small screens", () => {
  render(<AppShell navigation={navigation}><main>Content</main></AppShell>);
  expect(screen.getByLabelText("Abrir menú")).toBeVisible();
});
```

- [x] **Step 2: Implement owner shell**

Add business name, active route styles, desktop sidebar, mobile drawer, locale switcher, and logout action. Use the shell for dashboard, QR, scanner, customers, and settings routes.

`OwnerShellContainer` must call `/api/auth/owner/me`, redirect anonymous visitors to `/ingresar`, and redirect authenticated owners without a configured business to `/configurar-negocio`.

- [x] **Step 3: Verify and commit**

```powershell
npm test -- tests/components/layout
npm run lint
npm run typecheck
npm run build
git add components/layout containers/layout pages/panel tests/components/layout
git commit -m "feat: complete responsive owner navigation"
```

## Completion Check

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: protected dashboard, customer listing, filters, details, and settings navigation work responsively with SWR caching.

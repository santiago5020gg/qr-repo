<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Overview

This repository is a Next.js 16.2.6 Pages Router application for digital loyalty
programs. Business owners configure a loyalty program, publish a registration QR
code, manage customers, scan membership QR codes, add or remove stamps, and
deliver rewards. Customers register through a public business link, verify their
email with an OTP, and access a digital stamp card.

# Runtime and Tooling

- Use a Node.js version compatible with `^20.19 || ^22.12 || >=24.0`.
- Use `npm` and keep `package-lock.json` in sync when dependencies change.
- The application uses TypeScript, React 19, Next.js Pages Router, Prisma 7 with
  PostgreSQL, SWR, Zod, Vitest, Testing Library, and Playwright.
- Before changing Next.js routing, configuration, rendering behavior, or API
  conventions, read the relevant local guide under `node_modules/next/dist/docs/`.
  Do not assume App Router conventions apply to this codebase.

# Repository Structure

- `pages/` contains Pages Router screens and route entry points.
- `pages/api/` contains server-side API routes.
- `components/` contains presentational UI grouped by feature.
- `containers/` contains screen state, data loading, and UI orchestration.
- `hooks/` contains reusable client-side hooks, commonly backed by SWR.
- `server/` contains business logic, persistence access, sessions, email, OTP,
  rate limiting, and feature-specific schemas.
- `lib/` contains shared client-safe utilities such as QR generation, fetching,
  and localization.
- `prisma/schema.prisma` is the database source of truth.
- `prisma/migrations/` contains tracked PostgreSQL migrations.
- `generated/prisma/` is generated Prisma client output. Regenerate it instead of
  editing generated files manually.
- `tests/` mirrors the application areas with unit, integration, component, API,
  and end-to-end coverage.
- `docs/deployment.md` defines the deployment environment contract and release
  gate.

# Implementation Conventions

- Keep route files thin. Put business logic in `server/`, reusable client state in
  `hooks/`, orchestration in `containers/`, and presentational markup in
  `components/`.
- Reuse existing feature folders and naming patterns before creating new
  abstractions.
- Validate API payloads with Zod schemas in the relevant server feature folder.
- Keep user-facing flows compatible with the existing Spanish and English locale
  support. Reuse `lib/i18n.ts` and the locale hook rather than hardcoding a
  language into shared UI.
- Preserve responsive behavior for public registration, customer cards, and
  owner panel screens.
- Treat QR tokens, OTP codes, session tokens, and rate-limit keys as security
  sensitive. Do not log raw values or expose them in error responses.
- Owner and customer session tokens are opaque random values. Only SHA-256 hashes
  are stored in PostgreSQL.
- Customer OTP codes are hashed with `OTP_SECRET`. Do not add plaintext OTP
  persistence.
- Keep `E2E_MAILBOX_ENABLED` disabled outside disposable local E2E environments.

# Database Changes

- Update `prisma/schema.prisma` for model changes.
- Add a tracked migration under `prisma/migrations/`; do not rely on untracked
  schema drift.
- Regenerate the Prisma client after schema changes.
- Review cascade and restrict behavior when changing relations. Stamp history,
  reward history, sessions, and customer memberships are persisted records with
  business implications.
- Use a disposable PostgreSQL database for migration verification and E2E tests.

# Environment Variables

Use `.env.example` as the local template. The deployment contract currently
includes:

- `DATABASE_URL`
- `NEXT_PUBLIC_APP_URL`
- `OTP_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `BLOB_READ_WRITE_TOKEN`
- `E2E_MAILBOX_ENABLED`

Do not commit secrets or production credentials. `NEXT_PUBLIC_APP_URL` affects
URLs encoded into registration and membership QR codes.

# Verification

Run focused tests while developing. Before considering a change complete, run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

For browser workflows or changes involving database-backed user journeys, also
run the Playwright suite against a disposable PostgreSQL database:

```bash
npm run test:e2e
```

The E2E setup applies tracked migrations and loads deterministic fixtures. Enable
`E2E_MAILBOX_ENABLED=true` only for that disposable test environment.

# Deployment

- The Vercel Root Directory is `app/`.
- The tracked Vercel build generates the Prisma client before the Next.js build.
- Production migrations are intentionally separate from the build. Run
  `npx prisma migrate deploy` explicitly before deployment.
- Follow `docs/deployment.md` for the release gate, required environment
  variables, and post-deploy smoke checks.
- Review dependency audit output before applying fixes. Do not run
  `npm audit fix --force` without assessing breaking dependency changes.

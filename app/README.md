# Loyalty App

Next.js Pages Router application for digital loyalty programs.

## Getting Started

Install dependencies, configure a local PostgreSQL database, apply migrations,
and start the development server:

```bash
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The public landing page lives in `pages/index.tsx`. Shared presentational UI belongs in `components/`, screen state belongs in `containers/`, and API endpoints belong in `pages/api/`.

## Verification

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Browser verification requires a disposable PostgreSQL database:

```bash
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` applies tracked migrations and loads deterministic fixtures
before starting Playwright. Enable `E2E_MAILBOX_ENABLED=true` only for this
disposable local verification environment.

## Dependency Audit

`npm audit` currently reports moderate upstream advisory chains. The available
automatic fixes may include breaking dependency changes and must not be applied
with `npm audit fix --force` without review. Recheck the audit when dependencies
are updated and before deployment.

## Deploy on Vercel

Use `app/` as the Vercel Root Directory.

See [`docs/deployment.md`](docs/deployment.md) for environment variables,
migrations, the disposable release gate, and post-deploy smoke checks.

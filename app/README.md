# Loyalty App

Next.js Pages Router application for digital loyalty programs.

## Getting Started

First, run the development server:

```bash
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

## Dependency Audit

`npm audit` currently reports two moderate upstream advisory chains in the
latest published `next` and `prisma` releases. The available automatic fixes
downgrade major versions and must not be applied with `npm audit fix --force`.
Recheck the audit when dependencies are updated and before deployment.

## Deploy on Vercel

Use `app/` as the Vercel Root Directory.

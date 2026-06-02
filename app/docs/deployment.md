# Vercel Deployment Guide

## Environment Contract

Configure these variables separately for Development, Preview, and Production:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection used by Prisma at runtime and during migrations. |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL encoded into registration and membership QR codes. |
| `OTP_SECRET` | Yes | Secret pepper used when hashing customer OTP codes. |
| `RESEND_API_KEY` | Yes | Resend API key for OTP, stamp, and reward emails. |
| `EMAIL_FROM` | Yes | Verified Resend sender, for example `Loyalty App <no-reply@example.com>`. |
| `BLOB_READ_WRITE_TOKEN` | Yes | Vercel Blob token for public business-logo uploads. |
| `E2E_MAILBOX_ENABLED` | No | Keep `false` outside local disposable E2E environments. |

Owner and customer sessions use random opaque tokens stored as SHA-256 hashes in
PostgreSQL. They do not require session-secret environment variables.

## Provisioning

1. Create a managed PostgreSQL database compatible with Vercel.
2. Create a Vercel Blob store and expose `BLOB_READ_WRITE_TOKEN`.
3. Verify the sending domain or sender address in Resend.
4. Create the Vercel project with Root Directory set to `app`.
5. Add the environment variables above for each Vercel environment.
6. Keep `E2E_MAILBOX_ENABLED=false` in every deployed environment.

The tracked `vercel.json` runs Prisma client generation before the Next.js build.
Schema migrations are intentionally separate from the build.

## Release Gate

Use a disposable PostgreSQL database first:

```powershell
$env:DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/loyalty_release"
$env:OTP_SECRET="release-gate-secret"
$env:NEXT_PUBLIC_APP_URL="http://127.0.0.1:3000"
$env:E2E_MAILBOX_ENABLED="true"
npx prisma migrate deploy
npx prisma db seed
npx playwright install chromium
npm test
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

After the disposable gate passes, deploy production migrations explicitly:

```powershell
$env:DATABASE_URL="<production PostgreSQL URL>"
npx prisma migrate deploy
```

## Post-Deploy Smoke Checks

1. Open `/api/health` and confirm HTTP `200`.
2. Register and sign in as an owner.
3. Configure a business and upload a small image logo.
4. Download the business registration QR and open its URL.
5. Register a customer and verify receipt of the OTP email.
6. Sign in as the owner, find the customer, add a stamp, and confirm the email.
7. Confirm `E2E_MAILBOX_ENABLED` is unset or `false` in Production.

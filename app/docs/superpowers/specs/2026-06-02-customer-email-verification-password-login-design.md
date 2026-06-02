# Customer Email Verification and Password Login Design

## Scope

Implement the customer account lifecycle for loyalty memberships:

- Send a four-digit OTP email when a customer creates an account for the first time.
- Verify the customer's email with the OTP.
- Ask the customer to define one global password after successful OTP verification.
- Allow the verified customer to sign in with email and password from a business-specific login route.
- Associate additional business memberships with an existing verified customer without repeating OTP verification.
- Show the personal membership QR, total visits, visits remaining until the reward, and reward text on the customer card.

Owner authentication is unchanged.

## Account Model

`Customer` represents a global customer account identified by normalized email. Add:

- `emailVerifiedAt DateTime?`
- `passwordHash String?`

Both values are initially null for a new customer. A customer may have multiple `Membership` records, one per business. The password belongs to `Customer`, not `Membership`, so it is shared across businesses.

The account becomes usable for password login only after both `emailVerifiedAt` and `passwordHash` are set. Passwords are hashed with the existing Argon2 password helper and are never persisted or logged in plaintext.

## First Registration Flow

The existing owner registration QR continues to resolve to `/unirme/[token]`, where `token` identifies the business.

When a submitted email does not belong to an existing verified customer:

1. Create or update the customer and create the business membership.
2. Generate a numeric four-digit OTP that expires after ten minutes.
3. Store only the OTP hash in `OtpChallenge`.
4. Send the OTP to the customer's email through Resend.
5. Redirect to `/cliente/verificar` with the challenge and membership tokens.
6. Accept a four-digit OTP from the customer.
7. Mark the challenge as used and set `Customer.emailVerifiedAt`.
8. Create a customer session cookie and redirect to a password setup screen.
9. Use that authenticated customer session to authorize password setup.
10. Hash and persist the customer's password.
11. Open `/cliente/tarjeta/[membershipToken]` only after the password hash is saved.

An incorrect, expired, used, or blocked OTP displays an error and leaves the customer on the verification screen. The customer may submit another code or request a replacement code. A replacement invalidates the practical use of the earlier challenge because the UI switches to the newly issued challenge ID.

## Additional Membership Flow

When the submitted email already belongs to a customer with `emailVerifiedAt` and `passwordHash`:

1. Create or recover the membership for the scanned business QR.
2. Do not issue an OTP.
3. Ask the customer to sign in with the existing global email and password in the context of that business.
4. After valid credentials, create a session and open that business membership card.

This avoids granting access to an existing account merely because someone submitted its email address.

If an existing customer has an incomplete first-registration state, continue the account completion flow instead of treating the account as ready for password login. An unverified account receives an OTP. A verified account with no password uses its authenticated post-verification session to finish password setup.

## Business-Specific Login

Add a public business-specific route:

`/negocio/[token]/cliente/iniciar-sesion`

The business token is the existing public registration token. The screen accepts email and password. Its API:

1. Normalizes the submitted email.
2. Applies the existing login rate limit.
3. Loads the customer and membership for the business token.
4. Rejects access unless the customer exists, has `emailVerifiedAt`, has `passwordHash`, belongs to the selected business, and the password matches.
5. Returns one generic invalid-credentials error for all rejected credential cases.
6. Creates a customer session cookie and returns the membership QR token.

The UI redirects to `/cliente/tarjeta/[membershipToken]` after successful login.

## OTP Email Delivery

OTP generation changes from six digits to four digits across service logic, schemas, forms, copy, tests, and E2E helpers.

The email service must treat a Resend response containing an `error` as a failed send even when the SDK promise resolves. The related `Notification` is updated to `FAILED`, and registration or resend returns an error rather than claiming that the OTP email was sent.

`RESEND_API_KEY` and a verified `EMAIL_FROM` remain deployment requirements. `E2E_MAILBOX_ENABLED` remains limited to disposable local E2E environments.

## Resend OTP

The verification screen receives enough customer and membership context to request a new OTP without exposing raw OTP values. A resend:

1. Applies the existing OTP rate limit.
2. Confirms the customer exists.
3. Issues a new four-digit OTP.
4. Sends the email.
5. Returns the new challenge ID.
6. Keeps the user on the verification screen with a confirmation or error message.

## Customer Card

The existing card continues to display:

- Business name and logo
- Reward text
- Current stamps and required stamps
- Personal membership QR
- Recent activity

Add:

- Total visits accumulated for the membership
- Remaining visits until the next reward, computed as `max(requiredStamps - currentStamps, 0)`

The membership API remains protected by the customer session and continues to scope the card by authenticated customer plus membership token.

## Data Migration

Add a tracked Prisma migration for nullable `Customer.emailVerifiedAt` and `Customer.passwordHash`. Existing customers remain unverified until they complete a recovery-compatible verification path. Generated Prisma client output is regenerated rather than edited manually.

## Error Handling and Security

- OTP values remain hashed with `OTP_SECRET`.
- Passwords remain hashed with Argon2.
- Session tokens remain opaque random values stored only as SHA-256 hashes.
- Raw OTP values, passwords, and session tokens are never logged or returned in errors.
- OTP verification retains expiration and failed-attempt limits.
- Login errors do not reveal whether a customer, verification state, membership, or password was the mismatch.
- Email delivery failures are recorded in `Notification` and surfaced as user-safe errors.

## Verification

Add focused tests for:

- Four-digit OTP generation and verification
- Four-digit OTP form validation and updated localized copy
- Resend resolved-error handling
- First registration OTP email issuance
- Incorrect OTP and resend behavior
- Password setup after verified OTP
- Business-specific login success
- Login rejection for unverified customers, missing memberships, and invalid passwords
- Existing verified customers joining another business without receiving an OTP
- Customer card total visits and remaining visits

Run:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Run `npm run test:e2e` against a disposable PostgreSQL database because this changes database-backed customer journeys.

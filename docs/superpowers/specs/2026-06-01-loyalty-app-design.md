# Loyalty App - Design Specification

## Objective

Build a complete bilingual loyalty web application for small businesses. Store owners create and configure one business, publish a QR code for customer registration, scan customer QR codes, manage stamps, review customers, and edit settings. Customers register from a business QR code, authenticate through email OTP, and access a mobile-first digital stamp card.

The application will use Next.js with the Pages Router, TypeScript, PostgreSQL, Prisma, SWR, Resend, and Vercel Blob. It will be deployed to Vercel.

## Scope

### Included

- Public landing page for store owners with `Registrarse` and `Ingresar`.
- Owner registration and login using email and password.
- Two-step business onboarding.
- Protected owner dashboard.
- Business registration QR generation and PNG download.
- Customer registration from a business QR.
- Customer login using email OTP.
- Mobile-first customer stamp card and personal QR.
- Owner QR scanner with manual customer search fallback.
- Add and remove stamp actions with audit history.
- Automatic reward delivery and stamp cycle reset.
- Customer list, search, filters, and detail.
- Business settings.
- Spanish and English UI and emails.
- Responsive design.
- SWR query caching and revalidation.
- Real PostgreSQL persistence, logo uploads, and email delivery.

### Excluded From This Version

- Multiple businesses or branches per owner.
- Staff accounts and granular roles.
- Product-specific or purchase-amount loyalty rules.
- Manual reward redemption workflow.
- SMS or WhatsApp delivery.
- Reversal of rewards already delivered by a completed cycle.
- Advanced analytics or external reporting.

## Architecture

Use a modular monolith deployed as one Next.js application on Vercel.

```text
pages/                 page routes and composition
pages/api/             thin HTTP endpoints
components/            reusable presentational UI components
containers/            screen state, SWR queries, and mutations
hooks/                 reusable hooks
server/                authentication, services, validation, and persistence
prisma/                schema, migrations, and seed data
public/                static assets
```

The application follows the Container and Presentational pattern:

- Files in `components/` receive data and callbacks through props. They do not fetch application data.
- Files in `containers/` own screen state, call hooks, run mutations, and map server data into component props.
- Files in `pages/` compose containers and define route-level concerns.
- API Routes validate input, authorize access, and delegate business rules to services in `server/`.
- PostgreSQL is the source of truth. Prisma manages persistence and migrations.

## User Areas

### Owner Public Area

- Landing page inspired by the reference application, with stronger visual hierarchy and two clear actions.
- Registration form: email, password, and password confirmation.
- Login form: email and password.
- Authenticated owners without a configured business are redirected to onboarding.

### Owner Onboarding

Step 1:

- Business name.
- Logo upload with preview.

Step 2:

- Main brand color.
- Phone country code and number.
- Contact email.
- Instagram profile.
- Required stamp count.
- Reward description.
- Address.

Instagram is required. Valid formats are `@username` and Instagram profile URLs such as `https://instagram.com/username`. Invalid input displays `Instagram no válido` in Spanish or the English equivalent and disables the create-business action.

### Owner Protected Area

The owner shell uses a desktop sidebar and compact mobile navigation:

- `Dashboard`
- `Mi QR`
- `Escanear`
- `Clientes`
- `Ajustes`
- Logout

Dashboard metrics:

- Total customers.
- Visits today.
- Visits this week.
- Total stamps.
- Delivered rewards.

Dashboard shortcuts:

- Scan customer QR.
- Open registration QR.

### Customer Registration And Access

The public business QR points to a non-guessable business registration token. The mobile-first registration screen displays the business identity, brand color, required stamps, and reward before the form.

Required form fields:

- Full name.
- Phone country code and number.
- Email.
- Birth year, month, and day using three dropdowns.
- Acceptance of personal-data processing under Panama Law 81.

The registration button stays disabled until required fields are valid and consent is checked. After registration, the customer receives an email OTP. OTP codes expire after 10 minutes and allow a maximum of 5 attempts.

After successful OTP verification, the customer sees:

- Business identity and reward.
- Current stamps and required stamp count.
- Stamp circles.
- Personal QR code.
- Basic stamp and reward activity history.

Customers use OTP authentication to recover access from another browser or device. Phone remains required contact data, while email is the login and notification channel.

### Scanning And Stamp Management

The owner scanner requests camera access in the browser and reads the customer's personal QR token. If camera permission is denied or QR detection fails, the owner can search manually by name, phone, or email.

The owner customer-detail view displays stamp circles. Each tap adds one stamp immediately. Removing a stamp requires confirmation. Each add or removal creates an audit event.

Adding the final required stamp performs one PostgreSQL transaction:

1. Create the final stamp event.
2. Create an automatically delivered reward event.
3. Close the completed stamp cycle.
4. Start the next empty cycle.
5. Queue a reward email notification.

Removing stamps only affects the active cycle. A delivered reward from a completed cycle is not reversed from this screen.

## Data Model

### Core Entities

- `Owner`: owner account credentials and profile.
- `OwnerSession`: secure owner sessions.
- `Business`: business identity, contact data, logo URL, main color, address, Instagram, locale, and registration token.
- `LoyaltyProgram`: active required stamp count and reward text.
- `Customer`: canonical customer identity, name, phone, email, birth date, locale, and consent metadata.
- `Membership`: customer-to-business relationship, personal QR token, active cycle, and timestamps.
- `StampCycle`: stamp progress lifecycle for one membership.
- `StampEvent`: immutable `ADD` or `REMOVE` audit event with actor and timestamp.
- `RewardEvent`: immutable record for an automatically delivered reward.
- `OtpChallenge`: hashed code, expiration, failed-attempt count, used timestamp, and customer identity.
- `Notification`: queued, sent, or failed email record.

### Constraints

- One owner account manages one business in this version.
- Owner email is unique.
- Customer email is canonical and unique case-insensitively.
- A customer can join multiple businesses without duplicating their identity.
- Business registration tokens and membership QR tokens are non-guessable and unique.
- Passwords and OTP codes are stored only as hashes.
- Stamp modifications are append-only events.
- Protected API resources must belong to the authenticated owner's business.

## Data Fetching And Caching

Use SWR in containers and reusable hooks:

- `useDashboard`
- `useCustomers`
- `useCustomerDetail`
- `useBusiness`
- `useMembership`

SWR keys include request parameters such as identifiers, search text, filters, and pagination. Revisiting the same view with the same parameters uses cached data while SWR revalidates according to configuration.

Stamp mutations update visible progress optimistically, then revalidate:

- Customer detail.
- Customer list.
- Dashboard metrics.
- Customer membership card when applicable.

Rollback the optimistic UI if the API rejects a mutation.

## Services And Integrations

### PostgreSQL And Prisma

Use a Vercel-compatible managed PostgreSQL provider. Prisma defines schema, migrations, and transactions. Services in `server/` hold business rules rather than API Route handlers.

### Authentication

- Owners authenticate with email and password.
- Passwords use a modern adaptive hash.
- Owner sessions use secure, HTTP-only, same-site cookies.
- Customers authenticate with email OTP.
- OTP requests are rate-limited and stored as hashed challenges.

### Email

Use Resend for:

- Customer OTP.
- Stamp-added notification.
- Reward-completed notification.

Email templates support Spanish and English. If Resend fails, the primary database action remains committed and the `Notification` record is marked failed for retry.

### Logo Storage

Use Vercel Blob for logo uploads. Validate file type and size before upload. Store only the resulting URL in PostgreSQL.

### QR Codes

- Business QR encodes a public registration URL with the business registration token.
- Customer QR encodes an owner-facing lookup URL or token for the membership.
- QR rendering includes the uploaded logo when available.

## Internationalization

Spanish and English are included from the first release:

- Navigation.
- Public pages.
- Forms.
- Validation messages.
- Empty, loading, and error states.
- Emails.

Store locale preference on the owner or customer when known and fall back to a browser preference cookie.

## UI Direction

Use the supplied screenshots as structural references while improving clarity:

- Clean cards, restrained shadows, rounded controls, and configurable brand accents.
- Clear hierarchy around the reward and stamp progress.
- Owner screens optimized for desktop but fully usable on mobile.
- Customer screens designed mobile-first.
- Inline validation and disabled invalid actions.
- Labels, visible focus styles, keyboard support, loading states, and sufficient contrast.

## Error Handling

- Validation errors render inline and preserve entered form values.
- Unauthorized API requests return a consistent error payload and redirect protected screens to login.
- Missing or invalid QR tokens display a recoverable error screen.
- Camera errors provide manual search immediately.
- Failed optimistic mutations roll back and show a clear message.
- Failed email sends do not roll back stamp or reward transactions.
- Invalid logo uploads explain allowed type and maximum size.

## Testing Strategy

### Unit Tests

- Instagram validation.
- OTP expiration and attempt limit.
- Stamp progress calculation.
- Final-stamp reward and cycle-reset rules.
- Locale selection.

### Integration Tests

- Owner registration, login, session authorization, and onboarding.
- Customer registration, consent enforcement, OTP verification, and recovery.
- Business and customer token lookup.
- Add and remove stamp authorization.
- Atomic final-stamp transaction.
- Notification failure persistence.
- Settings updates.

### End-To-End Tests

- Owner signup through configured dashboard.
- Customer QR registration through OTP and card display.
- Owner camera-fallback search and manual stamp update.
- Stamp removal confirmation.
- Final stamp, automatic reward email record, and fresh cycle.
- Business settings update and Instagram validation.
- Spanish and English switching.

### Responsive Verification

Verify landing, onboarding, dashboard, QR page, scanner fallback, customer list, settings, customer registration, and digital card at representative desktop, tablet, and mobile widths.

## Reference Assets

The implementation should use the screenshots under `referencias/` as visual guidance, particularly:

- `referencias/cliente se registra/`
- `referencias/dueño de la tienda/`
- `referencias/lista clientes/`
- `referencias/qr/`
- `referencias/ajustes/`

## Implementation Boundary

This specification is intentionally scoped to one production-ready application release. Future work can extend the modular boundaries for branches, staff roles, additional notification channels, advanced reporting, and more complex loyalty rules without changing the core membership and event-history model.

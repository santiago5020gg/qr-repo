# Owner Brand Dashboard Design

## Objective

Make the owner experience feel visually consistent with the current landing page while making the configured business `primaryColor` drive brand accents across the owner flow.

The scope includes:

- `/`
- `/registro`
- `/ingresar`
- `/configurar-negocio`
- `/panel`
- `/panel/mi-qr`
- `/panel/escanear`
- `/panel/clientes`
- `/panel/ajustes`

## Current State

The landing page already has a distinctive visual language: warm background, rounded calls to action, strong typography, white/colored surfaces, and emerald/amber accents.

The dashboard and owner forms are plainer. Several interactive elements use hardcoded Tailwind colors such as `blue`, `indigo`, and `slate`, so changing the business primary color does not consistently affect buttons, navigation, QR rendering, or stamp controls.

## Design Direction

Use the landing page as the visual source of truth, adapted for an operational dashboard:

- Warm page background matching the landing tone.
- White work surfaces with restrained borders and shadows.
- Rounded controls and action areas that echo the landing buttons.
- Dense, readable dashboard layout rather than a marketing hero.
- Brand-colored accents powered by the saved business `primaryColor`.

The dashboard should feel connected to the landing page without copying the landing hero layout into owner tools.

## Brand Color Behavior

The configured business `primaryColor` must drive:

- Primary buttons in owner dashboard pages.
- Active and hover navigation state in the owner shell.
- The QR foreground color on `/panel/mi-qr`; the logo remains centered when present.
- Earned stamp circles in customer detail dialogs on `/panel/clientes`.
- Pending stamp borders/tints where stamp controls are shown.
- Existing program preview/accent areas that already receive `primaryColor`.

The color is configured through:

- `/configurar-negocio`
- `/panel/ajustes`

After creation or update, the existing business fetch should continue to provide the color to owner pages. No new route or database field is required.

## Architecture

Introduce a small shared brand-theme layer instead of replacing colors page by page.

Recommended implementation units:

- A client-safe color utility for validating/normalizing hex colors and deriving lightweight tints when needed.
- A themed owner shell surface that exposes CSS variables from `primaryColor`.
- Shared UI updates so `Button` can accept a brand color without duplicating inline styles in every screen.
- QR generation/rendering updates so SVG display and PNG download both use the configured color.
- Stamp editor updates so earned and pending stamps receive the brand color from their container.

The implementation should keep route files thin and preserve existing boundaries:

- `containers/` pass business color and orchestrate data.
- `components/` render styled UI.
- `lib/` holds reusable client-safe helpers.

## Page-Level Expectations

`/registro` and `/ingresar`:

- Use warm background and polished centered form card.
- Keep validation behavior and localized text.
- Primary submit buttons match the owner visual system. Before a business exists, use the platform default brand color.

`/configurar-negocio`:

- Use the same warm owner-auth surface.
- Keep the two-step flow.
- Use the selected draft `primaryColor` for onboarding primary actions once available.

Owner dashboard pages:

- Wrap content in the themed owner shell.
- Use landing-inspired background/surfaces, not isolated gray panels.
- Apply brand color to primary actions, active nav, QR, and stamp controls.

`/panel/mi-qr`:

- The visible QR foreground uses `primaryColor`.
- The downloadable PNG uses the same QR foreground color.
- Existing logo-in-center behavior remains unchanged.

`/panel/clientes`:

- Customer detail stamp controls use `primaryColor` for earned stamps.
- Pending stamps use a readable border/tint derived from the same color.
- Add/remove behavior and confirmation behavior remain unchanged.

## Error Handling

If a color is missing or invalid in client UI, fall back to `#6366F1`, matching the current default.

Do not expose security-sensitive tokens in logs or errors. QR values can continue to display where they already display today.

## Testing

Focused coverage should validate:

- `Button` or shared themed controls render with brand color when supplied.
- `BusinessQrCard` uses `primaryColor` for visible QR foreground.
- QR PNG generation accepts/applies a foreground color while keeping logo support.
- `StampEditor` applies `primaryColor` to earned and pending stamp controls.
- Owner shell navigation applies active brand styling.

Run focused tests during implementation, then complete the standard verification gate:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Run Playwright E2E if browser workflow changes need visual/runtime confirmation across dashboard routes.


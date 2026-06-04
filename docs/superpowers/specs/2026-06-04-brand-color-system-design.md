# Brand Color System Design

## Goal

The app should reflect each business brand color consistently across the public and owner experiences. The business already stores one configurable `primaryColor`; the UI will derive a usable brand palette from that value and apply it to actions, accents, selected states, and highlighted surfaces.

The color should make the product feel branded without flooding every screen. Neutral backgrounds, readable text, and predictable dashboard structure remain the base.

## Scope

Update these experiences to use the derived brand palette:

- Landing page
- `/panel`
- `/panel/mi-qr`
- `/panel/escanear`
- `/panel/clientes`
- `/panel/ajustes`
- Public customer registration at `/unirme/[token]`
- Customer verification/card surfaces where business brand context is available

## Palette Model

Create a small theme utility from the existing business `primaryColor`:

- `primary`: the configured brand color
- `primaryHover`: a darker interactive state
- `contrast`: readable text color over `primary`
- `soft`: a very light brand-tinted background
- `surface`: a slightly stronger brand-tinted panel background
- `border`: a brand-tinted border color
- `mutedText`: neutral supporting text, not brand-tinted

The utility must tolerate invalid or missing color values by falling back to the current default brand color.

## Visual Rules

Use the strong brand color for:

- Primary buttons
- Active navigation state
- Important links
- QR download and scanner start actions
- Earned stamps and progress indicators
- Focus rings and selected controls

Use soft brand colors for:

- Dashboard highlights
- Active navigation backgrounds
- Metric and reward accents
- QR card framing
- Scanner status panels
- Customer filters and selected rows

Keep neutral colors for:

- Main page backgrounds
- Body copy
- Tables and dense data surfaces
- Secondary buttons
- Error, warning, and success states

## Component Strategy

Introduce reusable styling primitives instead of scattering inline color logic:

- A brand theme utility in `lib`
- Optional CSS variables on page shells or panels
- Shared button/input/card variants where the codebase already has component boundaries

Owner pages should get the brand theme from `useBusiness`. Public customer pages should use the public business or membership payload already returned by their APIs.

## Page Behavior

When the owner changes and saves `primaryColor` in settings, SWR revalidation should update the business data and all pages using that data should render the new palette automatically. No full page reload should be required.

The settings page should show an immediate preview using the currently selected color before save. Persisted app-wide changes occur after saving successfully.

## Accessibility

Buttons and text placed on the brand color must use computed contrast text. Soft surfaces must keep dark neutral text. Focus states should remain visible for very light and very dark brand colors.

## Testing

Add focused tests for:

- Palette derivation from valid, invalid, light, and dark colors
- Primary button contrast choice
- Settings preview updates when the selected color changes
- Representative owner page receiving brand theme props or variables

Run targeted tests, typecheck, and production build after implementation.

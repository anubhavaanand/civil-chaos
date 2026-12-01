# Design system — Dream of The Holy Himalayas

Read this before touching anything in `apps/web/src`. It supersedes
`.stitch/DESIGN.md` in git history, which described an earlier glassmorphic theme
and must not be used as a reference.

## The idea in one line

A warm graphite ground, warm off-white type, one marigold accent, hairline rules,
and the route's own elevation profile as the recurring graphic. Nothing glows.

## Why not the obvious thing

The previous theme was near-black plus a single cyan accent, glass on every
surface, `shadow-2xl` everywhere, and monospace on every label to make ordinary
text look "technical". That combination is what a generated landing page looks
like, not what a Uttarakhand trekking agency looks like. It also read as cold:
the subject is a village, a family of guides, and a lot of daylight.

## Palette

Defined once in `apps/web/src/styles/tokens.css`. Never write a literal colour
outside that file.

| Token | Value | Use |
| --- | --- | --- |
| `--ink-000` | `#0e1113` | page ground |
| `--ink-100` | `#151a1d` | raised surface: cards, panels, tables |
| `--ink-200` | `#1d2428` | hover, secondary fill |
| `--ink-300` | `#2a3237` | hairline border, divider |
| `--ink-400` | `#3a444b` | focus / strong separation |
| `--paper` | `#ede8e1` | primary text. **Not** `#fff` |
| `--paper-dim` | `#a8a29a` | secondary prose |
| `--paper-faint` | `#6e6a64` | metadata, disabled |
| `--flame` | `#e8a33d` | the only accent, marigold |
| `--flame-deep` | `#c0762a` | accent hover |
| `--moss` | `#8fa98a` | success, seats open, included |
| `--rust` | `#b5563f` | error, closed, excluded |

The accent covers **under 5% of any viewport**. If a screen is more than a thin
edge of marigold, something is wrong.

## Type

- **Spectral** — headlines and prose. A serif, deliberately: it is what a
  mountaineering monograph uses, and it stops the site reading as a product page.
- **Geist Sans** — interface chrome: navigation, buttons, labels, form fields.
- **Geist Mono** — figures only: altitudes, distances, prices, dates, coordinates.
  Applied with `.t-figure`, which sets tabular numerals.
- **Never** monospace a label. `.t-label` is the label style: sans, 11 px,
  `0.09em` tracking, uppercase, `--paper-faint`.

Roles: `.t-hero`, `.t-h1`, `.t-h2`, `.t-h3`, `.t-lead`, `.t-prose`, `.t-label`,
`.t-figure`. Measure is capped at `68ch`.

## Form

- Radii: `--r-xs` 2, `--r-sm` 4, `--r-md` 6. Nothing rounder, except the
  skip-link. No `rounded-2xl`, no `rounded-3xl`, no pills.
- **No shadows** except `--shadow-nav` under the floating navigation.
  Depth comes from `--ink-100` and a 1 px `--ink-300` border.
- **No backdrop blur** except the sticky nav, which floats over photography.
  That is the only defensible use on this site.
- No gradients except the hero scrim, which exists to make text legible over an
  image.
- Hairline rules (`.hairline`, or `border-ink-300`) separate things. Reach for a
  rule before reaching for a card.

## Buttons

`.btn` plus `.btn-primary` (marigold fill) or `.btn-ghost` (hairline). One primary
action per view. The press state is `scale(.985)` over 160 ms.

## Photography

Import through `astro:assets` via `components/RouteImage.astro`. Never reference
`public/`. Never use a remote URL. See `src/assets/photos/README.md` for what the
agency needs to shoot.

## Motion

`transform` and `opacity` only, 160–220 ms, `--ease-snappy`. Respect
`prefers-reduced-motion` (handled globally in `global.css`). The View Transitions
hero morph between a `TrekCard` and a trek detail page is intentional; keep it.

## Banned

These are checked by `scripts/design-lint.sh` in CI:

- `backdrop-blur` outside the navigation
- `shadow-2xl`, `shadow-xl`, `shadow-lg`
- `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-full` on panels
- Any 6-digit hex colour in `src/pages` or `src/components`
- `font-mono` used as a class (use `.t-figure` or `.t-label`)
- The words "Strapi", "CMS", "API" or "telemetry" in customer-facing copy

## Not to be rebuilt

Removed deliberately, do not reintroduce: an AI chat widget, a trek readiness
quiz, an "AMS diagnostic lab", a weather widget, a count-up statistics band, and a
card/matrix view switcher. None of them served a traveller trying to choose a
route.

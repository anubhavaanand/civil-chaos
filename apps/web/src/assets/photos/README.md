# Route photography

The three files here (`ridge.jpg`, `snowline.jpg`, `valley.jpg`) are **optimised
stand-ins**, not the agency's own photographs. They exist so the layout can be
built against real image dimensions and aspect ratios. Replace them in place —
same filenames, no code changes.

## What to request from Dream of The Holy Himalayas

Shoot or collect at minimum:

| Slot | File | Subject | Count |
| --- | --- | --- | --- |
| Hero | `ridge.jpg` | Dawn ridgeline from the Mautar approach | 1 |
| Snow route | `snowline.jpg` | A winter high pass, trekkers at distance | 1 |
| Valley | `valley.jpg` | Camp at dusk, tents lit, valley below | 1 |
| Guides | `guide-portrait.jpg` | One lead guide, waist up, on trail | 1–2 |
| Group | `group.jpg` | A full batch stopped on trail | 1 |
| Per route | `route-<slug>.jpg` | One establishing frame per route | 10 |

Requirements:

- Original files, at least 2400 px on the long edge. Phone photos at full
  resolution are fine — do not send WhatsApp-compressed versions.
- Landscape for cards and heroes; portrait only for guide portraits.
- Written consent from every identifiable person, including trekkers.
- Tell us the location and month for each frame so captions are accurate.

## Rules when adding images

- Import through `astro:assets` (`import img from '../assets/photos/x.jpg'`),
  never reference from `public/`. Astro then emits AVIF + WebP at the widths
  requested and hashes the filename.
- One aspect ratio per slot, declared in the component, so layout never shifts.
- `alt` describes the place, not the file. `hero-himalayas.jpg` becomes
  "Ridge line above Village Mautar at first light".
- No Unsplash or remote URLs anywhere in `src/`.

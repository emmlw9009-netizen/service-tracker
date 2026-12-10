# Clean Track Exterior Cleaning — Design

**Idea:** a local crew, not a corporation. The page is blue and white like clean glass and sky,
with one warm gold, the color of their holiday lights, reserved for the things you press.
Real job photos from the crew's Instagram, shown a few at a time, never as a wall of pictures.

## Color
| Token | Value | Role |
| --- | --- | --- |
| `--blue` | `#1652D9` | Brand. Logo, links, tabs, selected options, progress, the facts band. White text on it 6.5:1 |
| `--blue-deep` | `#0E3FAF` | Blue hover |
| `--blue-soft` | `#DCE7FB` | Progress track, text on the blue band |
| `--navy` | `#0D1B33` | Headings and body text, footer background |
| `--ink-2` | `#3B4A66` | Secondary text (8.9:1 on white) |
| `--muted` | `#56637D` | Captions, hints (6.0:1 on white) |
| `--paper` | `#FFFFFF` | Page |
| `--tint` | `#F1F5FD` | Alternate sections, inputs, selected tiles |
| `--line` | `#DAE2F0` | Borders |
| `--gold` | `#F5B52E` | **Accent, actions only.** Every primary button, the mobile estimate bar, stars, text selection. Navy text on it (9.4:1) |
| `--gold-deep` | `#E39E0E` | Gold hover |

Rule: gold never appears as text or decoration; if it's gold, you can press it (stars excepted).

## Typography
- **Display:** Archivo, width 110, weight 800. Headings and the wordmark.
- **Body:** Figtree 400–700. Friendly, rounded, readable on phones.
- Hero clamp(40–70px), section titles clamp(32–50px), body 17px, line-height 1.6.

## Shape
Radius 12 (buttons, inputs), 16 (tiles), 20–24 (photos, cards). Pills for tabs and choices.
One shadow: `0 24px 48px -28px rgb(13 27 51 / .45)`. Content width 1200px.

## Components
- **Hero story:** a portrait, Instagram-style story of real jobs. Bars along the top, tap right for next,
  left for back, press and hold to pause, 5 s a slide with a slow zoom. Stops when off screen; no
  auto-advance with reduced motion. A `<video>` slide plays through before moving on (drone footage goes here).
- **Service tabs:** one service at a time: photo, short copy, ticks, and a gold "Price my …" button that
  opens the estimate at step 2 with that service picked.
- **Estimate:** three steps (services → home → contact) with a progress bar. Ends in a prefilled text message.
- **Squeegee window:** canvas grime over a real job photo; wipe to clean.
- **Mobile estimate bar:** gold, appears after the hero, hides over the squeegee and the estimate.

## Imagery
- Photos: the business's own Instagram (`assets/photos/`), 1600px, metadata stripped.
- About 12 photos on the page: 6 in the hero story, 1 per service tab, 1 in the squeegee window.
- Icons: inline SVG line icons, 2px stroke, blue. No emoji.

# Clean Track Exterior Cleaning — Design

**Idea:** the work is the design. Real job photos from the crew's Instagram carry every section;
the interface stays quiet, white and precise, like a freshly cleaned pane. One blue accent
("pure water") for actions. Night appears only where the lights work lives.

## Color
| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#0E1114` | Headings, body text on light |
| `--ink-2` | `#3E4650` | Secondary text on light (9.6:1 on white) |
| `--muted` | `#5C6672` | Captions, meta (5.9:1 on white) |
| `--paper` | `#FFFFFF` | Page background |
| `--mist` | `#F2F4F6` | Alternate section background, inputs |
| `--line` | `#E1E5EA` | Rules and borders |
| `--brand` | `#0B5FFF` | **Primary.** Buttons, links, focus. White text on it (5.1:1) |
| `--brand-deep` | `#0848C4` | Primary hover |
| `--night` | `#0B0D10` | Lights section, footer |
| `--on-night` | `#E9EDF1` / `--on-night-2` `#A9B3BD` | Text on night |
| `--star` | `#F5A524` | Rating stars only |

## Typography
- **Display:** Archivo, width 112–125, weight 800. Headings and the wordmark.
- **Body:** Inter 400/500/600.
- Scale: 13 / 15 / 17 (body) / 20 / 28 / clamp(32–52) section titles / clamp(40–76) hero.
- Line-height 1.6 body, 1.02–1.1 headings. Paragraphs max 62ch. Sentence case everywhere.

## Spacing and shape
4-based scale; section padding `clamp(64px, 9vw, 128px)`; content width 1240px.
Radius 8 (buttons, inputs), 14 (photos and cards). One shadow: `0 20px 50px -24px rgb(14 17 20 / .35)`.

## Components
- **Buttons:** primary (brand fill, white text), outline (current color), ghost on video. 52px tall, 8px radius. Focus: 3px brand ring with 3px offset.
- **Photo card:** real photo, bottom gradient, title + one line over it. Used for services and work.
- **Nav:** transparent over the hero, white with ink text after scrolling. Phone number always visible.
- **Form:** one calm column of 52px inputs on mist fill.

## Imagery
- Photos: the business's own Instagram (`assets/photos/`), resized to 1600px, metadata stripped.
- Hero video: licensed stock (Mixkit, Coverr; free for commercial use) until the owner's drone footage arrives. Same file names: `assets/hero.mp4`, `hero.webm`, `hero-poster.jpg`.
- Icons: 1.75px line icons, inline SVG. No emoji, no illustrations.

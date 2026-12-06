# Clean Track Exterior Cleaning — Design

**Idea: "Clear by day. Bright by night."** The business does two things: glass you can't see
and lights you can't miss. The site moves between the two. Daylight sections are crisp,
cool and white like clean glass. Night sections are deep blue-black, lit by a warm string-light glow.
Direction set without UXKIN references (no plan on the account); decisions below are from the brief.

## Color
| Token | Value | Role |
| --- | --- | --- |
| `--night-900` | `#07111B` | Night section background, footer |
| `--night-800` | `#0E1C2A` | Cards on night sections |
| `--night-600` | `#2A3B4D` | Borders on night |
| `--glass-50`  | `#F6FAFC` | Day section background |
| `--glass-100` | `#E8F1F6` | Alternate day background, input fill |
| `--glass-300` | `#C4D6E2` | Borders and rules on day |
| `--ink`       | `#0B1722` | Body text on day (17:1 on glass-50) |
| `--ink-soft`  | `#4A5D6E` | Secondary text on day (6.4:1) |
| `--frost`     | `#DCE7EF` | Body text on night (14:1 on night-900) |
| `--frost-soft`| `#9DB0C0` | Secondary text on night (8:1) |
| `--glow`      | `#FFB547` | **Primary.** Buttons, key links, the light motif. Ink text on it (10:1) |
| `--glow-deep` | `#E8962A` | Primary hover |
| `--clear`     | `#3FA9D8` | **Accent.** Water, squeegee, window details only. Never for text on white |
| `--success` `#2F9E6B` · `--error` `#D64545` | | Form states |

No gradients except two purposeful ones: the dark scrim over the hero video, and the soft
amber bloom behind the lights section.

## Typography
- **Display:** Bricolage Grotesque 600/800, tight tracking (-0.02em). Headings only.
- **Body:** Figtree 400/500/700.
- Scale (rem): 0.875 / 1 / 1.125 / 1.375 / 1.75 / 2.5 / clamp(2.75–5.5) hero. Body 1.0625rem, line-height 1.6; headings 1.05–1.15.
- Measure: 62ch max for paragraphs. Small caps-style eyebrow: 0.8125rem, 700, +0.14em, uppercase.

## Spacing
4-based: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Section padding `clamp(72px, 10vw, 140px)`.
Content width 1200px; text blocks 680px.

## Shape and depth
Radius: 6 (inputs, chips), 14 (cards), 999 (buttons, pills). One shadow on day
(`0 18px 40px -18px rgb(11 23 34 / .25)`), one glow on night (`0 0 40px rgb(255 181 71 / .35)`).

## Components
- **Button primary:** glow fill, ink text, pill, 52px tall. Hover glow-deep + lift 1px. Focus: 3px `--clear` ring, 3px offset. Disabled 45% opacity.
- **Button secondary:** 1.5px border in current text color, transparent. **Quiet:** text + arrow.
- **Nav:** transparent over the hero, turns solid night with blur after scroll. Phone number always visible; "Free quote" button.
- **Cards:** used only where items are truly parallel (services). Not three identical cards in a row: services are two large panels (Windows / Lights) plus a strip of add-ons.
- **Inputs:** 52px, glass-100 fill, 6px radius, label above, clear focus ring.
- **Footer:** night-900, contact, service area, hours, socials.

## Imagery and icons
- Real job footage and photos first (hero video, before/after). Until supplied, clearly marked placeholders.
- Icons: Lucide-style 1.75px stroke line icons, inline SVG. No emoji.
- Motion: slow and calm. String lights twinkle on night sections; respects `prefers-reduced-motion`.

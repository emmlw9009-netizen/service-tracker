# Clean Track Exterior Cleaning website

A static site: `index.html`, `styles.css`, `main.js` and `assets/`. No build step. Open it with any static
server (`python3 -m http.server` from this folder) or upload the folder to any host.
Design decisions are in [DESIGN.md](DESIGN.md).

## Still to fill in (search the code for `TODO(owner)`)
| What | Where |
| --- | --- |
| Real hero footage | Replace `assets/hero.mp4`, `assets/hero.webm` and `assets/hero-poster.jpg` (same names). Landscape, 10–20 s, no audio, under ~8 MB. The current film is a rendered placeholder made by `tools/render-hero.mjs`. |
| The 4 Google reviews | `index.html`, Reviews section: replace the two dashed placeholder cards with the real text and names. |
| Towns served | `index.html`, quote section: `[your city]`. |
| Exact services | `index.html`, Services: confirm the window checklist and holiday vs. permanent lighting. |
| Logo | The mark in the nav and footer is a stand-in. |

## How the quote form works
There is no server. Submitting opens the visitor's messages app with a prefilled text to (785) 727-6435.
To receive requests by email instead, point the form at a form service (Formspree, Netlify Forms, etc.).

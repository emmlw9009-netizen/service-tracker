# Clean Track Exterior Cleaning website

A static site: `index.html`, `styles.css`, `main.js` and `assets/`. No build step. Open it with any static
server (`python3 -m http.server` from this folder) or upload the folder to any host.
Design decisions are in [DESIGN.md](DESIGN.md).

## Media
| What | Where |
| --- | --- |
| Hero video | `assets/hero.mp4`, `assets/hero.webm`, `assets/hero-poster.jpg`. Currently licensed stock footage (Mixkit and Coverr, free for commercial use, no credit required). Replace with the drone footage under the same names: landscape, 10–20 s, no audio, under ~8 MB. |
| Photos | `assets/photos/`, all from the business's Instagram (@cleantrackservicesks), resized to 1600 px with location data removed. |
| Squeegee window | `assets/photos/window-field-view.jpg` is the photo under the dirty glass. Any portrait window photo works. |

## To confirm with the owner
- Main phone: the site uses (785) 727-6435 (Google). Instagram also lists (785) 760-3639, shown as the holiday lights line.
- Storm windows "from $29.99" comes from an Instagram post. Remove it if the price has changed.
- The Google rating (5.0, 4 reviews) is typed in by hand. Update it as reviews come in.

## How the estimate form works
There is no server. Submitting opens the visitor's messages app with a prefilled text to (785) 727-6435.
To receive requests by email instead, point the form at a form service (Formspree, Netlify Forms, etc.).

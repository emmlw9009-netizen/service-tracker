# Clean Track Exterior Cleaning website

A static site: `index.html`, `styles.css`, `main.js` and `assets/`. No build step. Open it with any static
server (`python3 -m http.server` from this folder) or upload the folder to any host.
Design decisions are in [DESIGN.md](DESIGN.md).

## Media
| What | Where |
| --- | --- |
| Hero story | The six slides at the top of `index.html` (`.story__slide`). Each has a photo and a `data-caption`. |
| Drone footage | Add it as the first hero slide: `<li class="story__slide is-on" data-caption="..."><video src="assets/drone.mp4" muted playsinline></video></li>` and remove `is-on` from the old first slide. It plays through, then the story moves on. Keep it under ~8 MB, no audio. |
| Photos | `assets/photos/`, all from the business's Instagram (@cleantrackservicesks), resized to 1600 px with location data removed. |
| Squeegee window | `assets/photos/window-field-view.jpg` is the photo under the dirty glass. |

## To confirm with the owner
- Main phone: the site uses (785) 727-6435 (Google). Instagram also lists (785) 760-3639, shown as the holiday lights line.
- Storm windows "from $29.99" comes from an Instagram post. Remove it if the price has changed.
- The Google rating (5.0, 4 reviews) is typed in by hand. Update it as reviews come in.

## How the estimate works
Three steps: services, home details, contact. There is no server. The last step opens the visitor's messages app with a prefilled text to (785) 727-6435.
To receive requests by email instead, point the form at a form service (Formspree, Netlify Forms, etc.).

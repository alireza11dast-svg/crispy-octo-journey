# HORUS founder portrait intake

## Active gallery

The biography page contains one gallery inside the founder section. It uses three recently supplied transparent portraits and one older transparent mirror portrait.

| Image | Gallery role | Alpha / treatment |
|---|---|---|
| `Blue Japan Football Jersey Portrait.png` | 01 · Blue Japan profile | PNG alpha; original pixels preserved; cigarette absent from supplied cutout |
| `Slicked-Back Bearded Man in Green Polo.png` | 02 · Olive green profile | PNG alpha; original pixels preserved |
| `Bearded Man Portrait Cutout.png` | 03 · Front-facing black outfit | PNG alpha; original pixels preserved |
| `assets/founder/portrait-mirror.png` | 04 · Mirror archive | PNG alpha; original pixels preserved |

The active website uses the original image files directly. The circular 3D portal, subject depth, rim light, reflections, shadows and parallax are CSS presentation layers. No face pixels are regenerated, face-swapped or retouched.

## Archived source

`assets/founder/portrait-billiards.png` is retained but excluded from the gallery: it is an RGB PNG without an alpha channel, and the checkerboard background is baked into its pixels. It needs a genuine background-removal pass before it can be used as a transparent pop-out portrait.

The retired multi-frame composition images and scene-board images have been removed from the preview deployment. The old separate Metal Liquid Visual Lab page has also been removed; its visual direction is integrated into the original site.

## Interaction and performance

- The site-wide background is rendered with Canvas 2D: one draw on initial load and a debounced redraw on viewport resize. A reusable 192×192 grain tile supplies texture. There is no OGL/WebGL renderer, continuous animation loop, or pointer/scroll-reactive background.
- The portrait halo is a 3D-styled CSS ring with layered specular highlights and depth shadows. Portrait presentation may respond to pointer and chapter/scroll state independently of the static site background.
- Portrait navigation works by direct buttons, previous/next, touch swipe and keyboard.
- Sound is synthesized locally with the Web Audio API and remains opt-in.
- Reduced-motion preferences, mobile density and a CSS fallback are supported.

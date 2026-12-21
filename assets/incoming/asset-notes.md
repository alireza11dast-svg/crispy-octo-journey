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

- The current preview background is a lightweight Canvas 2D grain texture with layered CSS lighting. Earlier OGL/WebGL liquid-metal experiments are not part of the current deployed preview.
- The portrait halo is a 3D-styled CSS ring with layered specular highlights, depth shadows, pointer tilt and scroll-linked motion.
- Portrait navigation works by direct buttons, previous/next, touch swipe and keyboard.
- Sound is synthesized locally with the Web Audio API and remains opt-in.
- Reduced-motion preferences, mobile density and a CSS fallback are supported.

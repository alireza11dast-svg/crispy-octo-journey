# Founder image assets

The active founder gallery uses four individual portraits in a single interactive frame:

- Three newly supplied portrait PNGs from `assets/incoming/`.
- One earlier mirror portrait, `portrait-mirror.png`, as an archive frame.

The three new PNGs and the mirror portrait contain genuine alpha transparency. Their original pixels, face details, clothing and proportions are preserved. Website depth is created non-destructively with CSS 3D transforms, lighting layers and shadows.

`portrait-billiards.png` is retained as an archived source, but is not displayed because its checkerboard background is baked into the RGB image and the PNG has no alpha channel. It needs a proper cutout before it can join the pop-out gallery.

The former multi-frame compositions and scene boards have been removed from the preview deployment. The standalone visual-lab page has been retired. The current preview uses a lightweight Canvas 2D texture; the earlier WebGL liquid-metal concept is not currently active.

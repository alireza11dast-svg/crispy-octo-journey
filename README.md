# HORUS Founder Biography

A responsive, Persian-first founder biography and selected-work page for HORUS.

**Preview:** https://alireza11dast-svg.github.io/crispy-octo-journey/

This repository is the preview implementation for the HORUS founder page. The preview branch is intentionally separate from `main` and from the public `hrus.ir` website.

## Project structure

- `index.html` — page structure, navigation, founder story, portrait gallery, work portfolio, and contact links.
- `style.css` — core visual system and page components.
- `layout-polish.css` — responsive release overrides, stacking order, overflow containment, focus styles, and portrait control layout.
- `script.js` — navigation, portrait selection, keyboard/touch controls, scroll state, optional UI sound, and lazy Telegram embeds.
- `scene.js` — site-wide liquid-metal WebGL surface and the 3D Torus portal aligned with the portrait frame.
- `assets/founder/` — retained founder source/archival portraits.
- `assets/incoming/` — supplied transparent portrait cutouts used in the active gallery.
- `docs/portfolio-media-map.md` — source and mapping notes for portfolio media.
- `docs/release-checklist.md` — preview release gates and acceptance criteria.
- `tests/founder-experience.test.mjs` — static integration/regression checks.
- `tests/browser-audit.mjs` — Playwright, responsive, interaction, and axe accessibility checks.
- `tests/lighthouse-summary.mjs` — summarizes Lighthouse performance and quality reports.

## Visual and interaction model

The page is a single continuous experience:

- One global liquid-metal background, rendered with OGL 1.0.11 and a CSS fallback.
- One founder gallery embedded in the founder section.
- Three supplied founder portraits plus one archived transparent portrait.
- A 3D Torus portal and layered CSS lighting around the original transparent subject pixels.
- Portrait navigation by buttons, tabs, RTL keyboard arrows, and horizontal touch swipe.
- Optional sound generated locally with Web Audio; sound is off until explicitly enabled.
- Reduced-motion support and reduced visual effects on coarse-pointer devices.
- Portfolio media embeds load only after an explicit visitor action.

Portrait source files are retained unchanged. Presentation effects are CSS/WebGL layers; face pixels are not regenerated or replaced.

## Preview deployment

The `horus-biography-preview` branch deploys to GitHub Pages through `.github/workflows/pages.yml`.

The workflow:
1. Checks JavaScript syntax, local references, required portrait PNG dimensions/alpha, duplicate gallery sections, portfolio media count, and static integration assertions.
2. Publishes the branch preview.
3. Runs Playwright checks at desktop, laptop, tablet, mobile, and narrow-mobile sizes.
4. Runs axe checks against WCAG 2.2 A/AA tags.
5. Runs Lighthouse for mobile and desktop and stores JSON reports.
6. Uploads screenshots and audit reports as workflow artifacts.

The preview is kept `noindex`. Do not merge this branch into `main` or change `hrus.ir` as part of preview QA. Production promotion requires a separate explicit release decision.

## Local development

This is a static site and does not require a paid API key or backend service.

Serve the repository root with any static HTTP server. The WebGL scene imports the pinned OGL module from jsDelivr; if the module or WebGL context is unavailable, the CSS fallback remains visible.

Run the static integration checks with:

```bash
node tests/founder-experience.test.mjs
node --check script.js
node --check scene.js
```

The browser audit runs in GitHub Actions with Playwright, Chromium, and axe-core Playwright. Lighthouse reports are generated in the same workflow.

## Release status

The active branch is a preview release candidate. See the latest GitHub Actions run and the release checklist before declaring a production release.

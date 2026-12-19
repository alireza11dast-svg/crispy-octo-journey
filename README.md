# HORUS Founder Biography

A Persian-first, responsive founder biography and selected-work page for HORUS.

**Live preview:** https://alireza11dast-svg.github.io/crispy-octo-journey/

This is an independently deployed public preview on the `horus-biography-preview` branch. It is not the production `hrus.ir` website and is not merged into `main`.

## Experience and visual system

- One continuous founder biography and portfolio experience.
- Dark forest-green textured background with restrained jade and bronze lighting.
- A single Canvas 2D backdrop: one reusable 192×192 grain tile, drawn on load and viewport resize only. No WebGL renderer, continuous animation loop, scroll reaction, or pointer-driven background parallax.
- Simplified custom pointer with one ring and one center dot; disabled for coarse pointers and reduced-motion preferences.
- One founder portrait gallery in the biography section.
- Three supplied founder portraits plus one archived portrait. Original portrait pixels are retained; transparent responsive WebP derivatives are generated at build time.
- Portrait navigation supports buttons, RTL keyboard arrows, Home/End, touch swipe, and story-scroll synchronization.
- Optional interaction audio is off by default.
- 14 public Telegram media posts are click-to-load and link to their source posts.
- Portfolio project statuses are retained; missing project-specific PNG logos are not fabricated or replaced with unrelated brand marks.

## Repository structure

- `index.html` — page structure, metadata, biography, portfolio, and contact links.
- `style.css`, `layout-polish.css`, `portrait-presence.css`, `visual-refinement.css` — visual system and responsive presentation.
- `script.js`, `portrait-presence.js`, `scene.js` — interactions, scroll-linked portrait presence, and static Canvas 2D backdrop.
- `assets/founder/` and `assets/incoming/` — original portrait assets.
- `assets/optimized/` — build-generated responsive WebP portraits and social preview image.
- `docs/portfolio-media-map.md` — source and mapping notes for portfolio media.
- `docs/release-checklist.md` — release gates and acceptance criteria.
- `tests/founder-experience.test.mjs` — static integration/regression checks.
- `tests/browser-audit.mjs` — Playwright responsive, interaction, and axe accessibility checks.
- `tests/lighthouse-summary.mjs` — Lighthouse report summary.

## Preview deployment and verification

The `horus-biography-preview` branch deploys to GitHub Pages through `.github/workflows/pages.yml`.

The workflow validates static references and assets, generates responsive transparent WebP portraits, deploys the page, runs Playwright/Chromium at desktop, laptop, tablet, mobile, and narrow-mobile sizes, runs axe accessibility checks, runs mobile and desktop Lighthouse audits, and uploads evidence.

Latest successful run: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50509277464

Verified in run #252:
- Browser audit passed at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- No horizontal overflow at the five tested viewports.
- Zero axe violations at the five tested viewports.
- No page JavaScript errors.
- Custom cursor alignment within 2 CSS px at desktop viewports; exactly two cursor elements and no trail nodes.
- Lighthouse mobile: Performance 98, Accessibility 100, Best Practices 100, SEO 100.
- Lighthouse desktop: all four categories 100.
- Mobile lab metrics: LCP 1,924 ms, CLS 0.053, TBT 8 ms.
- Desktop lab metrics: LCP 478 ms, CLS 0.015, TBT 0 ms.

Lighthouse is a lab measurement, not field-user telemetry. The remaining non-blocking diagnostic is the network dependency-tree insight. Evidence artifact: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50509277464/artifacts/17318267705

## Local development

The page is static and has no paid API or backend requirement. Serve the repository root with any static HTTP server.

Run static checks:

```bash
node tests/founder-experience.test.mjs
node --check script.js
node --check scene.js
node --check portrait-presence.js
```

The browser audit runs in GitHub Actions with Playwright, Chromium, and axe-core Playwright. Lighthouse reports are generated in the same workflow.

## Production promotion boundary

The current GitHub Pages preview is deployed and publicly shareable. The production website source and deployment route for `hrus.ir` have not been verified, so this repository must not be merged into `main` or treated as a production replacement.

If the production source remains unavailable, an independent hostname such as `bio.hrus.ir` is a possible static-hosting route. It requires owner-controlled DNS and GitHub domain verification. Before promotion:
1. Confirm the final hostname and DNS owner.
2. Verify the custom domain in GitHub.
3. Add the exact DNS record required by GitHub Pages.
4. Configure the repository's Pages custom domain and enforce HTTPS.
5. Update canonical, Open Graph, Twitter, structured-data, social-image, and sitemap URLs together.
6. Re-run the complete browser, accessibility, and Lighthouse workflow against the final hostname.
7. Keep this preview available until production verification is complete.

Official reference: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

# HORUS Founder Biography

A Persian-first, responsive biography and selected-work page for HORUS.

**Live preview:** https://alireza11dast-svg.github.io/crispy-octo-journey/

The founder's correct display name is **علیرضا دستمال‌بافی**. The first name «حسام» is not used in this project.

This is an independently deployed public preview on `horus-biography-preview`. It is not the production `hrus.ir` website and is not merged into `main`.

## Experience and visual system

- One continuous founder biography and portfolio experience.
- Dark forest-green textured background with restrained jade and warm bronze accents.
- Founder portraits are prominent in the hero and the dedicated biography gallery.
- Three supplied founder portraits plus one archived portrait. Original image pixels and facial details are preserved; transparent responsive WebP derivatives are generated at build time.
- Portrait navigation supports buttons, RTL keyboard arrows, Home/End, touch swipe, and story-scroll synchronization.
- The full page uses vertical scrolling; the 14-card portfolio is a native horizontal snap rail with touch/trackpad scrolling, Shift+wheel, previous/next buttons, progress indicator, and keyboard navigation.
- Biography chapters use restrained diagonal reveal transitions tied to normal vertical reading. Native wheel/touch input is not hijacked.
- The background is one Canvas 2D draw on load and resize using one reusable 192×192 grain tile. No WebGL renderer, continuous animation loop, or pointer/scroll-reactive background.
- Custom pointer uses one ring and one center dot; disabled for coarse pointers and reduced-motion preferences.
- Optional interaction audio is off by default.
- 14 public Telegram media posts are click-to-load and link to their source posts.
- Portfolio project statuses are retained. Missing project-specific PNG logos are not fabricated or replaced with unrelated brand marks.
- The project index explicitly includes Body Anatomy Atlas and Dental Atlas, with concise descriptions of their interactive 3D structures.
- Founder biography includes the verified B.A. in Physical Education from Islamic Azad University and sports interests in billiards/table tennis trick shots; no age, awards, or unverified chronology is invented.
- Education is represented in the visible profile and Person structured data.

## Repository structure

- `index.html` — page structure, metadata, verified founder biography and education, portfolio, and contact links.
- `style.css`, `layout-polish.css`, `portrait-presence.css`, `visual-refinement.css`, `luxury-scroll.css` — visual system, responsive layout, profile facts, and scroll presentation.
- `script.js`, `portrait-presence.js`, `scroll-experience.js`, `scene.js` — interactions, portrait presence, horizontal portfolio rail, and static Canvas 2D backdrop.
- `assets/founder/` and `assets/incoming/` — original portrait assets.
- `assets/optimized/` — build-generated responsive WebP portraits and social preview image.
- `docs/portfolio-media-map.md` — source and mapping notes for portfolio media.
- `docs/release-checklist.md` — release gates and acceptance criteria.
- `tests/founder-experience.test.mjs` — static integration/regression checks.
- `tests/browser-audit.mjs` — Playwright responsive, interaction, and axe accessibility checks.
- `tests/lighthouse-summary.mjs` — Lighthouse report summary.

## Preview deployment and verification

The `horus-biography-preview` branch deploys to GitHub Pages through `.github/workflows/pages.yml`.

Latest successful workflow before the profile-facts update: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50860997259

Verified in run #299:
- Static validation and responsive portrait generation passed.
- GitHub Pages deployment completed successfully.
- Playwright/Chromium passed at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- No horizontal document overflow at the five tested viewports.
- All 14 portfolio cards revealed successfully at all five viewport sizes.
- Horizontal portfolio previous/next controls, RTL keyboard navigation, and Shift+wheel scrolling passed.
- axe accessibility audit: zero violations at all five viewport sizes.
- No page JavaScript errors.
- Lighthouse mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 100.
- Lighthouse desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 100.
- Mobile lab metrics: LCP 1,931 ms, CLS 0.0070, TBT 7 ms, FCP 1,644 ms.
- Desktop lab metrics: LCP 465 ms, CLS 0.0082, TBT 0 ms, FCP 465 ms.

Lighthouse is a lab measurement, not field-user telemetry. Non-blocking diagnostics in run #299: network dependency-tree insight on mobile and desktop, plus forced reflow on desktop. Evidence artifact: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50860997259/artifacts/17464506680

## Local development

The page is static and has no paid API or backend requirement. Serve the repository root with any static HTTP server.

Run static checks:

```bash
node tests/founder-experience.test.mjs
node --check script.js
node --check scroll-experience.js
node --check portrait-presence.js
node --check scene.js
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

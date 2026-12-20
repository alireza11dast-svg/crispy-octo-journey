# HORUS Founder Biography

A Persian-first, responsive biography and selected-work page for HORUS.

**Live preview:** https://alireza11dast-svg.github.io/crispy-octo-journey/bio/

The founder's correct display name is **علیرضا دستمال‌بافی**. The first name «حسام» is not used in this project.

This route is proposed on branch `horus-bio-route` in draft PR #3. The root HORUS homepage is preserved. The new route has not yet passed its own deployment and browser QA, and it is not the production `hrus.ir` website.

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

## Repository structure

- `index.html` — page structure, metadata, biography, portfolio, and contact links.
- `style.css`, `layout-polish.css`, `portrait-presence.css`, `visual-refinement.css`, `luxury-scroll.css` — visual system, responsive layout, and scroll presentation.
- `script.js`, `portrait-presence.js`, `scroll-experience.js`, `scene.js` — interactions, portrait presence, horizontal portfolio rail, and static Canvas 2D backdrop.
- `assets/founder/` and `assets/incoming/` — original portrait assets.
- `assets/optimized/` — build-generated responsive WebP portraits and social preview image.
- `docs/portfolio-media-map.md` — source and mapping notes for portfolio media.
- `docs/release-checklist.md` — release gates and acceptance criteria.
- `tests/founder-experience.test.mjs` — static integration/regression checks.
- `tests/browser-audit.mjs` — Playwright responsive, interaction, and axe accessibility checks.
- `tests/lighthouse-summary.mjs` — Lighthouse report summary.

## Preview deployment and verification

The earlier root-level biography implementation passed a full QA baseline in run #275. Those results are historical evidence for the design and interactions, not proof that the new `/bio/` route is deployed or verified.

Historical successful workflow: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50640288226

Verified on the previous root-level preview in run #275:
- Static validation and responsive portrait generation passed.
- GitHub Pages deployment completed successfully.
- Playwright/Chromium passed at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- No horizontal document overflow at the five tested viewports.
- All 14 portfolio cards revealed successfully at all five viewport sizes.
- Horizontal portfolio previous/next controls, RTL keyboard navigation, and Shift+wheel scrolling passed.
- axe accessibility audit: zero violations at all five viewport sizes.
- No page JavaScript errors.
- Lighthouse mobile: Performance 98, Accessibility 100, Best Practices 100, SEO 100.
- Lighthouse desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 100.
- Mobile lab metrics: LCP 1,899 ms, CLS 0.00006, TBT 119 ms, FCP 1,530 ms.
- Desktop lab metrics: LCP 441 ms, CLS 0.0082, TBT 0 ms, FCP 441 ms.

Lighthouse is a lab measurement, not field-user telemetry. Non-blocking diagnostics in this run: forced reflow and network dependency-tree insights on mobile and desktop; mobile also reports a 210 ms maximum-potential-FID estimate. Evidence artifact: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50640288226/artifacts/17371917091

## Local development

The page is static and has no paid API or backend requirement. Serve the `bio/` directory with any static HTTP server.

Run static checks from the `bio/` directory:

```bash
cd bio
node tests/founder-experience.test.mjs
node --check script.js
node --check scroll-experience.js
node --check portrait-presence.js
node --check scene.js
```

The browser audit runs in GitHub Actions with Playwright, Chromium, and axe-core Playwright. Lighthouse reports are generated in the same workflow.


### GitHub Actions runner blocker

- The workflow is enabled, but run #285 failed in about one second with `runner_id: 0`, an empty runner name, and no steps. GitHub did not allocate a runner, so this is not a failure inside the site build or test scripts.
- This repository is public and uses the standard `ubuntu-latest` hosted runner. GitHub documents standard hosted runner usage in public repositories as free. Check repository Settings → Actions → General to confirm hosted actions/runners are permitted, then check account-level restrictions and the failed job's annotation. If the annotation identifies a billing or spending-budget restriction, review Settings → Billing & licensing → Budgets and alerts and payment status.
- Official guidance: https://docs.github.com/en/actions/how-tos/troubleshoot-workflows and https://docs.github.com/en/actions/concepts/billing-and-usage.
- Once the runner can start, rerun the workflow and require a successful deployment, Playwright/axe audit, and Lighthouse results before merging PR #3.

## Production promotion boundary

The previous root-level preview was deployed. The corrected `/bio/` route is proposed in draft PR #3 and has not yet completed route-specific deployment and QA. The production website source and deployment route for `hrus.ir` have not been verified, so this branch must not be treated as a production replacement.

If the production source remains unavailable, an independent hostname such as `bio.hrus.ir` is a possible static-hosting route. It requires owner-controlled DNS and GitHub domain verification. Before promotion:
1. Confirm the final hostname and DNS owner.
2. Verify the custom domain in GitHub.
3. Add the exact DNS record required by GitHub Pages.
4. Configure the repository's Pages custom domain and enforce HTTPS.
5. Update canonical, Open Graph, Twitter, structured-data, social-image, and sitemap URLs together.
6. Re-run the complete browser, accessibility, and Lighthouse workflow against the final hostname.
7. Keep this preview available until production verification is complete.

Official reference: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site


## Current route migration status

- Target branch: `horus-bio-route`; draft PR: https://github.com/alireza11dast-svg/crispy-octo-journey/pull/3
- Existing homepage content remains at the repository root; the navigation links to `bio/`.
- GitHub Actions runs #280–#284 terminate before a runner is assigned (runner ID 0, no steps). No route-specific test result is being claimed.
- Route-specific deployment, browser/accessibility QA, Lighthouse, and manual screen-reader acceptance remain pending.
- Do not merge this PR or promote to `hrus.ir` until the route-specific checks pass.

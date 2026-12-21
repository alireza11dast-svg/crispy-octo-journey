# HORUS Founder Page — Release Checklist

> The interaction and design checkmarks below record the previously verified root-level preview baseline (run #275). They do not certify the relocated `/bio/` route. This branch is deployed through the existing `horus-bio-preview` Workers Builds service using Workers Static Assets; route-specific deployment, browser, accessibility, and Lighthouse QA are still required.


## 1. Identity, content and assets

- [x] Correct founder name is «علیرضا دستمال‌بافی» in visible copy, metadata, social titles, and Person structured data.
- [x] The incorrect first name «حسام» is absent from the page.
- [x] Founder photos are prominent in the opening hero and biography gallery.
- [x] Three supplied founder photos and one archived portrait included.
- [x] Original portrait source pixels and facial details retained; transparent responsive WebP derivatives generated at build time.
- [x] 14 public Telegram media posts are click-to-load and retain source links.
- [x] Public channel identity and administrator/contact account are kept separate.
- [x] Project statuses remain visible; unfinished work is not represented as completed.
- [x] All 14 media cards reference existing project-specific SVG identity artwork in the repository.
- [ ] Any additional owner-supplied original PNG logo files should be added only if they exist and are approved; they are not required for the currently mapped SVG artwork.

## 2. Scrolling and interaction

- [x] Vertical page scrolling remains native and unobstructed.
- [x] Portfolio uses native horizontal scrolling with snap points.
- [x] Portfolio supports touch/trackpad, Shift+wheel, previous/next controls, progress indicator, and RTL keyboard navigation.
- [x] Biography chapters use restrained diagonal reveal transitions tied to vertical scroll.
- [x] Founder gallery supports buttons, RTL keyboard navigation, Home/End, and touch swipe.
- [x] Portrait gallery synchronizes with biography chapters.
- [x] All 14 portfolio cards revealed successfully at all five browser-audit viewport sizes.
- [x] No horizontal overflow at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- [x] No page JavaScript errors in the latest browser audit.
- [x] Optional sound is off by default.
- [x] Telegram embeds load only after explicit visitor action.

## 3. Accessibility

- [x] axe reported zero violations at all five audited viewport sizes.
- [x] Horizontal rail has accessible region labeling, progress semantics, and keyboard controls.
- [x] Reduced-motion and coarse-pointer behavior are implemented.
- [ ] Manual screen-reader review remains a human acceptance check before production promotion.

## 4. Background and performance

- [x] The previous WebGL/liquid-metal experiment is retired.
- [x] Current backdrop uses a single Canvas 2D draw on load/resize with a reusable 192×192 grain tile; no continuous animation loop or pointer/scroll-driven background effect.
- [x] CSS fallback is provided if Canvas 2D context creation fails.
- [x] Hero portrait uses responsive `srcset`/`sizes`.
- [x] Responsive transparent WebP assets are generated at build time.
- [x] Latest Lighthouse mobile: Performance 98, Accessibility 100, Best Practices 100, SEO 100.
- [x] Latest Lighthouse desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 100.
- [x] Latest lab metrics: mobile LCP 1,899 ms / CLS 0.00006 / TBT 119 ms / FCP 1,530 ms; desktop LCP 441 ms / CLS 0.0082 / TBT 0 ms / FCP 441 ms.
- [ ] Non-blocking Lighthouse diagnostics: forced reflow and network dependency-tree insights on mobile and desktop; mobile max-potential-FID estimate is 210 ms.

## 5. SEO and social metadata

- [ ] Add the biography canonical, `og:url`, Twitter/Open Graph image URLs, and hostname-bound schema identifiers only after the actual Pages hostname is confirmed.
- [x] Preview HTML contains no stale GitHub Pages hostname and deliberately omits host-dependent canonical/social-image metadata.
- [x] Person/Organization JSON-LD remains valid and contains no guessed page or asset URLs.
- [ ] Populate the root sitemap with the homepage and `/bio/` only after the approved hostname is known; the Cloudflare preview sitemap is intentionally empty.
- [ ] Verify route metadata and social image URLs against the deployed route after successful deployment.

- [x] Cloudflare preview branch is protected with `noindex,nofollow,noarchive` via both HTML metadata and `_headers`.
- [x] Preview omits canonical and absolute social-image URLs until the real hostname is known.
- [x] `robots.txt` permits crawling so crawlers can read the `X-Robots-Tag` response header.
- [x] Preview sitemap is intentionally empty until the deployed hostname is known.
- [ ] After the Pages hostname is confirmed, update canonical, Open Graph, Twitter, schema IDs/URLs, social image URLs, and sitemap together; retain noindex until production approval.
- [ ] Confirm the preview and production versions do not compete as duplicate canonical pages.

## 6. Route migration, release and production boundary

- [x] New branch `horus-bio-route` is based on the current `main` head and places the biography in `bio/`.
- [x] Existing homepage files remain at the repository root; the proposed homepage navigation links to `bio/`.
- [x] Draft PR #3 opened: https://github.com/alireza11dast-svg/crispy-octo-journey/pull/3
- [x] Superseded root-replacement PR #1 closed to prevent accidental homepage replacement.
- [x] Preview `robots.txt` permits crawlers to read the noindex response header; preview `sitemap.xml` remains empty until the deployed hostname is confirmed.
- [ ] Cloudflare Pages preview deployment and route-specific browser/accessibility/Lighthouse QA.
- [ ] Manual screen-reader review remains a human acceptance check before production promotion.
- [ ] Verify the actual production website source repository or approved deployment route.
- [ ] If using `bio.hrus.ir`, complete owner-controlled DNS verification, Cloudflare Pages custom-domain configuration, and HTTPS validation.
- [ ] Re-run the full QA workflow on the final production hostname.

Historical baseline evidence (root-level biography preview only):
- Run #275: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50640288226
- Browser/Lighthouse artifact: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50640288226/artifacts/17371917091
- Route migration runs #280–#284 ended before runner assignment and before any workflow step executed: https://github.com/alireza11dast-svg/crispy-octo-journey/actions


## 7. Automated isolated preview pipeline

- [x] Dedicated workflow `.github/workflows/horus-preview-build.yml` runs only on pushes to `horus-bio-cloudflare-preview`.
- [x] Build output is generated under `dist/` without publishing to a hosting provider.
- [x] The bundle checks founder identity, preview noindex policy, redirect/header files, and all 12 responsive WebP outputs.
- [x] The workflow is configured to run the local five-viewport Playwright audit, axe accessibility checks, and mobile/desktop Lighthouse after build.
- [x] Build bundles and browser/Lighthouse evidence are retained as GitHub Actions artifacts for seven days.
- [ ] The browser/axe/Lighthouse stage must pass on the current preview commit before route-specific QA can be considered complete.
- [ ] A local build audit does not replace a deployed-hostname check for response headers, redirects, external media, caching, or HTTPS.
- [ ] Manual screen-reader acceptance remains required before production promotion.

The workflow is deliberately build-and-test only. It does not deploy, change DNS, modify `main`, or merge PR #3.


## 8. Route-specific local browser QA — 2026-12-21

- [x] Playwright browser audit passed at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- [x] No JavaScript page errors or horizontal document overflow were recorded at those viewports.
- [x] axe reported zero violations at all five viewports.
- [x] Founder gallery navigation, touch swipe, story-to-portrait synchronization, portfolio rail controls, Shift+wheel, and all 14 portfolio card reveals passed.
- [x] Four transparent responsive WebP founder portraits passed the alpha/transparency audit.
- [x] Latest local Workers Static Assets Lighthouse (Wrangler 4.176.1): mobile Performance 98 / Accessibility 100 / Best Practices 100 / SEO 66; desktop Performance 100 / Accessibility 100 / Best Practices 100 / SEO 66.
- [x] Lighthouse SEO was 66 on both profiles because the preview's intentional `noindex` directive makes it non-crawlable. This is a preview safety policy, not a production SEO pass.
- [x] The preview now uses bounded cache lifetimes for unversioned assets; the previous one-year `immutable` rule was removed.
- [x] Re-ran the current commit after the cache policy correction; Lighthouse JSON and browser evidence are retained in GitHub Actions artifacts.
- [ ] Repeat the route audit against the actual deployed preview hostname; local-server evidence does not verify provider response behavior.


## 9. Cloudflare Worker preview configuration

- [x] Existing Worker name remains `horus-bio-preview`.
- [x] Static asset directory remains `./dist`; no custom domain or route is declared.
- [x] Wrangler explicitly sets `preview_urls: true` and an empty `previews` settings block.
- [x] CI checks the Worker name and Preview URL configuration.
- [ ] In the Cloudflare dashboard, confirm the existing Workers Builds connection points at this repository and the `horus-bio-cloudflare-preview` branch.
- [ ] Enable **Builds for Preview branches** in Workers Builds if branch-specific Preview URLs are required.
- [ ] Confirm the Workers Builds Preview command is `npx wrangler preview` for non-production branches, or retain the documented isolated-worker deploy setup only if this dedicated Worker is deliberately the preview endpoint.
- [ ] Verify the returned `workers.dev` hostname and HTTP response behavior after the provider build succeeds.

Enabling `preview_urls` in Wrangler does not, by itself, connect the repository or start a Cloudflare build. Dashboard-side Workers Builds settings remain an external prerequisite.


## 10. Narrow-screen fix and local Worker runtime

- [x] The 320px header was corrected: menu, logo, and sound controls are now constrained to the viewport.
- [x] Browser QA now asserts that primary header controls remain inside the viewport at every mobile breakpoint.
- [x] The updated five-viewport run passed, including the 320px header bounds assertion.
- [x] Wrangler 4.176.1 starts the local Workers Static Assets runtime with the current compatibility date.
- [x] Wrangler parsed the deployed output's one redirect rule and four header rules; the local `/bio/` response included `X-Robots-Tag: noindex, nofollow, noarchive`.
- [x] CRLF-tolerant local assertions passed for the image Cache-Control header and `/bio` → `/bio/` 301 redirect.
- [x] Browser and Lighthouse suites passed against the same local Wrangler 4.176.1 server after the header assertions passed.


## 11. Final local verification — 2026-12-21

- [x] GitHub Actions run [#50838253621](https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50838253621) completed successfully on the current preview source.
- [x] Wrangler 4.176.1 verified `/bio/`, the `X-Robots-Tag` response header, the 24-hour image cache policy, and the `/bio` → `/bio/` 301 redirect.
- [x] Browser audit passed at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- [x] Primary header controls stayed inside every tested viewport; at 320px the menu button is fully visible at x=12–56px.
- [x] axe reported zero violations at all five viewports; no JavaScript page errors or horizontal document overflow were recorded.
- [x] Mobile Lighthouse: Performance 98, Accessibility 100, Best Practices 100, SEO 66. Desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 66.
- [x] The SEO score reflects the deliberate preview noindex rule. Canonical/social metadata and production indexing remain deferred until the real hostname and production approval are known.
- [x] Build bundle and QA evidence artifacts were retained for seven days.

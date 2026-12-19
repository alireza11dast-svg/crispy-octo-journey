# HORUS Founder Page — Release Checklist

## 1. Content and assets

- [x] One founder portrait gallery in the biography section.
- [x] Retired duplicate portrait/visual experiment sections excluded from the current release.
- [x] Three supplied founder photos and one archived portrait included.
- [x] Original portrait source pixels retained; transparent responsive WebP derivatives generated at build time.
- [x] 14 public Telegram media posts are click-to-load and retain source links.
- [x] Public channel identity and administrator/contact account are kept separate.
- [x] Project statuses remain visible; unfinished work is not represented as completed.
- [ ] Owner-supplied project-specific PNG logos still need to be added and mapped. Existing marks are not falsely presented as supplied logos.

## 2. Responsive layout and interaction

- [x] Automated browser audit at 1440×960, 1024×700, 768×1024, 390×844, and 320×740.
- [x] No horizontal overflow at all five tested viewports.
- [x] Founder navigation, portrait controls, RTL keyboard navigation, Home/End, touch swipe, and scroll-linked mini portrait covered by the browser audit.
- [x] Optional sound is off by default.
- [x] Telegram embeds load only after explicit visitor action.
- [x] No page JavaScript errors in the latest browser audit.
- [x] Custom cursor has two elements, no trail nodes, and alignment within 2 CSS px on audited desktop viewports.

## 3. Accessibility

- [x] axe reported zero violations at all five audited viewport sizes.
- [x] Reduced-motion and coarse-pointer behavior are implemented.
- [ ] Manual screen-reader review remains a human acceptance check before production promotion.

## 4. Background and performance

- [x] The previous WebGL/liquid-metal experiment is retired.
- [x] Current backdrop uses a single Canvas 2D draw on load/resize with a reusable 192×192 grain tile; no continuous animation loop or pointer/scroll-driven background effect.
- [x] CSS fallback is provided if Canvas 2D context creation fails.
- [x] Hero portrait uses responsive `srcset`/`sizes`.
- [x] Responsive transparent WebP assets are generated at build time.
- [x] Latest Lighthouse mobile: Performance 98, Accessibility 100, Best Practices 100, SEO 100.
- [x] Latest Lighthouse desktop: all categories 100.
- [x] Latest lab metrics: mobile LCP 1,919 ms / CLS 0.053 / TBT 5 ms / FCP 1,632 ms; desktop LCP 470 ms / CLS 0.015 / TBT 0 ms.
- [ ] Network dependency-tree insight remains a non-blocking Lighthouse diagnostic for future optimization.

## 5. SEO and social metadata

- [x] Preview canonical, Open Graph, Twitter, Person/Organization structured-data URLs, and sitemap identify the GitHub Pages preview.
- [x] `robots.txt` permits crawling and references the preview sitemap.
- [ ] Before production promotion, update canonical, Open Graph, Twitter, schema IDs/URLs, social image URLs, and sitemap together to the approved production hostname.
- [ ] Confirm the preview and production versions do not compete as duplicate canonical pages.

## 6. Release and production boundary

- [x] Latest workflow run #254 completed successfully: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50524900779
- [x] Browser screenshots and Lighthouse reports uploaded as workflow artifact: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50524900779/artifacts/17324258391
- [x] Public GitHub Pages preview is deployed.
- [x] `main` remains unchanged; preview branch remains isolated.
- [x] `hrus.ir` production content and DNS have not been changed.
- [ ] Verify the actual production website source repository or approved deployment route.
- [ ] If using `bio.hrus.ir`, complete owner-controlled DNS verification, GitHub Pages custom-domain configuration, and HTTPS validation.
- [ ] Re-run the full QA workflow on the final production hostname.

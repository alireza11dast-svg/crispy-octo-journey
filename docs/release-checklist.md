# HORUS Founder Page — Release Checklist

## 1. Identity, content and assets

- [x] Correct founder name is «علیرضا دستمال‌بافی» in visible copy, metadata, social titles, and Person structured data.
- [x] The incorrect first name «حسام» is absent from the page.
- [x] Founder photos are prominent in the opening hero and biography gallery.
- [x] Three supplied founder photos and one archived portrait included.
- [x] Original portrait source pixels and facial details retained; transparent responsive WebP derivatives generated at build time.
- [x] 14 public Telegram media posts are click-to-load and retain source links.
- [x] Public channel identity and administrator/contact account are kept separate.
- [x] Project statuses remain visible; unfinished work is not represented as completed.
- [x] Body Anatomy Atlas and Dental Atlas are both listed with interactive 3D descriptions.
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

- [x] Current preview backdrop uses a single Canvas 2D draw on load/resize with a reusable 192×192 grain tile; no continuous animation loop or pointer/scroll-driven background effect.
- [ ] The previously selected OGL/WebGL liquid-metal direction is not implemented in this current preview and remains a separate design decision before production promotion.
- [x] CSS fallback is provided if Canvas 2D context creation fails.
- [x] Hero portrait uses responsive `srcset`/`sizes`.
- [x] Responsive transparent WebP assets are generated at build time.
- [x] Latest Lighthouse mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 100 (run #299, before the biography facts update).
- [x] Latest Lighthouse desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 100 (run #299, before the biography facts update).
- [x] Latest lab metrics from run #299: mobile LCP 1,931 ms / CLS 0.0070 / TBT 7 ms / FCP 1,644 ms; desktop LCP 465 ms / CLS 0.0082 / TBT 0 ms / FCP 465 ms.
- [ ] Non-blocking Lighthouse diagnostics: forced reflow and network dependency-tree insights on mobile and desktop; mobile max-potential-FID estimate is 210 ms.

## 5. SEO and social metadata

- [x] Preview canonical, Open Graph, Twitter, Person/Organization structured-data URLs, and sitemap identify the GitHub Pages preview.
- [x] `robots.txt` permits crawling and references the preview sitemap.
- [ ] Before production promotion, update canonical, Open Graph, Twitter, schema IDs/URLs, social image URLs, and sitemap together to the approved production hostname.
- [ ] Confirm the preview and production versions do not compete as duplicate canonical pages.

## 6. Release and production boundary

- [x] Latest full QA run #299 completed successfully before the verified biography facts were added: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50860997259
- [x] Latest documentation-refresh deployment completed successfully: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50641674639
- [x] Browser screenshots, responsive audit, and Lighthouse reports uploaded as workflow artifact: https://github.com/alireza11dast-svg/crispy-octo-journey/actions/runs/50860997259/artifacts/17464506680
- [x] Public GitHub Pages preview is deployed.
- [x] `main` remains unchanged; preview branch remains isolated.
- [x] `hrus.ir` production content and DNS have not been changed.
- [ ] Verify the actual production website source repository or approved deployment route.
- [ ] If using `bio.hrus.ir`, complete owner-controlled DNS verification, GitHub Pages custom-domain configuration, and HTTPS validation.
- [ ] Re-run the full QA workflow on the final production hostname.

# HORUS Founder Page — Preview Release Checklist

## 1. Structure and content
- [ ] Exactly one founder portrait gallery exists in the founder section.
- [ ] The retired “چند قاب، یک مسیر” section and the separate liquid-metal lab page are absent from the published HTML.
- [ ] Three supplied founder photos and one approved archive portrait are used.
- [ ] All 14 portfolio Telegram posts remain unique and their trigger/target pairs match.
- [ ] Every media card has a relevant project identity mark.
- [ ] Public Telegram channel profile picture loads with a local fallback.
- [ ] Administrator personal account is a separate contact link, never used as the channel avatar.
- [ ] Every local asset and in-page anchor resolves.
- [ ] No unfinished project is described as completed.
- [ ] Portfolio card marks distinguish source-provided logos from HORUS-designed project identifiers.

## 2. Layout and responsive behavior
- [ ] No horizontal document overflow at 1440, 1024, 768, 390, or 320 CSS pixels.
- [ ] Founder layout uses two columns on desktop and a single column on tablet/mobile.
- [ ] Founder navigation lands below the sticky header.
- [ ] Portrait frame is not clipped by sticky positioning or viewport height.
- [ ] Portrait controls stay outside the image and remain reachable.
- [ ] Portfolio index and cards remain in document flow without clipping.
- [ ] Buttons have visible focus, sufficient target size, and touch-safe spacing.

## 3. Interaction
- [ ] Navigation links resolve to the intended sections.
- [ ] Mobile disclosure navigation opens, closes after selection, and returns focus on Escape.
- [ ] Portrait buttons/tabs, previous/next, RTL keyboard arrows, Home/End, and touch swipe work.
- [ ] All four source images load at their original aspect ratio.
- [ ] Sound is off by default and the accessible name reflects the visible state.
- [ ] Telegram embeds load only after an explicit request.
- [ ] No runtime errors are reported in browser tests.

## 4. Accessibility
- [ ] axe reports no critical or serious WCAG 2.2 A/AA violations at all audited viewport sizes.
- [ ] All visible button labels are included in accessible names.
- [ ] The public Telegram channel link and administrator account link have distinct, accurate labels.
- [ ] Reduced-motion preference is respected.
- [ ] The WebGL canvas is decorative and does not intercept pointer events.
- [ ] A CSS fallback is provided if WebGL is unavailable.
- [ ] Manual keyboard and screen-reader review is performed before production.

## 5. Performance and stability
- [ ] Lighthouse mobile and desktop reports are generated.
- [ ] Review LCP, CLS, TBT, image transfer size, and main-thread work.
- [ ] OGL version is pinned and dynamically imported.
- [ ] Coarse-pointer devices use lower render density and lower frame rate.
- [ ] Portrait images retain their correct dimensions and alpha channel.
- [ ] No unnecessary duplicate image/gallery assets are loaded.

## 6. Release boundaries
- [ ] Preview workflow succeeds on the latest commit.
- [ ] Browser screenshots and Lighthouse JSON reports are attached as workflow artifacts.
- [ ] `main` remains unchanged until separately approved.
- [ ] `hrus.ir` remains unchanged until separately approved.


## Editorial redesign v2
- [ ] Review Estedad typography at desktop and mobile widths.
- [ ] Confirm larger body text and headings remain readable without clipping.
- [ ] Confirm the service descriptions reveal on hover/focus and remain visible on touch layouts.
- [ ] Confirm the two-column selected-media grid collapses cleanly on mobile.
- [ ] Review the biography's visual density and content hierarchy before production integration.

## 7. Search and social metadata
- [ ] The current preview's canonical URL, Open Graph URL, Twitter metadata, and Person/Organization schema URLs all identify the GitHub Pages preview.
- [ ] `robots.txt` permits crawling and references the matching sitemap.
- [ ] `sitemap.xml` contains the current canonical preview URL.
- [ ] Before production promotion, update canonical, Open Graph, Twitter, schema IDs/URLs, social image URLs, and sitemap together to the approved production hostname.
- [ ] Remove the preview URL from the production sitemap after the production URL is verified.
- [ ] Confirm the preview and production versions do not compete as duplicate canonical pages.


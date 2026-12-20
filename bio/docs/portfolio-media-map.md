# HORUS portfolio media map

This file documents the video and media posts embedded in the `/bio/` founder biography route.

## Telegram embed mapping

| Section title | Public Telegram post |
|---|---:|
| Interactive Dental Atlas intro | https://t.me/horus_ads/56 |
| Daniel ice-cream shop video | https://t.me/horus_ads/57 |
| HORUS videos / showreel | https://t.me/horus_ads/25 |
| Turtle posters, logo and YouTube cover | https://t.me/horus_ads/20 |
| HORUS motion graphics and typography | https://t.me/horus_ads/23 |
| Three seconds to attract a visitor | https://t.me/horus_ads/34 |
| Views are increasing, customers are not | https://t.me/horus_ads/35 |
| Carpet sales with AR | https://t.me/horus_ads/36 |
| Smart assistant introduction | https://t.me/horus_ads/37 |
| Beyond websites: business growth | https://t.me/horus_ads/38 |
| GolFam media | https://t.me/horus_ads/9 and /10 |
| Moon media | https://t.me/horus_ads/12 and /11 |

## Projects listed without a dedicated video in this media set

Human Anatomy Atlas, Gozargah, Binak, GymFit, HORUS FamilyNoor, HORUS AC Energy, Chart to Music, Kashan Estate 360, and HORUS AR/VR.

## Implementation notes

- Public Telegram posts are displayed with Telegram's official post widget, not copied into the repository.
- Telegram widgets are loaded only after the visitor selects the in-page preview button; no video auto-plays on initial load.
- Every embed retains a direct link to its original post as a fallback.
- The portfolio is a proposed route on branch `horus-bio-route`; it does not deploy to `hrus.ir` until merged and verified.
- Founder portrait sources remain in the incoming/founder asset folders and are transformed into responsive derivatives during the build.
- The earlier WebGL/liquid-metal experiment has been retired. The current backdrop uses a lightweight Canvas 2D texture with a CSS fallback.
- Current page scrolling is native vertical scrolling with a separate native horizontal portfolio rail. Diagonal motion is limited to chapter reveal transitions; it does not replace or intercept normal scrolling.
- Existing cursor behavior remains a separate desktop enhancement and is disabled for coarse pointers/reduced-motion contexts.

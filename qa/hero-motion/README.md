# Home hero motion: before and after

Screenshots of `/` at 1440×900 (DPR 1) and 390×844 (DPR 2), taken 2.5 s after load with headless Chrome via puppeteer from qa/tools:
- `before-1440.png`, `before-390.png`: commit 39d13a9
- `after-1440.png`, `after-390.png`: hero motion, end state
- `after-reduced-motion-*.png`: prefers-reduced-motion: reduce, which shows the static hero (chips shown, nothing animates)

## What moves (CSS keyframes, transform and opacity only; no library)
- Headline: "Text. Call. Close." each word rises out of a mask (1.1 s expo-out, 0.12 s stagger), then the sky-blue dots pop in.
- Kicker, lead paragraph and buttons fade up in sequence (0.9 s, delays 0 / 0.35 / 0.5 s).
- Five channel chips (SMS, WhatsApp, RCS, Calling, Email) slide in around the poster edge, then float gently (6 s loop). On phones, 3 chips. They are aria-hidden.
- The background gradient drifts slowly (22 s alternate).
- Desktop with a mouse only: the poster and chips shift a few px against the pointer (parallax, site.js, rAF).
- The poster image (the LCP) is not animated in opacity and is still preloaded. The play link is unchanged.

## Lighthouse, local server (no gzip), median of 5 mobile and 3 desktop runs
| | Mobile perf | Mobile LCP (simulated) | Mobile LCP (observed) | CLS | TBT | Desktop perf | Desktop LCP |
|---|---|---|---|---|---|---|---|
| Before (39d13a9) | 99 | 1.80 s | 142 ms | 0 | 0 ms | 100 | 0.36 s |
| After | 99 | 1.88 s | 167 ms | 0 | 0 ms | 100 | 0.36 s |

The poster stays the LCP element (checked with PerformanceObserver at 1440 and 390 wide). The 0.08 s simulated rise comes from +3.4 KB of render-blocking CSS and HTML as served locally without gzip. Gzipped, as GitHub Pages serves it, the addition is +878 bytes.

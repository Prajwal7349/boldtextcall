# Home hero: live-site layout with v2 fonts and colours

Screenshots of `/` at 1440×900 and 390×844, taken 2.5 s after load:
- `live-original-*.png`: the live boldtextcall.com hero, taken 2026-12-26 as the reference
- `before-*.png`: v2 before any hero change (39d13a9)
- `after-*.png`: current. Live layout, v2 fonts and colours, the animation playing, no caption below it
- `after-reduced-motion-*.png`: with reduced motion the video stays on its poster with a Play button

## Lighthouse, local server, median of 5 mobile and 3 desktop runs
| | Mobile perf | Mobile LCP | CLS | TBT | Desktop perf | Desktop LCP | Page weight |
|---|---|---|---|---|---|---|---|
| Before (39d13a9) | 99 | 1.80 s | 0 | 0 ms | 100 | 0.36 s | 321 KB |
| After | 99 | 1.80 s | 0 | 19 ms | 100 | 0.39 s | 2,654 KB |

The LCP element is the video poster (webp, preloaded). The added page weight is the 2.4 MB animation, which now loads and plays straight away.

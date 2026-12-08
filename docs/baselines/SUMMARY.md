# Lighthouse baselines

Taken against the local dev server before any of this round of fixes lands in production.
Lighthouse 12, headless Chrome, mobile = default throttling, desktop = `--preset=desktop`.

| page | mode | perf | a11y | best-practices | seo | FCP | LCP | TBT | CLS | SI | KB | requests |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| index | mobile | 61 | 95 | 100 | 100 | 2717ms | 4012ms | 707ms | 0.023 | 5917ms | 1509 | 48 |
| index | desktop | 90 | 95 | 100 | 100 | 1332ms | 1352ms | 3ms | 0.029 | 1708ms | 2156 | 52 |
| features | mobile | 79 | 96 | 100 | 100 | 3597ms | 3976ms | 69ms | 0.012 | 3649ms | 1300 | 34 |
| features | desktop | 89 | 96 | 100 | 100 | 1474ms | 1494ms | 0ms | 0.014 | 1590ms | 1531 | 37 |
| pricing | mobile | 85 | 97 | 100 | 100 | 3059ms | 3371ms | 94ms | 0.000 | 3059ms | 1490 | 34 |
| pricing | desktop | 83 | 97 | 100 | 100 | 1130ms | 1130ms | 0ms | 0.242 | 1130ms | 1626 | 37 |
| contact | mobile | 91 | 96 | 100 | 100 | 2096ms | 3182ms | 69ms | 0.000 | 2280ms | 1074 | 30 |
| contact | desktop | 95 | 96 | 100 | 100 | 1121ms | 1161ms | 0ms | 0.013 | 1141ms | 1299 | 35 |
| blog | mobile | 75 | 97 | 100 | 92 | 3083ms | 3707ms | 363ms | 0.001 | 3083ms | 2496 | 33 |
| blog | desktop | 94 | 97 | 100 | 92 | 1189ms | 1189ms | 0ms | 0.005 | 1189ms | 4230 | 50 |
| blog | post | 93 | 96 | 100 | 100 | 1273ms | 1273ms | 0ms | 0.016 | 1273ms | 1021 | 26 |
| blog | post | 87 | 96 | 100 | 100 | 3054ms | 3129ms | 109ms | 0.000 | 3054ms | 1021 | 26 |

## Top opportunities on the homepage (mobile)

| saving | audit | what it means |
|---|---|---|
| 1279ms | `render-blocking-resources` | Eliminate render-blocking resources |
| 842ms | `redirects` | Avoid multiple page redirects |
| 110ms | `uses-responsive-images` | Properly size images |

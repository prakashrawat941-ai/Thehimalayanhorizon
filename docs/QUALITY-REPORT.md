# Foundation quality report

| Revision | Reproducible install | Build with preview environment | Node tests |
| --- | --- | --- | --- |
| Integration baseline `d6fc026a03df84b624ec2fdb5616769a250bc249` | Unlocked npm install succeeded. The revision has no tracked lockfile. | Passed | 2 passed |
| Foundation | Clean `npm ci` from the tracked lockfile passed | Passed | 4 passed, including both management decision schema tests |

Both builds emitted existing autoprefixer warnings for flex alignment values in `globals.css`. The lockfile requires Node 22.12 or newer. CI uses Node 22 and runs the existing Trip Planner suites alongside the approval schema tests. The public current-location accessible name was ported from unified baseline commit `286b6d6f7d9dc5a538cd9e01b013f1425922de84`, with browser coverage for the Trip Planner.

## Mobile Lighthouse

Lighthouse 13.6.0 with headless Chromium used a local production-mode build connected to staging, before the accessible-name fix. Scores are a single run per route.

| Route | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Homepage | 69 | 96 | 96 | 66 | 4.19 s | 0.288 |
| Trip Planner | 63 | 95 | 96 | 69 | 4.63 s | 0.427 |

Performance remains below 90. Lighthouse flagged layout shifts around the footer and Trip Planner builder, render-blocking requests and image delivery. The preview blocked indexing, which accounts for the failed crawlability check. Production SEO was outside the preview test. Run performance measurements in a controlled preview after making targeted layout and image changes. Leave indexing blocked for staging.

The web workflow already handles build, public routes, browser checks and an axe check. The newer unified branch already has Vitest, React Testing Library and expanded CI. Reconcile the branches before adopting those files. ESLint rules, Prettier checks, a Lighthouse CI budget and Knip reporting remain pending.

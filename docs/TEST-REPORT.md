# Staging foundation test report

Local preview build used VERCEL_ENV=preview and THH_DESIGN_LAB=1. The existing Next configuration selected the staging Supabase project gboxcnxgdkcewstkxogt. npm ci resolved the tracked lockfile. No staging record writes were required for the tests below.

| Check | Observed result |
| --- | --- |
| Clean npm install | Passed |
| Next.js production-mode build with preview settings | Passed |
| Existing Trip Planner Node suites | 2 passed |
| Playwright desktop and mobile | 10 passed, 4 skipped |
| Anonymous account, admin, partner and leadership route guards | Both viewports passed |
| PWA manifest, service worker, private navigation offline fallback | Both viewports passed |
| Offline page viewport fit and axe serious/critical checks | Both viewports passed |
| npm audit | 0 known vulnerabilities in the resolved graph |
| Direct license metadata and copied source license review | Completed. Full transitive license review pending. |
| Lint | No lint command is configured in the baseline. |
| Signed-in Design Lab seats, table and validated form | 4 tests skipped because a staging Founder AAL2 storage-state fixture was unavailable. |
| Signed-in customer booking, leadership MFA and roles, partner privacy, booking contention | Pending against staging test fixtures. |

The Playwright CDN returned HTTP 403 and the system Chromium launcher lacked its executable. The successful run used temporary Chromium 158 via the THH_CHROMIUM_PATH override. The GitHub workflow installs the standard Playwright Chromium in CI. These results cover local preview settings and only the routes listed above. Full staged user journeys, approved-screen visual regression and production readiness require additional verification.

## Follow-up verification

- Verified the exact integration baseline `d6fc026a03df84b624ec2fdb5616769a250bc249` with a successful preview build and both existing Trip Planner Node suites.
- Reran `npm ci`, the feature preview build, the Trip Planner suites and both management decision schema tests. The signed-in management decision still needs a staging fixture.
- Final Playwright run: 12 passed and 4 skipped across desktop and mobile. Both Trip Planner accessible-name cases passed.
- Vercel Deployment Protection is active. The Design Lab also requires a staging Founder session at AAL2. The local automated browser suite had no Founder session and skipped those four cases.
- Staging database metadata confirmed project identity, migration history and RLS flags. No fixture writes or migrations were applied. Role isolation, booking contention, partner privacy, homestay inventory and end-to-end signed-in journeys remain pending.
- See [quality measurements](QUALITY-REPORT.md) and [security checks](SECURITY-AUDIT.md).

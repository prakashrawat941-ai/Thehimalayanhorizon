# Dependency audit

The designated feature branch began at 0ff4b8c, one documentation commit ahead of the verified integration baseline d6fc026. The baseline uses Next.js 15, React 19, the App Router, CSS files and npm scripts under web/. It had no tracked lockfile, Tailwind configuration or shadcn configuration. npm generated the first web/package-lock.json. CI uses npm ci. Existing Supabase package ranges are retained.

| Package | Resolved version | License |
| --- | --- | --- |
| @radix-ui/react-dialog | 1.3.1 | MIT |
| motion | 12.43.0 | MIT |
| gsap | 3.15.1 | GSAP standard no-charge license |
| @tanstack/react-table | 8.21.3 | MIT |
| @tanstack/react-query | 5.108.4 | MIT |
| recharts | 3.11.2 | MIT |
| react-hook-form | 7.92.0 | MIT |
| @hookform/resolvers | 5.9.2 | MIT |
| zod | 4.6.7 | MIT |
| @supabase/supabase-js | 2.119.2 | MIT |
| @supabase/ssr | 0.7.0 | MIT |
| @playwright/test | 1.65.1 | Apache-2.0 |
| @axe-core/playwright | 4.14.1 | MPL-2.0 |
| maplibre-gl | 6.20.0 | BSD-3-Clause |
| next | 15.5.29 | MIT |
| react / react-dom | 19.3.1 | MIT |
| postcss | 8.5.34 | MIT |

The initial npm audit flagged MapLibre GL 5.24.1 and Next's resolved PostCSS. MapLibre was moved to the patched 6.20.0 release with its named exports. The npm override resolves Next's PostCSS to 8.5.34 without moving Next to a different major. Review the override on the next Next upgrade. Package license declarations were checked for direct packages and the override. This is a package audit and source-component review, with a full transitive license review pending.

React Bits GradientText is source copied from a pinned revision for use inside the THH application under MIT plus Commons Clause. Its upstream license prohibits redistributing the component itself or a standalone port. The shadcn dialog is adapted from the MIT registry source with its notice retained. GSAP is used for in-app animation under its standard license. No map tiles, provider accounts or paid subscriptions were added.

## Compatibility and remaining candidates

GitHub metadata for all 24 candidates showed active, unarchived repositories on 29 November 2026. Installed package manifests were checked against React and React DOM 19.3.1 and Next.js 15.5.29. The resolved Supabase SDK requires Node 22 or newer, and the Playwright axe adapter requires at least 22.12. The manifest and npm-generated lockfile declare that effective minimum. The installed npm graph passed the vulnerability audit. Deferred packages have no approved resolved version or project-specific compatibility or advisory clearance.

| Candidate | License or terms | Decision |
| --- | --- | --- |
| Lucide | ISC with MIT notices for Feather-derived icons | Defer a second icon registry. Reuse existing icon wrappers and coordinate migration with the approved frontend foundation. |
| Vitest and React Testing Library | MIT | Already configured on the unified baseline. Reuse those tests during reconciliation. |
| ESLint and Prettier | MIT | Lint and formatting config remain pending. No repository-wide reformat. |
| Lighthouse CI | Apache-2.0 | Local Lighthouse measurements recorded. Establish a repeatable preview baseline before activating thresholds. |
| Knip | ISC | Defer until the Next route and dynamic-import inventory is reconciled. Reports should be reviewed before code removal. |
| Gitleaks | MIT | Reused the unified workflow's scanner version for PR-range checking. Full-history coverage belongs in the unified security workflow. |
| CodeQL Action | MIT action, GitHub scanning terms apply | Public repository is eligible. Coordinate with the existing unified static-analysis job before configuring another job. |
| OSV-Scanner | Apache-2.0 | Pending unified CI configuration and verification. The current branch uses npm audit. |
| Dependabot Core | MIT | Use hosted Dependabot configuration when default-branch changes are approved. No package installation required. |

Direct upstream references are listed in the [component registry](COMPONENT-REGISTRY.md). [React Bits terms](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) · [GSAP terms](https://gsap.com/standard-license/) · [CodeQL eligibility](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configure-code-scanning) · [Dependabot configuration](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-the-dependabot-yml-file)

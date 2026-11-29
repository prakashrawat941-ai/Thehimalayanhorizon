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

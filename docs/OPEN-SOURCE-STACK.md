# THH Open Source Foundation
Date: 2026-11-29. Owner authorized staging-only setup; no production changes or main merge.
## Evidence and limits
Base: codex/management-dashboards-integration, 19 commits ahead and 0 behind main at inspection. web/package.json blob a6e911ffb53743498ee6af856b4bc89b4a9bdf5d declares Next ^15.5.9, React ^19.2.3, Node >=20, Supabase JS ^2.58.0 and SSR ^0.7.0. No other selected package declared. web/package-lock.json and web/components.json returned 404; check root and alternative package managers before generating a lockfile. web/app/layout.jsx imports globals.css and launch.css and server session/settings. Existing component source inventory, exact resolved versions, upstream licenses, vulnerabilities, peer dependencies and runtime tests remain unverified. Read docs/AI-HANDOFF.md before changes.
## Selected stack
| Library | Proposed setup | Use |
|---|---|---|
| Shadcn UI | selected components after CSS/Tailwind audit | dialogs, forms, tables |
| React Bits | selected source components with attribution | public motion |
| Motion | motion | transitions |
| GSAP | gsap | isolated cinematic scrolling |
| TanStack Table | @tanstack/react-table | management tables |
| TanStack Query | @tanstack/react-query | scoped client API state |
| Recharts | recharts | finance analytics |
| React Hook Form | react-hook-form | booking and onboarding |
| Zod | zod; compatible resolver if needed | server and client validation |
| Supabase JS | reuse existing SDK | auth, RLS, realtime |
| Playwright | @playwright/test dev dependency | regression |
| MapLibre | maplibre-gl | tourism maps |
## Implementation gates
1. Inventory all branches/PRs and existing components, CSS, package manager and lockfiles; reconcile with Claude/Codex work before choosing install versions. Check upstream license and commercial terms per selected component, peer dependencies, security advisories and transitive dependencies. No paid services without approval.
2. Establish baseline build and tests in cloud runner using staging-only environment; verify staging Supabase project identity without printing secrets. Do not run migrations or use production credentials.
3. Install only compatible needed packages in small groups; commit reproducible lockfile. Avoid global CSS resets, duplicate providers, unnecessary dependencies and React/Next upgrades. Preserve public green/gold and management navy/teal designs.
4. Build protected staging-only /design-lab using mock data, no real customer data. Use reduced-motion support, scoped GSAP cleanup, lazy map/chart loading, accessible controls. Keep existing routes untouched until individual components pass review.
5. Integrate forms and tables incrementally. Keep server-side authorization, MFA, RLS, atomic booking capacity and existing RPCs authoritative. Scope query cache by session and clear on logout. No private PWA caching.
6. MapLibre needs licensed tile/style and attribution; routing and geocoding are separate services. No paid API or unapproved network calls.
7. Run clean install, build, lint if configured, dependency audit, Playwright mobile/desktop, auth/role/MFA, booking concurrency, partner privacy, PWA and accessibility regression. Record actual results; never mark unrun tests passed.
8. Open draft PR against verified integration baseline and deploy only after verifying Vercel preview environment points exclusively to staging. Founder approval required before main merge or production changes.
## Status
Branch created. Manifest and layout inspected. No dependencies installed, no runtime tests executed, no deployment verified. Cloud coding runner required for package installation and tests. Do not fabricate lockfiles or preview links.

## Foundation implementation

The dependency manifest and npm lockfile live in web/. [Dependency audit](DEPENDENCY-AUDIT.md) records the resolved versions and licenses. [Component registry](COMPONENT-REGISTRY.md) maps each library to the source and implementation. [Integration plan](INTEGRATION-PLAN.md) records staging controls and the remaining work for the live routes. [Test report](TEST-REPORT.md) records verification evidence.

The follow-up verification includes the [quality report](QUALITY-REPORT.md) and [security audit](SECURITY-AUDIT.md). These record the existing draft preview, build and test evidence, staging safeguards and remaining acceptance gates.

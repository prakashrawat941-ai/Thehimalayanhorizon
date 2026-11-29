# Foundation component registry

| Library and upstream | Method | Usage |
| --- | --- | --- |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | New York dialog registry source adapted locally to existing CSS, with Radix primitive and MIT notice | Accessible confirmation dialog |
| [React Bits](https://github.com/DavidHDev/react-bits/tree/8252a56864a29d98e990b88e7c45bb0ddb81a124) | Pinned free GradientText JSX and CSS copied from source with license | Lab hero heading |
| [Motion](https://github.com/motiondivision/motion) | npm | Reduced-motion provider and expandable cards |
| [GSAP](https://github.com/greensock/GSAP) | npm with lazy ScrollTrigger | Scoped mountain parallax and cab motion |
| [TanStack Table](https://github.com/TanStack/table) | npm | Searchable, sortable, paginated management work queue |
| [TanStack Query](https://github.com/TanStack/query) | npm | Mock availability refresh. QueryClient is local to the Lab and cleared on unmount. |
| [Recharts](https://github.com/recharts/recharts) | npm with client-only lazy chunk | Sample revenue with text alternative |
| [React Hook Form](https://github.com/react-hook-form/react-hook-form) | npm with Zod resolver | Sample employee form and field error display |
| [Zod](https://github.com/colinhacks/zod) | npm | Shared schema used by the form and independently checked by the protected server action |
| [Supabase JS](https://github.com/supabase/supabase-js) | Existing npm and SSR adapters | Existing Founder membership and AAL2 checks for the Lab |
| [Playwright](https://github.com/microsoft/playwright) | npm dev dependency with axe | Desktop and mobile CI regression |
| [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) | npm with client-only lazy chunk | Sample destination markers without third-party tiles |

Reusable interactive components live in web/components/foundation. The page, mock fixtures, form and sample booking state live in web/app/design-lab. Existing live routes and RPCs own their current authorization, data loading, transactions and validation. See [resolved versions and licenses](DEPENDENCY-AUDIT.md).

The live management decision handler in `web/app/management/dashboard-actions.js` uses `web/lib/foundation/management-decision.mjs` for input validation. Existing role checks, allowed transitions and the Supabase RPC control the action.

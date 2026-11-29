# Staging foundation integration plan

The target is feature/thh-open-source-foundation and the PR base is codex/management-dashboards-integration. Use the existing Vercel project in preview scope. The existing Next configuration pins public preview traffic to staging Supabase gboxcnxgdkcewstkxogt. The Design Lab also requires the branch-scoped preview flag THH_DESIGN_LAB=1, Founder membership and AAL2. No database migration is needed for the sample interactions.

| Area | Foundation implemented | Live rollout prerequisite |
| --- | --- | --- |
| UI and Motion | Scoped styles, dialog, gradient heading, reduced-motion provider, and isolated cinematic hero | Review staging on mobile and desktop before adopting effects in approved screens |
| Management | Reusable sortable, searchable paginated table using mock records | Use existing role-authorized loaders and server pagination for real records |
| Booking | Mock Query refresh and seat confirmation | Reuse current authenticated RPCs, isolate real query caches by principal and clear them at sign-out, verify seat contention on staging |
| Forms and validation | Shared schema checked in browser and by protected server action | Add named schemas to existing actions incrementally, preserving DB constraints and current validation |
| Analytics | Lazy chart and table-friendly data view | Use existing authorized finance and reporting loaders |
| Maps | Lazy MapLibre marker demo without network tile requests | Verify provider license and attribution before introducing a basemap, route or terrain source |
| Testing and security | Desktop/mobile CI, axe, dependency audit, private offline fallback | Run signed-in staging suites with disposable fixture accounts and apply staging evidence to the release decision |

Keep the existing public and management visual systems. Integrate approved components through the normal route entry points as dedicated, testable changes. Do not add another Supabase client or copy booking RPC behavior into component state.

## Reconciliation checkpoint

PR #43 stays on the authorized integration baseline. The newer unified line already includes CI, tests, reusable UI and privacy changes, and PR #42 carries the canonical approvals engine. Review those changes together before integrating PR #43 into that line. Prioritize role-based staging acceptance, last-seat and last-room contention, and authenticated PWA cache isolation before adding more live integrations.

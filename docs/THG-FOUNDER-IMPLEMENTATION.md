# THG Founder workstream

Staging only. Canonical starting point: PR #42 head 498bf73e9988cfeb8d1ae1ba3e813da32884a2ef, including PR #39/#40/#41 ancestry. Preserve main-only logo file from c59a3332d4db17768b889e7d721a5f91b0c145d3. No new auth system, duplicated routes, package dependencies, or production migration. The branch retains the existing management guard, RLS, theme provider and approval/invite mechanisms.

New work: Founder executive hybrid overview, real existing booking/commission/MFA KPIs, searchable command directory linking to existing routes, scoped responsive blue palette, and existing CI push triggers. Anonymous management route smoke checks added. No sample financial metrics or fake buttons.

Acceptance blockers: approved reporting model CEO -> Co-Founder -> Founder differs from inherited code; must reconcile server/RPC/RLS and test with role fixtures before live operation. Real THG business registration, all 50 capability contracts, private Connect messages/query tickets, employee ID/password login, ID approval/QR, scoped custom roles, invitations and delivery, financial limits, separate corporate public site and account-specific theme persistence are not completed by this commit. Existing modules can be disconnected and must report that honestly. Do not deploy to production until signed-in staging tests, CI, authorization review and explicit owner release approval. No paid service activation.

Branch: feature/thg-founder-dashboard. 

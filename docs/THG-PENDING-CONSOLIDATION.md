# THG — Consolidated Pending Work Register
Updated: 2 December 2026 | Roadmap position: Step 30 initiated; acceptance OPEN (not completed)
Founder instruction: collect unfinished items from earlier steps and complete them together in a consolidated integration and acceptance batch. Do not silently mark pending work complete. Do not defer security gates for features that would otherwise be activated. Continue on the existing working branch; no production changes or main merge without approval.

## A. Earlier steps: identity and foundation (through Step 16)
- [ ] Reconcile foundation branches, open PRs, existing implementation and CI; preserve approved functionality and remove confirmed duplicates only.
- [ ] Verify actual deployment and build results; review failed CI and dependency compatibility.
- [ ] Resolve historical secret remediation and outstanding security advisor findings; review intentional RPC grants, least privilege, RLS and MFA.
- [ ] Verify employee ID/password login with durable rate limiting (including unknown IDs and direct actions); keep activation disabled until accepted.
- [ ] Verify actual invitation delivery, claim-code expiry/replay, onboarding profile/password save, completion workflow and all four corporate role routes using signed-in staging sessions.
- [ ] Establish independent Founder self-card approval policy; no self-issuance before approval.
- [ ] Complete Digital ID application UI activation only after security gates, Founder approval/rejection and internal verification end-to-end tests.
- [ ] Complete genuine QR generation, privacy-safe verification and actual PDF download; no public employee lookup or third-party QR service leaking identity.
- [ ] Verify revocation, invalidation after access changes, duplicate/replay prevention and wallet behavior. Step 14 reported 21/21 SQL fixture checks; Step 15 new verification fixture was blocked; do not count it as passed. Step 16 regression was committed to CI; confirm actual execution logs.

## B. Step 17 — Workforce
- [ ] Employee record editing via authorized audited operations; retain canonical employees and permanent IDs.
- [ ] Verify office and department mapping, Founder/CEO full directory and Co-Founder restricted visibility.
- [ ] Verify actual build, deployment and signed-in search/filters.

## C. Step 18 — Attendance and leave
- [ ] End-to-end check-in/out, duplicate/concurrent requests, active employee and MFA enforcement; staging migration applied and schema/grant checks verified, not full session acceptance.
- [ ] Consent-based office geofence, configured coordinates/radius/accuracy and manual fallback; no background tracking.
- [ ] Leave application, independent CEO/Founder review as appropriate, overlap prevention, cancellation, leave types/balances and holiday calendar.
- [ ] Monthly attendance reports, Founder/CEO monitoring, correction workflow, overnight shifts, breaks and payroll rules. Elapsed time is not payable hours; do not infer absences or deductions.

## D. Step 19 — Task and daily work
- [ ] Founder direct assignment (preserve CEO task flow and existing initiative workflow).
- [ ] Server-enforced active employee validation on assignment, report submission and completion; validate dates and idempotency.
- [ ] Task priority, progress, formal completion review/return, employee-wise work history and overdue reminders.
- [ ] Verify real CEO-to-employee assignment, one report per IST day, completion note, cross-account denial, build and signed-in deployment.

## E. Step 20 — Salary and payroll
- [ ] Implement effective-dated confidential salary structures tied to existing employee UUIDs, with currency/paise validation and separate authorization for salary changes.
- [ ] Confirm salary components, approved attendance/leave treatment, overtime, allowances, incentives, applicable statutory deductions and payroll period rules; obtain business/accounting acceptance.
- [ ] Add monthly payroll draft, independent approval (including leadership compensation), immutable approved snapshots, corrections and duplicate payroll/payment prevention.
- [ ] Add employee-only own payslips and payment history, authorized Founder/finance access, CEO scope only if explicitly granted, audited exports and actual payment reconciliation.
- [ ] Test RLS, MFA, cross-employee access, signed-in UI, arithmetic, audit and private caching. No salary database or payment activation in Step 20; only non-persistent Founder planning preview and CI test added.

## F. Step 21 — Employee performance
- [ ] Verify real signed-in Founder/CEO monthly activity summary under RLS and confirm no unauthorized employee data exposure; run committed regression and build.
- [ ] Add approved date-range reports, historical completion-event metrics, task review outcome, monthly attendance reconciliation and employee own summary; current report only covers records created in current IST month and current status.
- [ ] Agree transparent evaluation criteria, employee correction/appeal process, and audited human review before any formal performance evaluation. Do not infer absence, productivity score, pay deductions or disciplinary outcomes from activity counts.
- [ ] Add authorized export and reporting only after privacy and access checks.

## G. Step 22 — THG Connect
- [ ] Review and apply supabase/migrations/20261202105451_thg_connect_queries.sql on staging; validate private participant RLS, active role/MFA, idempotency, reply authorization, recipient selection, notification delivery, metadata-only audit and access revocation. SQL candidate is committed but not applied.
- [ ] Validate UI and signed-in flow employee to CEO, CEO/co-founder to Founder, recipient response; keep THG_CONNECT_QUERIES disabled until tests pass. Confirm routing policy and define reassignment when leadership changes, pagination and retention.
- [ ] Add conversation threads, participant-only direct/group messaging, read receipts, realtime, private attachments, meeting scheduling, announcements/approval and notification integration. No cross-participant surveillance or secret content in notifications/audit.
- [ ] Verify build and preview, resolve any duplicate communication modules.

## H. Step 23 — Village office
- [ ] Verify live office directory on Founder and CEO routes under RLS, build, office status filters, allocation dates and unassigned counts. Existing office and assignment records are reused; no office created by this step.
- [ ] Reconcile employees.office_id with dated office_assignments; define primary office versus temporary assignment, office transfers and manager permissions. Directory currently combines these two sources and is not proof of physical presence.
- [ ] Confirm Surmoli planned head office through existing central office creation approval, then enable approved office records; implement audited staff allocation, office changes and closure.
- [ ] Add tourist registration with minimum necessary personal data and consent, service requests, field verification, local business management, office receipts/expenses reconciled with Capital, and office-specific daily reports.
- [ ] Define emergency escalation, authorized contacts, offline draft handling and delivery acknowledgement; do not imply emergency services are live. Verify role scope, office-level access, audit, and authenticated staging tests.

## I. Step 24 — Roles and permissions
- [ ] Verify role overview on Founder access page, canonical membership counts (visible RPC records only), actual routes, MFA and role changes; build and signed-in tests remain pending.
- [ ] Inventory each sensitive operation, its server and database authorization, current scope and default-deny behavior. Existing permission vocabulary is not an effective grant matrix.
- [ ] Implement audited custom grants with least privilege, department/office/resource scope and explicit expiry; Founder-only authorization for leadership changes, independent approval for self-affecting grants, no privilege escalation or client-only enforcement.
- [ ] Reconcile existing active/suspended/revoked employee status with every guarded route and RPC, including session revocation and temporary access expiry. Verify inactive accounts are denied and no stale session bypass exists.
- [ ] Keep COO/Manager workspace routing and custom roles disabled until approved policy and end-to-end authorization tests exist. Preserve existing Founder/Admin access separation and test role switcher, direct URL/API access and cross-role denial.

## J. Step 25 — Central approvals
- [ ] Reuse existing approval_requests, approval_policies, approval_decisions, versions, idempotency, and notification engine. Existing leadership pages are connected; no duplicate engine added.
- [ ] Confirm strict CEO-first review policy versus the current Founder override for pending_ceo; explicitly resolve independent countersignature for Founder-originated requests and Digital ID issuance. Test self-approval denial and caller/role scope.
- [ ] Verify dedicated Digital ID submission and approval detail rendering; generic form and shared server-action validation now exclude digital_id, while actual DB authorization must be independently verified. Add appropriate handling of invalidated/revision states.
- [ ] Bridge remaining legacy work flows with the central engine without losing history or enabling duplicate actions. Implement category-specific execution for CMS, listings, partner/hiring/termination, role changes, finance and marketing only after approval; generic recorded decisions are not executed business changes.
- [ ] Add employee request scope, SLA and reminder/escalation policies, end-to-end review/return/resubmit/apply tests, concurrency/version and replay checks, audit, RLS and preview/CI verification.

## K. Step 26 — Finance and investment
- [ ] Verify Founder expenditure/investment and CEO expenditure request register, role-specific visibility, amount formatting, search/status filter, 50-record limit and actual signed-in staging/CI. Existing approvals are the source; these are requested amounts, not ledger balances or payment evidence.
- [ ] Establish canonical accounting records and approved accounting policies: chart of accounts, expense evidence, revenue recognition, investment and investor register, capital allocations, budgets, payables, refunds, commissions and settlement reconciliation.
- [ ] Implement controlled accounting posting and correction workflows with audit, immutable approved transaction snapshots, idempotency and segregation of approval, execution and payment; no bank transfer or payment activated by Step 26.
- [ ] Build reconciled financial statements, period-based P&L, cash-flow and investor reports, audited export, least-privilege finance access and tests. Avoid treating booking value or approval amounts as realized revenue.
- [ ] Preserve existing booking/commission reporting and reconcile legacy finance requests; confirm statutory/accounting requirements with qualified reviewers before operational activation.

## L. Step 27 — Marketing, ads and promotions
- [ ] Verify Founder and Co-Founder marketing request register, RLS scope, role-specific approval links, requested budget amounts, status filters and signed-in preview; the shared register reads up to 50 requests and creates no actual campaigns.
- [ ] Implement canonical campaign, ad placement, sponsored listing, creative asset, offer and referral records, approved budgets and schedules, publication workflow and clear sponsored-content labels.
- [ ] Ensure approved decisions do not automatically publish or spend. Add authorized execution, spend limits, reconciliation, cancellation and duplicate prevention before external ad integrations.
- [ ] Add human-reviewed AI content drafts, server-side provider credentials, rate limits, privacy-safe attribution, opt-in campaign notifications and verified campaign analytics (impressions, clicks, conversion, actual spend and ROAS).
- [ ] Verify coupon eligibility, usage caps, booking price consistency and refund treatment; do not activate promotion discounts or paid placements until backend and tests are accepted.

## M. Step 28 — Business management and analytics
- [ ] Verify executive record-count snapshot on Founder dashboard under real signed-in staging sessions, including every count query, actual RLS scope, missing-data states, mobile layout and build/CI.
- [ ] Reconcile role-scoped booking, partner, office and approval counts with canonical source records. Current snapshot is all-time visible records, includes all booking statuses, and is not an audited company total or unique customer count.
- [ ] Add time-range analytics, booking funnel, completed/cancelled trip metrics, occupancy, partner reporting, growth comparisons, data quality and privacy-safe customer reporting; no fabricated KPIs.
- [ ] Define and approve multi-business entities, ownership, business-specific scopes, cost centers and cross-business consolidation. Do not represent proposed business lines as registered or operating entities.
- [ ] Connect reconciled Capital and Growth metrics only after actual accounting and campaign-event integration; add authorized exports, audit, and regression coverage.

## N. Step 29 — Automation, notifications and security
- [ ] Verify explicit notification read marking, unread filter, employee inbox and safe role-specific links in authenticated staging. Staging catalog confirmed own-row SELECT/UPDATE RLS and authenticated UPDATE limited to read_at; actual session tests and build pending.
- [ ] Implement durable task and approval reminder scheduler with deduplication, retry/backoff, failure visibility, delivery acknowledgements and time-zone policies. No scheduled jobs enabled by Step 29.
- [ ] Add authorized employee and leadership notification preferences, email, WhatsApp and push provider connections with consent, minimal message content, verified delivery and safe secret handling.
- [ ] Complete active employee access enforcement across existing guards and direct RPCs, session revocation, security alerts, incident reporting, audit retention and private caching; no custom security controls declared live before verification.
- [ ] Verify backups and restore drills, monitoring, actual deployment status, dependency scans, advisor findings and CI logs. Do not present unavailable system health as success.

## O. Step 30 — Consolidated acceptance: OPEN
Audit baseline: ebcc77f9365d905e4777ecdcd261d65c6d60fa65.
- Vercel confirmed READY for baseline branch preview, deployment c9xNr6qcanjh44TYmRUsszKKftPC; this proves build, not authenticated acceptance. New commits need separate checks.
- At baseline, current branch 125 commits ahead of main, 0 behind. 13 open PRs found (#4, #11, #16, #21, #27, #29, #30, #31, #39, #40, #41, #42, #43).
- After first Step 30 changes, comparisons show #41 and #42 head branches are ancestors of working branch, as is unified baseline; #43 diverged, 3 commits not ancestors, 37 changed-file entries in reverse comparison. PlaceSearch accessibility fix already has identical blob on both branches. Reconcile dependency lock, design lab, SW/private cache, workflow and remaining files by content; do not blindly merge or close PRs. GitHub PR-only workflow result empty; push CI result not verified.
- Application guard now checks canonical active identity and matching role after AAL2, allowing active/on_leave employment. Staging aggregate confirmed all 9 current membership rows had matching active identity at inspection (2 Founder, 2 CEO, 3 Co-Founder, 2 employee). Direct DB role helpers still lack canonical access enforcement; candidate supabase/migrations/20261202104456_thg_active_management_identity.sql is not applied. Verify RPC dependencies and full negative authorization tests before activation.
- Step 22 query candidate assumes a single active Founder/CEO, but staging has multiple members per role; explicit recipient selection or approved designated recipient policy is required. Keep disabled.
- Staging advisors returned 4 grouped finding categories: RLS enabled without policy, anon SECURITY DEFINER execution, authenticated SECURITY DEFINER execution, leaked password protection. Review underlying objects and intent; no advisor remediation claimed.
- [ ] Complete remaining implementation in sections A–N, in dependency order: security/identity and CI, approval executors and workforce, Connect/office, accounting and marketing, analytics/automation, then full authenticated mobile/desktop acceptance.
- [ ] Keep main and production untouched. No actual payments, ads, automated security or messaging activation without their required acceptance.
- [ ] Final acceptance remains blocked; do not mark 30/30 complete or supply a production-ready certification until evidence is recorded.
These are proposed milestones, not proof of completion; inspect existing modules before adding new code. Payroll calculations must remain gated until approved salary, leave, attendance and statutory rules are validated.

## Step 30 — Batch A checkpoint (partial)
- PR #43 reconciliation by content: PlaceSearch fix identical; current service worker is stricter than #43 (no HTML cached); preview config already fails closed unless staging URL and publishable key configured; existing security workflow already scans secrets and dependency lock. Do not replace these with older versions or duplicate CI jobs.
- Ported decision validation into existing management server action using dependency-free pure helper; active-identity predicate shares the same testable module. This is equivalent validation, not installation of Zod or the full #43 component stack.
- Local Node 22.16.0 regression execution of both exact GitHub blob-hash-matched files: 3 tests passed, 0 failed (valid/invalid decisions and active/inactive identities across all four roles). This does not verify DB RLS, MFA sessions or the entire app build.
- Existing web build workflow now runs access-validation regression and fails readiness/transport errors instead of accepting HTTP 000. Remote CI and new preview not yet accepted.
- Lock inspection: current branch retains existing Vitest/RTL/lucide setup; #43 dependency lock and design lab differ. Current package engines >=20 is inconsistent with locked Vitest and jsdom engine requirements (jsdom requires Node 22.22.2 or compatible later LTS). CI uses Node 22; reconcile declared engines/lock and verify real clean install before closing #43.
- [ ] Complete #43 design lab/dependency integration without replacing current UI or lock; reconcile remaining PRs by content and verify CI. Do not close or merge blindly.
- [ ] Apply canonical DB access migration only after isolated regression and review. Employee login, Digital ID QR/PDF, claims, advisor review and signed-in acceptance remain open. No production or database writes in this checkpoint.

## Step 30 — Batch A identity checkpoint (partial)
- Employee ID login now re-reads the canonical employee after password authentication and rejects changed, revoked, inactive or mismatched identity before redirect. Existing login flag remains gated; durable abuse controls including unknown IDs and authenticated acceptance remain unimplemented/unverified.
- Digital ID application now offers a new request after permanent invalidation (new independent approval required, not reactivation) and resets stale submission state on changed server status.
- Wallet now rechecks current issuance and reference, invokes the browser print dialog and uses a print-specific card layout with verification timestamp; Save as PDF depends on browser availability. No server-generated PDF, QR verification or public ID endpoint. Browser acceptance and mobile print behavior not verified.
- Staging catalog confirmed no anonymous EXECUTE on management_role, require_member, attendance_checkout and four Digital ID RPCs; authenticated EXECUTE is allowed for the public RPCs and management_role, not require_member. These catalog checks are not end-to-end authorization tests. Canonical DB access helper candidate remains unapplied pending regression.
- [ ] Complete trusted distributed login rate limiting, direct RPC active-role enforcement, internal privacy-safe QR design, actual signed-in tests, CI and preview checks. Keep activation disabled until acceptance. No database or production writes in this checkpoint.


## Batch A — employee login abuse-control checkpoint
- Staging inspection found no reusable dedicated employee-login rate limiter; cab booking attempts are unrelated.
- Added supabase/migrations/20261202104113_thg_employee_login_rate_limit.sql (not applied): atomic service-only reservation, proposed 5 attempts per hashed ID and 300 overall per 10-minute fixed window. Limits are provisional; boundary bursts, targeted lockout and global denial of service require testing and perimeter throttling. No raw IDs or passwords stored. Retention cleanup still required.
- Server action now rejects before directory lookup if reservation fails; HMAC key must be 64 hex characters in server-only THH_EMPLOYEE_LOGIN_HMAC_KEY. Existing test suite updated for missing and malformed key. No secret or flag configured. Keep disabled until trusted-IP protection, RPC grants, concurrency, retention and signed-in staging acceptance are verified.
- Digital ID invalidated-state reapplication already exists; wallet reference lookup uses confirmed requester_id column. QR and PDF remain pending. No database writes, production changes or remote test pass claimed in this checkpoint.

## Consolidated batch acceptance
1. Reconcile this register with latest branch/PR/migration ledger and approved specs; resolve duplicate implementations.
2. Complete outstanding backend and UI modules using canonical records and secure role guards.
3. Run repeatable staging-only database, unit, integration, browser and negative authorization tests; document actual evidence, failures and retest results.
4. Verify preview, private caching, MFA, audit logs, secrets, security advisors, mobile usability, and no sample data presented as live.
5. Provide one consolidated acceptance report and staging preview. Main merge and production activation require explicit approval. A security-dependent feature stays disabled until its own prerequisite tests pass.

## Batch B — holiday calendar checkpoint
- Existing holiday/schedule catalog inspection did not identify a reusable table; added supabase/migrations/20261202113452_thg_company_holidays.sql, not applied. CEO proposal, independent Founder approval + apply, published company/office scope, duplicate date/scope protection and active corporate RLS. Calendar route /management/holidays and navigation gated by THG_HOLIDAY_CALENDAR. Structured holiday category excluded from generic form. No holidays seeded, no payroll changes. Validate migration, role visibility, duplicate races, approval execution and UI before activation. Cancellation, schedules and paid holiday policy remain pending. Vercel build-rate-limit previously reported; latest build and CI not verified.

## Batch B — dated duty roster checkpoint
- Added supabase/migrations/20261202112931_thg_employee_duty_roster.sql (NOT applied) and gated /management/schedule page; CEO inserts dated shifts or explicit weekly off entries, Founder/CEO read company roster, other active corporate identities only own rows. RLS requires current identity, AAL2 via existing role helper, valid assigned active office and active target employee. Unique employee/date, audit trigger, same-day shifts and 90-day planning horizon are proposed initial restrictions, not company policy. No actual duty records, salary or attendance mutation. THG_DUTY_ROSTER remains disabled until migration, negative authorization, audit, concurrent duplicate and signed-in tests pass. Recurring schedules, corrections/cancellation, night shifts, leave/holiday conflict handling and payroll integration remain pending. Vercel and CI not verified in this checkpoint.

## Batch B — payroll statement checkpoint
- Added docs/migrations/thg-payroll-statement-candidate.sql (NOT applied), /management/payroll and gated navigation. Proposed CEO manual amounts, independent Founder approval + explicit apply, one published immutable statement per employee/month. Reuses central approvals; integer-paise arithmetic, current active identity and subject binding, employee self-only published statement RLS. No names or salary amounts in generic notification title. Confirm generic approval details, audit log/API confidentiality (including independent admin) and actual role policies before introducing any salary data. No official payslip, salary master, payment, attendance/leave deduction, statutory calculation, correction/reversal or former employee access workflow. THG_PAYROLL_STATEMENTS stays disabled. No DB or production change; full CI and deployment unverified. Batch B remains partial; all candidates must pass consolidated staging acceptance before activation.

## Batch C — directed Connect recipient checkpoint
- Revised existing (unapplied) supabase/migrations/20261202105451_thg_connect_queries.sql and ConnectQueries.jsx. Explicit eligible CEO for employee and eligible Founder for CEO/Co-Founder; no inferred primary account or broadcast. Minimal recipient directory, active-role validation, selected recipient bound to retry key and same payload; participant-only reads, one reply and generic notification remain. THG_CONNECT_QUERIES must stay disabled until staging migration, AAL2/role/recipient isolation, concurrency, replay and signed-in tests pass. Leadership account designation, multi-message conversations, groups, attachments, meetings and announcements remain pending. No database writes or production changes. Build and CI unverified.

## Fast closure gate — 2 December 2026
- Freeze new scope. The working branch is feature/thg-founder-dashboard; all remaining items stay OPEN unless tested. Batch A/B/C contain committed code and unapplied candidates; D/E remain incomplete. No production/main merge or arbitrary PR closure.
- Remote check at 0e14750eddb849c32b5b0eac2f52a3db9695fa52 returned Vercel failure with build-rate-limit; PR-filtered workflow runs empty, not evidence of passing or failing push CI. Prior READY preview is not the latest implementation.
- Verified exact GitHub blob hashes for payroll-preview.mjs, its test, activity-summary.mjs and its test locally, then ran node --test on both test files under Node 22.16.0: 2 suites passed, 0 failed. This verifies arithmetic, current-month activity and CSV unit cases only, not full build or signed-in RLS.
- CI commit 5b44f1ac2e975cd232d80816c113b0b741cce4ab pins Node 22.22.2 (locked jsdom minimum) and adds signed-out redirect checks for leave, holidays, schedule and payroll. CI execution unverified; reconcile package.json/lock engine metadata and perform clean install during acceptance.
- Priority: consolidate and verify existing candidate migrations and active-identity access; resolve approval/privacy and security findings before enabling gates; run clean build and authenticated role acceptance; only then reconcile and merge approved PRs. Complete remaining office, communication, finance, growth and automation scope without claiming unavailable features are functional. Do not bypass Vercel limits or require paid upgrades without Founder approval.

## Batch A — combined closure checkpoint (all four items reviewed)
- PR/CI: pre-change branch ahead of main 180, behind 0; company-management and management-portals are ancestors. Foundation branch still diverges by three commits (38 changed-file entries in reverse comparison). Do not close or merge remaining PRs blindly. Reconciled root Node engine declarations in package.json/lock with locked jsdom and CI. Full clean install unavailable (npm registry DNS EAI_AGAIN); Vercel build-rate-limit confirmed on starting head. Remote CI/build not passed.
- Login: added explicit THH_EMPLOYEE_LOGIN_PERIMETER_VERIFIED gate and malformed FormData rejection; updated Vitest gate fixture. Existing service-only limiter candidate now includes bounded expiry purge RPC (unapplied, unscheduled). No HMAC secret, rate verified flag or perimeter flag configured. Actual rate-limit, retention, authenticated login and negative tests still required.
- Digital ID: dependency-free UUID-only QR version 3-L, mask 0, with four-module quiet zone and internal Founder verification instructions in existing wallet. Two independent Python qrcode 8.2 matrix vectors matched local JS; independent OpenCV decode returned expected synthetic UUID; local source blob SHA 108da06c8e399aa9022826c15a02e4271e5e1b0e matches GitHub. Added CI regression file; remote execution unverified. Existing verified print/save-as-PDF remains browser-dependent; no server-generated PDF. Real authenticated issuance, phone scanning and print acceptance pending. No external QR service or employee PII encoded.
- Staging security: confirmed management_role and require_member owned by postgres, SECURITY DEFINER, empty search path, anon execute denied, authenticated allowed only for management_role. Current SQL still only checks membership/AAL2, not canonical active identity. Candidate remains unapplied pending isolated regression and invitation/claim verification. Advisor reported 8 RLS/no-policy INFO (including private deny-by-default tables), 12 anon definer WARN and 76 authenticated definer WARN, plus leaked-password protection disabled. These are findings, not confirmed exploitable vulnerabilities. Review RPC intent and scopes before revoking grants; no blanket revocation. Session revocation, actual advisor remediation, and negative authorization tests remain open. Supabase public changelog/doc fetch unavailable. No staging database changes or production/main changes in this checkpoint.
- All four items remain OPEN for acceptance; code progress must not be reported as activation. Next release gate: clean build, isolated migration regression, verified perimeter and flags, signed-in acceptance, then staging preview and Founder approval. No further feature expansion in Batch A.

## Foundation consolidation closure — 2 December 2026
- Staging migrations 20261202104113_thg_employee_login_rate_limit and 20261202104456_thg_active_management_identity applied. Exact SQL recorded in supabase/migrations. The limiter catalog confirmed RLS enabled, no anon/authenticated read or EXECUTE, service-only execution, invoker functions. Synthetic five-allowed/sixth-rejected, separate bucket and expiry cleanup rollback fixture passed, and post-rollback row count was zero. Login flags remain disabled; perimeter, concurrency, retention scheduling and real signed-in tests pending.
- Canonical identity candidate active/suspended/AAL1 rollback checks passed and claims/permissions fixture 16/16 passed. Post-application catalog confirmed active identity join, MFA, and unchanged helper grants. No session-wide revocation or full RPC authorization acceptance claimed.
- Direct PDF download source committed at 4c3ea3584c301b2fc9b52c3889ad1709af074500; synthetic serializer result was reported in prior checkpoint conversation, but mobile and signed-in acceptance remain pending.
- At branch consolidation, PR #40, #41 and #42 had zero unique commits relative to feature/thg-founder-dashboard. Closed all three as superseded with explanatory PR body append, without merge or branch deletion. PR #43 has three unique commits and remains open pending content reconciliation. Latest checked build status on 6b891b05756c6479e76c867eedd25dc269176dca was Vercel failure/build-rate-limit. Keep one working branch; do not imply four security items fully accepted or main/production released.

## Single-branch staging activation — 2 December 2026
- THG Connect migration 20261202105451 applied after rollback fixture passed recipient routing, participant-only visibility, reply, replay and AAL1 denial. Verified table RLS, anonymous read/execute denied, authenticated direct insert denied. Exact migration committed. Preview-only THG_CONNECT_QUERIES=enabled configured on feature/thg-founder-dashboard; hosted verification still required.
- Employee ID login remains gated because branch-specific server credentials and verified perimeter throttling are absent. Do not copy production secrets or mark verification flags true without evidence. Leave, holiday, roster and salary candidates remain unapplied; do not enable their flags before SQL and role tests. Digital ID signed-in issuance and mobile acceptance remain open. Main and production unchanged.

## Main merge audit — 2 December 2026
- At reviewed head 7e359926b49fd8257fee43003feb53f9f7751b90, main c59a3332d4db17768b889e7d721a5f91b0c145d3 was an ancestor (214 ahead, 0 behind). Comparison returns 300 file entries (API cap); this is a broad integration, not a completed full diff review. PR #43 still has three commits outside this branch.
- Staging roster, leave and holiday ledger versions 20261202112931, 20261202113259 and 20261202113452 confirmed. Restored previously applied holiday SQL at 67e94abe7fc9ecf58e9689cbc9c891332d3658b6 from exact reviewed candidate blob 9c45845f33c8afc87c38a3506e72cc0014a3532c. No migration replay. Keep preview-only module gates and payroll hold unchanged.
- Vercel status at reviewed head failed with build-rate-limit; newest ready preview is 1492451, not premium redesign. Exact-head PR workflow results were unavailable before opening PR. Release readiness workflow currently targets integration baseline rather than main. Production env metadata returned NEXT_PUBLIC_SUPABASE_URL but no NEXT_PUBLIC_SUPABASE_ANON_KEY, which web/lib/config.js requires; verify before release. Production schema parity and deployment behavior are not verified. No production database or settings changes.
- Founder requested audit and merge. Do not force merge while build, schema/environment readiness, signed-in acceptance and PR reconciliation remain unverified. One consolidation PR to main for CI; no new branch. Ghumopahad- repository untouched.

# THH 19.0.1 — maintenance candidate

Base: `e7ac5a80081c6af6882577cc85f2883606d2ac5a` (`preview/ghumo-pahad-homepage`). This is a staging-only candidate, not production release approval.

## SQL deduplication

Seven documentation SQL copies had identical Git blob hashes to their canonical migrations. The migration files are unchanged; only duplicate documentation copies were removed. Historical notes describing candidate/application status refer to the checkpoint at which they were written, not current database ledger state.

| Removed documentation copy | Retained migration |
|---|---|
| `docs/migrations/digital-id-issuance-candidate.sql` | [20261202083300_thg_digital_id_issuance.sql](../supabase/migrations/20261202083300_thg_digital_id_issuance.sql) |
| `docs/migrations/employee-login-rate-limit-candidate.sql` | [20261202104113_thg_employee_login_rate_limit.sql](../supabase/migrations/20261202104113_thg_employee_login_rate_limit.sql) |
| `docs/migrations/thg-active-membership-candidate.sql` | [20261202104456_thg_active_management_identity.sql](../supabase/migrations/20261202104456_thg_active_management_identity.sql) |
| `docs/migrations/thg-connect-query-candidate.sql` | [20261202105451_thg_connect_queries.sql](../supabase/migrations/20261202105451_thg_connect_queries.sql) |
| `docs/migrations/thg-duty-roster-candidate.sql` | [20261202112931_thg_employee_duty_roster.sql](../supabase/migrations/20261202112931_thg_employee_duty_roster.sql) |
| `docs/migrations/thg-holiday-calendar-candidate.sql` | [20261202113452_thg_company_holidays.sql](../supabase/migrations/20261202113452_thg_company_holidays.sql) |
| `docs/migrations/thg-leave-approval-candidate.sql` | [20261202113259_thg_employee_leave_requests.sql](../supabase/migrations/20261202113259_thg_employee_leave_requests.sql) |

The distinct payroll candidate is retained. No SQL was applied, renamed or changed. No feature flags, authentication rules or production data were modified. The three leadership route loading boundaries now reuse one component; their route files are retained. Package and lockfile root versions are aligned at 19.0.1; dependency constraints and resolved packages are unchanged.

## Release gates

Run clean `npm ci`, `npm test`, `npm run typecheck`, `npm run build`, Playwright and security checks on the maintenance branch. Verify signed-in staging acceptance and historical secret remediation before a production decision. Existing pending register remains authoritative for unfinished work. No main merge or production deployment authorized by this candidate.

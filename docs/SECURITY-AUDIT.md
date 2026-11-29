# Foundation security audit

Reviewed 29 November 2026 against integration baseline `d6fc026a03df84b624ec2fdb5616769a250bc249`.

| Control | Evidence |
| --- | --- |
| Vercel isolation | The deployment for `2e1d1ef9edc7777f19abb7b995aa8184b3e49708` is a protected preview from the foundation branch. Its Next configuration forces the public server and browser clients to the staging project. A feature-branch build outside a hosted preview fails. Vercel metadata showed production database variables as production-only. The one preview service-role key was restricted to a different branch. |
| Supabase project | `thh-staging` (`gboxcnxgdkcewstkxogt`) reported healthy. A read-only catalog query verified RLS enabled on profiles, management members/work/events, cab rides/bookings, booking requests, homestay rooms and partners. This checks flags. Policy enforcement across identities still needs regression runs. |
| Dependencies | `npm audit --audit-level=low` found zero known advisories in the resolved npm graph at the time of testing. |
| Secrets | Gitleaks 8.24.3 found zero leaks in the two original feature commits above the integration baseline. The web workflow now scans the PR range with redaction and read-only repository permissions. |
| Management | The normal approval action validates item ID, transition and note with the shared schema. Its role, MFA, allowed-transition lookup and Supabase RPC remain authoritative. The Design Lab checks staging, the branch preview flag, Founder membership and AAL2 on the server. |
| Cache and private routes | Anonymous route guards and the private offline fallback passed in both browser profiles. Signed-in cross-account cache isolation remains pending. |

## Staging advisor findings

- One function executable by anonymous clients and one function executable by authenticated clients triggered SECURITY DEFINER warnings. Review the specific grants and internal authorization against the newer unified migrations before changing them. [Anonymous grants](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) · [Authenticated grants](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)
- One table has RLS enabled without a policy. Confirm that access denial is intended for ordinary users. [RLS policy advisory](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)
- Leaked-password protection is flagged by the advisor. The project entitlement and a suitable free equivalent remain to be verified. [Supabase password security](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)

No critical issue appeared in the executed npm audit. This does not clear the outstanding database warnings, static analysis, or signed-in authorization and concurrency checks. Supabase checks in this pass were read-only.

## CI and release checks

Keep the existing web gate required. On the unified branch, reuse its independent database, security and browser jobs so the same checks are maintained in one place. CodeQL and OSV still need an explicit run or configuration decision there. A Dependabot configuration activates from the default branch, so activation is outside this staging-only change. No branch protection, production settings or merge settings were changed.

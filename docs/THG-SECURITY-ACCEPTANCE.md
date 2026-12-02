# THG security and Founder verification — 2026-12-02

Scope: staging only; no real accounts created, no production or main modifications. Existing implementation branch remains canonical for this work.

## Verified against staging

- All public tables have RLS enabled; zero anon/authenticated roles can bypass RLS.
- Zero public management_* or approval_* functions executable by anon.
- Two Founder memberships have confirmed email and verified MFA. This does not prove an actual signed-in session, account ownership, or MFA enforcement for every RPC.
- Existing preview was READY for 4668212248cd4217907603cf4c70d54ec7190bfe. Existing web, browser, database and project-report checks passed at that SHA.
- Added guard regression tests for role isolation, AAL1, MFA errors, missing session, and role routing; CI must verify new commit.

## Release blockers

- Gitleaks run 46835725613 reports 132 findings from historical commit c59a3332d4db17768b889e7d721a5f91b0c145d3 in web/public/icons/logo.svg.html, removed from current branch in 4668212. The file is a scripted HTML export, not an SVG. Do not blanket allowlist, suppress the scanner, or expose findings. Identify owners and revoke/rotate any genuine credentials; coordinate repository-wide history cleanup with owner if needed. Main history is not rewritten in staging-only work.
- Supabase advisor reports 12 anonymous and 71 authenticated SECURITY DEFINER function advisories, plus leaked-password protection disabled. These are advisories, not confirmed exploits. Review intended public endpoints and function-level authorization individually; do not indiscriminately revoke existing RPCs. No paid feature enabled.
- Signed-in Founder desktop/mobile acceptance, approval hierarchy reconciliation, invitations and dynamic dashboard creator remain pending. No password or MFA seed collected. Founder must test with their own account.

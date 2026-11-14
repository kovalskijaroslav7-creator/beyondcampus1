# International Student Passport and eligibility — implementation increment (14 November 2026)

This branch extends the **existing** Sites project `appgprj_6aec57ae70e08191adfccb5d1430967a` and its existing D1 backend. No Supabase switch is made.

## Implemented in this branch
- Optional citizenship, current residence, residence status, languages, destination preferences, attendance format and funding preference stored per authenticated user in `student_passports`.
- D1 migration `0001_student_passports.sql`, preserving the existing `profiles` and `saved` tables.
- Updated `/api/me` to save and delete the passport in the same D1 batch as the core profile.
- Optional machine-readable `eligibilityRules` fields on opportunity records. Editors/API can supply these only after consulting official published criteria.
- Deterministic three-way evaluator: **Eligible**, **Not eligible**, **More information needed**; reasons are displayed on detail pages.
- Missing source-backed rules remain **unknown**, even if a user manually ticks an unstructured provider requirement. No fabricated acceptance probability.
- Site header now says Global opportunities rather than Ireland edition.

## Operational checks required before production publication

1. Apply D1 migrations to the exact Site's database using the hosting migration workflow. Ensure the `student_passports` table exists **before** deploying code that queries it.
2. Run `npm run install:ci && npm run db:local && npm run typecheck && npm run build` in a clean checkout.
3. Test saved profiles including all optional passport fields; refresh, export, delete and compare with a second account.
4. Test known-eligible, known-ineligible and unknown requirement cases; confirm closed listings never display Eligible.
5. Confirm the existing 14 records remain intact; source-backed rules must only be added after official confirmation.
6. Verify real hosted login and D1 bindings; merging GitHub code alone does not automatically publish the Sites project.

## Not implemented by this increment
- Continuous cross-border discovery, verified new opportunity imports, scheduling, alerts and application tracking.
- Complete UA/RU/EN translations, new categories and a new source registry.
- Production deployment or live identity tests.

## Privacy and matching constraints
Citizenship and residence are distinct, optional fields; they must not be inferred from a user's interface language. Do not use residence-status text to automatically infer a visa entitlement. A structured rule is not authoritative without the linked provider source. Provider admission decisions are final. 

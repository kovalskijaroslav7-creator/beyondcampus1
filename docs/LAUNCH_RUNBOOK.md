# BeyondCampus — safe release runbook

## Scope and identity

Original ChatGPT Sites project: `appgprj_6aec57ae70e08191adfccb5d1430967a`.

GitHub repository: `kovalskijaroslav7-creator/beyondcampus1`. Review PR #1 before release. This is the **existing** Sites project, not a new Vercel/Wix/Cloudflare deployment.

Application storage: Cloudflare D1, binding `DB`. The build system uses Vinext, React and the existing Sites identity gateway.

## Verified data and functionality

The current source files contain **1,600 Himalayas remote job records**, **183 EACEA Erasmus Mundus Masters programmes**, and **14 existing editorial records**. These are 1,797 distinct catalogued opportunities; availability, eligibility, visas, fees, and funded-place status remain provider-dependent. Never claim all 1,797 are confirmed open or available to any nationality.

Existing programme URLs and user tables must be preserved. Do not substitute Supabase or replace the D1 database.

## Release blockers — required before publishing

1. **Inspect the current live environment and export a D1 backup.** Record production database identifier, migration history, app version, auth gateway and current user count. Confirm it is the `DB` binding belonging to this Sites project.
2. **Apply the three additive schema migrations to the production database in ascending order** using the production Sites/Cloudflare migration mechanism, not the local `.wrangler/state` database:
   - `drizzle/0001_student_passports.sql`
   - `drizzle/0002_discovery_and_applications.sql`
   - `drizzle/0003_notification_preferences.sql`
   Never rerun `0000` as a destructive reset. Verify the new tables exist and the original `profiles`, `saved`, `opportunities`, `editors` and `catalogue_imports` remain intact.
3. **Confirm the latest PR checks are green.** Required: local migrations, source freshness and uniqueness, TypeScript, production build, catalogue HTTP checks and unauthenticated security tests.
4. **Publish the new source into the exact registered Sites project.** A GitHub merge by itself does not prove that the Sites hosting environment has deployed or adopted new D1 bindings. Check the actual deployment logs and returned public URL.
5. **Smoke-test the actual hosted URL:** homepage `/`, `/explore`, `/sources`, `/insights`, `/calendar`, `/applications`, `/notifications`, `/profile`, `/saved`, and a specific opportunity. `/api/catalogue/stats` should report **1,797** total records with **1,600** sourced jobs, **183** Erasmus Mundus programmes and **14** preserved originals (while snapshots are fresh and unchanged).
6. **Test real hosted login with two independent test users.** Save a record, edit passport, set reminder and application status as user A; verify user B cannot read or edit any of A's data. Test notification preferences, account export, deletion and editor-only API denial. Do not publish publicly until authenticated user isolation is confirmed.
7. **Verify source links, accessibility and mobile layout** with live browser tests; follow at least five unique jobs and Erasmus consortium links. Confirm the source attribution page is visible and that generated CSV files do not execute spreadsheet formulas.
8. **Check cost controls.** Public source jobs sync daily and Erasmus Mundus weekly through GitHub Actions, no paid API keys. Confirm GitHub/hosting billing caps and disable paid overages in account settings.

## Rollback

If the hosted release fails, roll back the application deployment to the prior working Sites revision and keep D1 data intact. The three new schema migrations are additive; do **not** delete tables or user data as a rollback. Preserve a backup and investigate logs. Once fixed, re-run production checks.

## Live-site URL policy

The `sites-project://` identifier is a project link inside ChatGPT and is **not proof of a public web URL**. Do not invent `beyondcampus.com`, `*.vercel.app`, `*.workers.dev` or other domains. Copy and verify the actual public URL from the successful Sites deployment only.

## Outstanding improvements

Continue sourcing genuine conferences, youth exchanges, volunteer projects, and scholarship calls from rights-compliant official feeds. Finish complete UA/RU translations, hosted user testing and accessibility review. No automatic job applications or unsolicited alerts are enabled.

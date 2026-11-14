# BeyondCampus international expansion — 14 November 2026

## Exact project preserved
GitHub: `kovalskijaroslav7-creator/beyondcampus1`, branch `feat/global-passport-eligibility-20261114`.
Sites project ID: `appgprj_6aec57ae70e08191adfccb5d1430967a`.
Stack: Vinext/React, Cloudflare Workers, D1. No Supabase switch or new project.

## Implemented (code and snapshot)
- 14 inherited editorial programme records preserved, including the existing Mundus Journalism listing.
- **1,600 unique actual remote jobs** imported from the official Himalayas public JSON API into `data/himalayas-snapshot.json` on 2026-11-14. These are jobs in a source feed, not 1,600 scholarships or 1,600 personally eligible positions.
- Daily GitHub Actions snapshot synchronisation, sourced HTTPS links, deduplication, active expiry checks, source credit, current source timestamps and a three-day freshness fail-closed limit. A failed refresh keeps the last good file, but the site hides stale external jobs.
- Geographic enrichment searches worldwide listings and countries relevant to Ukraine, Ireland and the wider region; as of 2026-11-14, 302 source items show no location restrictions and 203 include a target-market or Irish residence location. These are location-listing matches, not verified work authorisation.
- **183 distinct Erasmus Mundus Joint Masters** imported directly from the European Commission / EACEA official catalogue on 2026-11-14, each with a unique EU project ID and consortium/source links. They are study programmes, not 183 confirmed open or funded applications.
- Server-side catalogue merges both dated source snapshots with D1 editorial records. Snapshot jobs can be saved in D1 on demand. Source-managed entries do not overwrite original editorial records.
- Optional expanded Student Passport, account-scoped persistent data, export and erasure.
- Three-way eligibility checker and explained criteria, with unknown criteria never guessed. Citizenship, residence and work authorisation are separate.
- Account-scoped application tracker, statuses and notes, preserved even if a remote listing expires.
- Application preparation workspace with draft based exclusively on user-entered facts, checklist and original application links.
- Saved-opportunity deadlines and reminders calendar.
- Discovery filters by source freshness, format, job type, seniority and Passport assessment.
- Interest, funding, destination and attendance preference matching with reasons, not a fabricated acceptance probability.
- Basic EN/UK/RU language switch for the global navigation and primary discovery UI; language does not imply citizenship.
- Light/dark theme toggle, user-controlled and stored locally.
- Private opt-in in-app notification centre: new source-posted matches, approaching saved deadlines, recently posted funded listings. All notifications off by default; no emails or push are sent.
- Public `/api/catalogue/stats` gives source counts used by CI to assert >=1,000 actually projected records; verified real source inventory is not merely a JSON count.
- Public source-transparency page, original-source attribution and privacy-first API access.

## Database changes
- `0001_student_passports.sql` — user-owned passport JSON.
- `0002_discovery_and_applications.sql` — source sync state, external source item IDs, private application tracker.
- `0003_notification_preferences.sql` — per-user consent settings for in-app updates.
- Existing editor, profile, shortlist, 14 editorial entries, and authentication integrations preserved.

## Current record counts
1,600 sourced remote vacancies + 183 sourced Erasmus Mundus Master's programmes + 14 original editorial listings = 1,797 individually sourced or editorial records. Programme scholarship availability is unknown unless checked on each consortium site.

## Validation
GitHub Actions `.github/workflows/validate.yml`:
- Clean locked dependency install
- All D1 migrations locally
- Verify source snapshot: >=1,000 unique genuine records, HTTPS links, attribution, no expired entries, file fresh
- TypeScript check
- Production build
- HTTP smoke tests: homepage, explore, applications, calendar, notifications, sources, profile, saved, unauthenticated API denial, and server catalogue count >=1,000
Do not claim a step succeeded until its workflow result is green.

## Important limitations
- **Not deployed to the original Sites hosting project yet.** GitHub sync and commits do not imply Sites publication.
- **Do not merge/publish before applying both new D1 migrations to the actual production database.** Live user, permissions and data persistence need hosted tests.
- Jobs are a third-party sourced feed and may require work authorisation or specific residence. Provider confirmation is still needed.
- Not a completed all-category international database: official Erasmus Mundus study programmes are now sourced, but ESC volunteering, most youth exchanges, conferences and separate grants still require new source adapters.
- Translations are partial: provider-authored content is not machine-translated automatically.
- No automated email/push notifications or fully AI-generated cover letters; an opt-in in-app centre, in-app dates and truthful user-driven drafts are available.
- No automatic application submission; user authorisation remains essential.
- A public launch still requires deployment, privacy-controller details, accessibility and security review.

## Operational costs and safe operation
Himalayas public API is free with visible attribution and original `applicationLink` usage. Snapshot job targets 1,600 records at a daily cadence (roughly 60 HTTP pages) and stops on rate limits; no paid APIs are used. GitHub Actions consumption and free allowance must be reviewed periodically. Disable paid overages at the GitHub account/billing level; code alone cannot enforce provider billing settings.

## Next priorities after deployment
1. Apply all three new production D1 migrations, publish and test live auth and database.
2. Verify 1,600 snapshot rows actually render and are searchable on the live site.
3. Integrate more official scholarship, Erasmus+, European Solidarity Corps, youth conference and research sources, each under its published access conditions.
4. Complete translations, in-app notifications with opt-in, application-document persistence and accessibility QA.
5. Add source-specific update monitoring, quality assurance and explainable relevance ranking.

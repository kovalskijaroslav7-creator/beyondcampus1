# BeyondCampus

Global student and early-career opportunity discovery, built with React 19, TypeScript, Vinext/Vite, Cloudflare Workers and D1 (SQLite). The existing Sites project and its original 14 researched opportunities are preserved.

## Source-backed expansion in this PR

The preview branch now includes **1,797 distinct catalogue records** as of 14 November 2026: **1,600** remotely advertised jobs from Himalayas, **183** Erasmus Mundus Joint Masters from the official European Commission/EACEA catalogue, and **14** original researched programmes. These are real source-linked records, not a claim that 1,797 openings or scholarships are available to every visitor. The university consortium determines admissions, scholarship availability, deadlines and final eligibility. Jobs can have geographic or work-authorisation restrictions.

`data/himalayas-snapshot.json` is refreshed by the daily public-API workflow. `data/erasmus-mundus-snapshot.json` is updated weekly from the official Commission catalogue. Both preserve original destination links, use unique source IDs and fail closed on stale or incomplete data. On the public `/sources` page and `/api/catalogue/stats` users can inspect source attribution and genuine counts.

New draft capabilities include voluntary Student Passport, explainable three-way eligibility, application tracker, truthful application preparation, saved-deadline calendar, opt-in in-app alerts, Ukrainian/Russian/English primary navigation and query aliases, and user-controlled dark mode.

**These changes have not been deployed to the original Sites project.** Apply `0001_student_passports.sql`, `0002_discovery_and_applications.sql`, and `0003_notification_preferences.sql` to its *actual* D1 database before publishing the new code. Validate real sign-in, user isolation and data export/deletion first. See `docs/global-platform-increment-2026-11-14.md`.

For a production release, follow [the safe D1 + Sites launch runbook](docs/LAUNCH_RUNBOOK.md) rather than merging code without migrations.\n\n## Run locally

Install Node.js 22.13 or newer and npm, then download this repository or clone it.

```sh
npm run install:ci
npm run db:local
npm run dev
```

Open the Local URL printed by the server, normally http://127.0.0.1:5173.
Use the loopback address to test sign-in. The local sign-in route uses a development-only identity. Hosted sign-in depends on Sites dispatch.

The local database is created from the versioned SQL under drizzle/. The application imports the 14 researched opportunities on first access. Records, sources and assets are bundled with this repository. Local user records are stored under .wrangler/state and are excluded from source control.

If working in the original recovered directory, its database was initialized manually before the migration helper was added. Use a fresh downloaded checkout for the instructions above.

## Checks and production build

```sh
npm run verify:snapshot
npm run verify:mundus
npm run typecheck
npm run build
npm start
```

The built Worker preview uses the same local D1 state. Its sign-in flow requires the hosting dispatch, so use npm run dev for local account testing.

## Structure

- app/atlas — the existing interface and its account, directory and editor screens
- app/api — authenticated profile, saved item and editor endpoints
- lib/catalogue.ts — validation, status and recommendation rules
- lib/server.ts — D1 access and one-time seed import
- db/ and drizzle/ — schema and versioned migration
- data/opportunities.json — official-source catalogue
- public/images — all used raster assets
- docs/ — founder’s brief, status and photographic attribution
- scripts/, vendor/ and worker/ — retained runtime/build integration

## Authentication and administration

Local development sign-in is supplied by the starter only on loopback hosts. Production identity comes from Sites. The API derives the current user on the server and scopes profile and saved-item operations to that identifier.

Editor access requires a row in the editors table for the site-specific user ID, or the server-only BEYONDCAMPUS_EDITOR_ID binding. The /admin screen shows the signed-in account's identifier when access has not been granted. Grant access through the hosting database/environment controls. No default public editor is provisioned.

## Features and limits

Reminders are saved dates displayed in the shortlist, with downloadable calendar files. A messaging service and scheduled delivery would be required for email reminders. Profile recommendations use explicitly selected interests and level. Eligibility is a checklist and published age/education comparison, with the provider deciding eligibility.

See docs/project-status.md for completed implementation and pending verification. A hosted public launch still requires operational and privacy details, production account testing and a verified deployment.

## Assets and sources

All consumed images are under public/images. Photography attribution and licences appear in the app’s Privacy & sources page and docs/photography.md. The travel collage was generated for this project using the built-in image tool. Its prompt requested an ivory travel-editorial collage with a mountain postcard, folded map, navy passport and orange compass sticker.

Opportunity details link to official provider guidance and record the last check date. The seed is a dated editorial snapshot.

## Hosting

The existing .openai/hosting.json retains the registered Sites project identifier and DB binding. Publishing uses Sites’ source and deployment workflow. Merely cloning, building or running this repository does not publish it. Supabase is not required.

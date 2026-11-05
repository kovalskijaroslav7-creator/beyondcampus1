# BeyondCampus

Ireland-first opportunity discovery, built with React 19, TypeScript, Vinext/Vite, Cloudflare Workers and D1 (SQLite). This is the existing MVP implementation.

## Run locally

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

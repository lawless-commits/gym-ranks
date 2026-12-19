# Iron Ladder

Our family's gym log: plans, workouts, strength ranks and food. A static website that installs on a phone. All wording and the app's name are in `content.mjs`.

1. `npm ci`
2. `npm run build`
3. Put the `dist` folder on any https static host.

`npm test` checks the calculations and the offline copy (after a build). `pages.test.mjs` clicks through the built pages; it needs jsdom. GitHub runs all of it on every push, and keeps `dist` and phone screenshots as a download.

Everyone's log stays in their own phone's browser. There is no server, account or syncing.

The Figtree font is under the SIL Open Font License (included in `dist/fonts`).

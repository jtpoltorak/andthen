# AndThen

**Small habits, linked to what you already do.**

[Use it at andthenhabits.com](https://andthenhabits.com) · [Chrome extension](https://chromewebstore.google.com/detail/andthen/hfdjjodlohfjlpnfmfefdmidinbgoold) · [Case study](docs/CASE_STUDY.md) · [What's new](CHANGELOG.md)

<p>
  <img src="apps/web/public/images/case-study/today-laptop-dark.png" alt="AndThen's Today screen on a laptop in dark mode: a morning routine chained after pouring coffee, with a 'don't miss twice' nudge on the next habit" width="68%">
  <img src="apps/web/public/images/case-study/today-phone.png" alt="The same Today screen on a phone in light mode" width="27%">
</p>

AndThen is a free, low-friction habit app built around **routine chains**. You pick something you already do every day (an anchor, like "after I pour my coffee") and chain a few tiny habits after it. Every habit has a 2-minute version, so a busy day still counts, and one missed day never resets anything. It nudges you not to miss twice instead.

It works offline, needs no account, and keeps your data on your device. Sync between devices is optional and free.

I'm Jonathan T. Poltorak, a full-stack developer (Angular, Node.js, TypeScript). I designed and built AndThen as a real product people can use, and as a showcase of how I like to build: small, tested, shipped often.

## Highlights

- **Offline-first PWA.** Installable, works with no network, and stores everything in IndexedDB. No sign-up wall.
- **Optional sync** with passwordless email sign-in. An outbox of local changes, batched pushes and pulls, and last-write-wins per record, so devices converge without the app ever blocking on the network.
- **One core, three clients.** The habit rules live in a framework-free TypeScript package shared by the web app, the sync API and a Manifest V3 browser extension for Chrome, Edge and Firefox.
- **Modern Angular.** Standalone components and signals throughout, with no NgModules.
- **Shipped like a product.** 70+ small PRs, each with CI, a version bump, release notes and an updated in-app help article. Privacy policy, terms and an About page with the running version.
- **Accessible by default.** Color-blind-safe status marks, keyboard support, reduced-motion support, light and dark themes, and an easy-reading font option.

<p>
  <img src="apps/web/public/images/case-study/progress-grid.png" alt="Progress grid: each habit as a row of days, with done, 2-minute, skipped and rest-day marks and the current chain length" width="62%">
  <img src="apps/web/public/images/case-study/extension-side-panel.png" alt="The AndThen browser extension open in the side panel next to a web page" width="34%">
</p>

## Tech stack

| Layer        | Tools                                                                             |
| ------------ | --------------------------------------------------------------------------------- |
| Web app      | Angular 22 (standalone, signals), Angular service worker, Dexie (IndexedDB)       |
| Shared logic | Plain TypeScript packages, unit-tested with Vitest                                |
| API          | Node.js 22, Fastify 5, PostgreSQL with Drizzle ORM, Resend for sign-in emails     |
| Extension    | Manifest V3, one Angular build per browser (popup and side panel)                 |
| Hosting      | Railway (Docker: Node build stage, then Caddy), Cloudflare DNS, GitHub Actions CI |

## Architecture

```mermaid
flowchart LR
  subgraph Device["On the device"]
    Web["Web app (Angular PWA)"]
    Ext["Browser extension (MV3)"]
    Data["packages/data<br/>Dexie repositories + SyncEngine"]
    Core["packages/core<br/>chains, schedules, streak rules"]
    IDB[("IndexedDB")]
    Web --> Data
    Ext --> Data
    Data --> Core
    Data --> IDB
  end
  Data <-. "optional sync (HTTPS)" .-> API["apps/api<br/>Fastify"]
  API --> PG[("PostgreSQL")]
  API --> Mail["Resend<br/>(sign-in codes)"]
```

| Path             | What it is                                                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core`  | Framework-free TypeScript: the data model, chain logic, and "never miss twice" rules. Shared by every future client (web, Android, browser extension).                                                |
| `packages/data`  | Framework-free storage and sync: the IndexedDB repositories (Dexie), the sync API client, and `SyncEngine`. Shared by the web app and the browser extension (whose background worker has no Angular). |
| `apps/extension` | The browser extension for Chrome, Edge and Firefox: Today in a toolbar popup. Angular, reusing the web app's store and components. See [its README](apps/extension/README.md).                        |
| `apps/api`       | The optional sync server: email-code sign-in, sync push/pull, account export and delete.                                                                                                              |

Screens talk to a `HabitRepository` interface. The one in use (`SyncingHabitRepository`) writes to IndexedDB first and, while sync is on, keeps an outbox of changes. `SyncEngine` (`packages/data/src/sync-engine.ts`) syncs in the background: on open, on return to the app, when back online, a few seconds after an edit, and every five minutes. When two devices edit the same thing, the later edit wins.

Some decisions worth calling out:

- **Rules in a framework-free core.** Schedules (every day, chosen days, or N times a week), rest days, the "don't miss twice" nudge, chains, the weekly reflection and backup validation are all plain functions in `packages/core`. That made them easy to test, and let the extension's background worker reuse them without Angular.
- **Sign-in without passwords.** A six-digit code is emailed. The server stores only hashes of codes and session tokens, compares them in constant time, and rate-limits attempts.
- **Your data is yours.** Settings can save everything to a JSON backup and restore it (every record is checked first). Signed-in users can export or delete their account from the app.
- **Calm by design.** No streak that resets to zero, no guilt. A miss gets a gentle "don't miss twice" and a one-tap "what got in the way?", and the weekly reflection offers to make a hard habit easier.

## Run it locally

Requires Node 22.22.3 or newer. The scripts work on Windows, macOS and Linux.

```bash
npm install
npm start          # web app at http://localhost:4200
npm test           # every package's unit tests
npm run build      # production build in apps/web/dist/web
```

The service worker only runs in production builds. To try offline and install behavior, serve `apps/web/dist/web/browser` with any static server. To run the sync server, see `apps/api/.env.example` and `npm run start:api`. To build the extension, see [its README](apps/extension/README.md).

## Deploying

Pushes to `main` deploy automatically to Railway, which builds the `Dockerfile` (Node build, then Caddy serving the static files). The API is a second Railway service with its own Dockerfile and a Postgres database. The domain and DNS are in Cloudflare. See [docs/DEPLOY.md](docs/DEPLOY.md) and [docs/RELEASING.md](docs/RELEASING.md).

## License

Copyright (c) 2026 Jonathan T. Poltorak. **All rights reserved.**

The source is public so you can read it. It is not open source: no license is granted to copy, modify or redistribute it. See [LICENSE](LICENSE) for details. Using the hosted app is covered by its [Terms of Use](https://andthenhabits.com/terms).

Questions or feedback: hello@andthenhabits.com

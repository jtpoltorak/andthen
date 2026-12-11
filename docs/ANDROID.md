# The Android app (Google Play)

AndThen's Android app is a **Trusted Web Activity (TWA)**: a small Android shell that opens
https://andthenhabits.com full screen, with no browser bar. It runs the same live website, so
every merge to `main` reaches Android users too, with no new app upload. A new upload is only
needed to change the shell itself (name, icon, colors, package settings).

Think of it as a picture frame: Play ships the frame, and the website is the picture inside it.

## Settings to use (PWABuilder → Package for stores → Android)

Build the package at https://www.pwabuilder.com with `https://andthenhabits.com`. If
"Generate Package" fails with "Failed to fetch", try a private (InPrivate/incognito) window with
no extensions; an extension blocked it the first time. If PWABuilder's service itself is down,
Bubblewrap (`npx @bubblewrap/cli init --manifest=https://andthenhabits.com/manifest.webmanifest`)
builds the same thing locally with the same values. Keep these
values the same on every rebuild. The package ID can never change once the app is on Play.

| Field                   | Value                                                                         |
| ----------------------- | ----------------------------------------------------------------------------- |
| Package ID              | `com.andthenhabits.app`                                                       |
| App name                | `AndThen`                                                                     |
| Launcher name           | `AndThen`                                                                     |
| App version             | Shell version, e.g. `1.0.0` (separate from the website's version)             |
| App version code        | `1`, then +1 on every upload to Play                                          |
| Host                    | `andthenhabits.com`                                                           |
| Start URL               | `/?source=play` (the site hides the tip link when it sees this)               |
| Theme color             | `#1E6B5C`                                                                     |
| Background color        | `#F5F5EF`                                                                     |
| Nav bar color           | `#F5F5EF`                                                                     |
| Display mode            | Standalone                                                                    |
| Notification delegation | On (reminders appear as Android notifications)                                |
| Location delegation     | Off                                                                           |
| Google Play billing     | Off                                                                           |
| Fallback behavior       | Custom Tabs                                                                   |
| Signing key             | New (first time); afterwards "Use mine" with the saved keystore               |
| Key alias, passwords    | In `signing-key-info.txt` from the first build (kept in the password manager) |

PWABuilder's zip holds the `.aab` to upload to Play, an `.apk` for testing on a phone, the
signing keystore with its passwords, and a sample `assetlinks.json`.

**Keep the keystore and its passwords safe** (a password manager plus an offline backup).
Never commit them. With Play App Signing, Google holds the real signing key, and a lost
upload key can be reset through Play Console support, but it's slow.

## Digital Asset Links (no browser bar)

The app only hides the browser bar when the site vouches for it at
`https://andthenhabits.com/.well-known/assetlinks.json`. That file lists the SHA-256
fingerprints of:

1. the **upload key** (from PWABuilder's zip), and
2. the **app signing key** (Play Console → the app → Test and release → App integrity →
   App signing). Play re-signs the app with this key, so without it the store version shows a
   browser bar.

The file lives at `apps/web/public/.well-known/assetlinks.json` and Caddy serves it as is.
It holds the upload key's fingerprint (`A0:3C:…:B3:AD`, from the first build, 2026-12-09); add
the app signing key's fingerprint next to it after the first upload to Play.
Check it with Google's tester:
`https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://andthenhabits.com&relation=delegate_permission/common.handle_all_urls`

## Google Play payment rules

Play doesn't allow links to outside payments, so the Ko-fi tip link must not show in the app.
`apps/web/src/app/about/play-app.ts` spots the Play app (`?source=play`, or an
`android-app://com.andthenhabits.app` referrer) and remembers it in sessionStorage for that
session only. sessionStorage, not localStorage, because a TWA shares Chrome's storage for the
site, and the website in Chrome should keep showing the tip link.

## Releasing to Play

New personal developer accounts must run a **closed test with at least 12 testers, opted in for
14 days in a row**, before they can apply for production. Upload the `.aab` to the closed test
track, add testers by email (or a Google Group), and share the opt-in link.

For later uploads: bump the app version code, rebuild in PWABuilder with the same settings and
"Use mine" for the signing key, and upload the new `.aab`.

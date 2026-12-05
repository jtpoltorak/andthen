/**
 * The AndThen case study: how and why it was built. This is the one place it's written:
 * the `/case-study` page shows it, and `npm run case-study` copies it into docs/CASE_STUDY.md.
 *
 * Text can use three bits of inline markup, which both copies understand:
 * `**bold**`, `` `code` `` and `[link text](https://…)`.
 *
 * Kept free of Angular imports and TypeScript-only syntax beyond types, so Node can
 * load it directly when writing the Markdown copy.
 */

export type CaseStudyBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'facts'; items: { label: string; value: string }[] }
  | { kind: 'image'; file: string; alt: string; caption: string };

export interface CaseStudySection {
  heading: string;
  blocks: CaseStudyBlock[];
}

export interface CaseStudy {
  title: string;
  lede: string;
  sections: CaseStudySection[];
}

/** Where the screenshots are served from on the site; the files live in apps/web/public. */
export const CASE_STUDY_IMAGE_PATH = '/images/case-study/';

export const CASE_STUDY: CaseStudy = {
  title: 'How AndThen was built',
  lede: 'A case study: a calm, offline-first habit app, designed and shipped in about five weeks by one developer.',
  sections: [
    {
      heading: 'At a glance',
      blocks: [
        {
          kind: 'facts',
          items: [
            { label: 'Role', value: 'Product design, front end, back end, hosting and support' },
            { label: 'Timeline', value: 'November 2 to December 5, 2026, and still going' },
            {
              label: 'Stack',
              value: 'Angular, TypeScript, Node.js, Fastify, PostgreSQL, IndexedDB',
            },
            {
              label: 'Shipped',
              value: 'Web app (installable PWA), sync service, Chrome extension',
            },
            {
              label: 'By the numbers',
              value: '70+ pull requests, 40+ releases, about 480 automated tests',
            },
          ],
        },
        {
          kind: 'p',
          text: 'Try it at [andthenhabits.com](https://andthenhabits.com), or read the [source on GitHub](https://github.com/jtpoltorak/andthen).',
        },
      ],
    },
    {
      heading: 'The problem',
      blocks: [
        {
          kind: 'p',
          text: 'Most habit trackers are built like scoreboards. You sign up, add a long list of goals, and watch a streak counter. Miss one day and the counter drops to zero, which is exactly when people quit. Many also want an account, a subscription, or your data on their servers before you can check off a single habit.',
        },
        {
          kind: 'p',
          text: 'I wanted the opposite: something small and kind that fits around the day you already have. Open it, tap one thing, close it. No sign-up, no guilt, and nothing that punishes a bad week.',
        },
      ],
    },
    {
      heading: 'The idea: routine chains',
      blocks: [
        {
          kind: 'p',
          text: 'A new habit sticks best when it hangs off something you already do. So in AndThen, you never create a habit on its own. You pick an **anchor**, like "after I pour my morning coffee", and chain a few small habits after it: "and then drink a glass of water, and then stretch". That is where the name comes from.',
        },
        {
          kind: 'image',
          file: 'today-laptop-dark.png',
          alt: "AndThen's Today screen on a laptop in dark mode: a morning routine chained after pouring coffee, with one habit done and a nudge on the next one",
          caption:
            'Today on a laptop, in dark mode. The chain shows what is next, and a miss gets a gentle nudge rather than a reset.',
        },
        {
          kind: 'p',
          text: 'A few product decisions follow from that:',
        },
        {
          kind: 'list',
          items: [
            '**Every habit has a 2-minute version.** "Did 2 min" counts, so a busy day still keeps the chain going.',
            '**No streak to lose.** A miss is shown plainly, with a nudge not to miss twice in a row. One bad day never wipes out a good month.',
            '**Rest days are real.** Habits can run every day, on chosen days, or a number of times a week. Days off never count as misses.',
            '**A two-minute weekly reflection** asks how each habit went and offers one tap to make a hard habit easier: shrink it, move it to another anchor, or do it first.',
            '**Nothing pops up uninvited.** Notes like "what got in the way?" are there when you want them, never forced.',
          ],
        },
      ],
    },
    {
      heading: 'Design',
      blocks: [
        {
          kind: 'p',
          text: 'The visual design is quiet on purpose: soft greens, one warm accent for the 2-minute version, and plenty of space. It is built phone-first, then given a proper laptop layout with a side rail and a shared page frame, so it never looks like a stretched phone app.',
        },
        {
          kind: 'image',
          file: 'today-phone.png',
          alt: 'The Today screen on a phone in light mode, with large Done, Did 2 min and Skip buttons',
          caption: 'The same screen on a phone. The buttons are big enough to tap half awake.',
        },
        {
          kind: 'list',
          items: [
            'Light and dark themes, an easy-reading font option, and respect for reduced-motion settings.',
            'Status never relies on color alone: done, 2-minute, skipped and rest days each have their own shape.',
            'Small moments of delight, like a plant for each routine that grows as you show up, kept out of the way of the main task.',
          ],
        },
        {
          kind: 'image',
          file: 'progress-grid.png',
          alt: 'The Progress grid: one row per habit and one column per day, with marks for done, 2 minutes, skipped and rest days',
          caption:
            'Progress as a grid. Each mark has its own shape, and the last seven days can be edited in place.',
        },
      ],
    },
    {
      heading: 'Architecture',
      blocks: [
        {
          kind: 'p',
          text: 'AndThen is an npm workspaces monorepo with two shared packages and three apps:',
        },
        {
          kind: 'list',
          items: [
            '`packages/core`: framework-free TypeScript for the data model and every rule (chains, schedules, rest days, the nudge, reflection, backups). Plain functions, easy to test, usable anywhere.',
            '`packages/data`: IndexedDB storage through Dexie, plus the sync client and `SyncEngine`.',
            '`apps/web`: the Angular app, built with standalone components and signals, installable as a PWA and fully usable offline.',
            '`apps/api`: an optional sync server on Fastify and PostgreSQL (with Drizzle ORM).',
            "`apps/extension`: a Manifest V3 browser extension that reuses the web app's components for a toolbar popup and a side panel.",
          ],
        },
        {
          kind: 'p',
          text: 'Keeping the rules out of Angular paid off quickly. When the browser extension needed a background worker to show a "habits left" badge, it could reuse the exact same logic without loading a framework.',
        },
      ],
    },
    {
      heading: 'Hard parts',
      blocks: [
        {
          kind: 'p',
          text: '**Offline-first sync.** The app had to stay instant and work with no network, yet optionally share data across devices. Every local change is written to IndexedDB and to an outbox in the same transaction, so nothing can be saved without also being queued. A background `SyncEngine` pushes and pulls in batches when the app opens, comes back online, or a few seconds after an edit, and the later edit wins when two devices disagree. The app never waits on the network to respond to a tap.',
        },
        {
          kind: 'p',
          text: '**Sign-in without passwords.** Sync uses a six-digit code sent by email. The server stores only hashes of codes and session tokens, compares them in constant time, rate-limits attempts, and lets people export or delete their account from the app.',
        },
        {
          kind: 'p',
          text: '**One extension, three browsers.** Chrome, Edge and Firefox each want slightly different manifests and packaging. One build script produces all three from the same Angular code, and the extension keeps its own copy of the data that stays in step through sync.',
        },
        {
          kind: 'image',
          file: 'extension-side-panel.png',
          alt: 'The AndThen browser extension open in the side panel next to a web page, showing today and this week',
          caption: 'The browser extension in the side panel: today stays open while you browse.',
        },
        {
          kind: 'p',
          text: '**Dates are harder than they look.** A habit app lives on calendar days, not timestamps. All day math uses local day keys that stay correct across daylight-saving changes, and the "don\'t miss twice" and weekly rules are tested around those edges.',
        },
        {
          kind: 'p',
          text: '**Updates that actually arrive.** A cached PWA can get stuck on an old version. The server caches hashed bundles for a year but never caches the app shell or service worker files, and the app shows a small "updated" banner that links to the release notes.',
        },
      ],
    },
    {
      heading: 'How it was shipped',
      blocks: [
        {
          kind: 'list',
          items: [
            '**One small pull request per feature**, each with a version bump, a plain-language release note, and an updated help article.',
            "**The docs can't drift.** Release notes are written once in the app; a script generates `CHANGELOG.md`, and CI fails if it is out of date. This case study works the same way.",
            '**CI on every pull request:** type checks, unit tests for every package, and production builds of the web app, the API and the extension.',
            '**Deploys on merge.** Railway builds a Docker image (a Node build stage, then Caddy serving static files) for the web app, and a separate service runs the API with migrations before each deploy. Cloudflare handles the domain.',
            '**AI-assisted.** I used Claude Code as a pair programmer throughout, while making the product, design and architecture calls and reviewing every change myself.',
          ],
        },
      ],
    },
    {
      heading: 'Results',
      blocks: [
        {
          kind: 'list',
          items: [
            'Live at [andthenhabits.com](https://andthenhabits.com), free, with no ads and no tracking.',
            'The browser extension is published on the [Chrome Web Store](https://chromewebstore.google.com/detail/andthen/hfdjjodlohfjlpnfmfefdmidinbgoold), with Firefox on the way.',
            'Sync, backups, reminders, sharing a routine by link, a year view and a full in-app help guide, all without requiring an account.',
          ],
        },
      ],
    },
    {
      heading: 'What I learned',
      blocks: [
        {
          kind: 'list',
          items: [
            'Putting the rules in a framework-free core is the best decision in the codebase. It made features cheap to test and let a second client arrive almost for free.',
            'Offline-first is mostly about deciding what happens when things disagree, and writing that down as tests.',
            'Small, frequent releases with real release notes kept the project moving and made every change easy to review.',
            'Hosting platforms have sharp edges. A single config file at the repo root quietly overrode two services, and the fix was to keep all settings in one place.',
          ],
        },
      ],
    },
    {
      heading: "What's next",
      blocks: [
        {
          kind: 'list',
          items: [
            'An Android app, starting as a Trusted Web Activity around the PWA.',
            'Reminders that arrive even when the app is closed, through web push.',
            'Automated accessibility checks in CI, and a smaller first download.',
          ],
        },
      ],
    },
  ],
};

/** A run of inline text, after `**bold**`, `` `code` `` and `[links](…)` are picked out. */
export type InlineSegment =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'link'; text: string; href: string };

const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

/** Splits text into plain, bold, code and link segments. */
export function inlineSegments(text: string): InlineSegment[] {
  const out: InlineSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: 'text', text: text.slice(last, at) });
    if (m[1] !== undefined) out.push({ kind: 'bold', text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: 'code', text: m[2] });
    else out.push({ kind: 'link', text: m[3], href: m[4] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

import { inPlayApp } from './play-app';
import { STORE_BUILD } from './version.generated';

/**
 * The optional tip jar. AndThen is free, and tipping never unlocks anything.
 *
 * Leave TIP_JAR_URL empty to hide every tip link. App stores (Google Play, Apple) forbid
 * linking to outside payments, so it's hidden there too:
 * - The Google Play app loads the live website, so the site notices it's inside the Play app
 *   (see play-app.ts) and hides the link on the spot.
 * - A fully bundled store build can set ANDTHEN_STORE_BUILD=1 (see scripts/stamp-version.mjs).
 */
export const TIP_JAR_URL = 'https://ko-fi.com/andthenhabits';

/** Whether to show the tip link here. */
export function showTipJar(
  url: string = TIP_JAR_URL,
  storeBuild: boolean = STORE_BUILD || inPlayApp(),
): boolean {
  return url !== '' && !storeBuild;
}

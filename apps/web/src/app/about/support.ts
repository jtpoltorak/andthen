import { STORE_BUILD } from './version.generated';

/**
 * The optional tip jar. AndThen is free, and tipping never unlocks anything.
 *
 * Leave TIP_JAR_URL empty to hide every tip link. App store builds (Google Play, Apple)
 * hide it too, because their rules forbid linking to outside payments: build those with
 * ANDTHEN_STORE_BUILD=1 (see scripts/stamp-version.mjs).
 */
export const TIP_JAR_URL = 'https://ko-fi.com/andthenhabits';

/** Whether this build shows the tip link. */
export function showTipJar(url: string = TIP_JAR_URL, storeBuild: boolean = STORE_BUILD): boolean {
  return url !== '' && !storeBuild;
}

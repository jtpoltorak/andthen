/**
 * Knowing when AndThen runs inside the Google Play app.
 *
 * The Play app is a Trusted Web Activity: a thin Android shell that opens the live website
 * full screen. Because it loads the same site, a build flag can't tell the two apart, so the
 * site looks at how it was opened instead:
 *
 * - The Play app always starts at `/?source=play` (its start URL, see docs/ANDROID.md).
 * - Android also sets the page's referrer to `android-app://<package name>`.
 *
 * Either sign is remembered in sessionStorage, which lasts as long as the app is open but is
 * not shared with ordinary Chrome tabs later (localStorage would be, since a Trusted Web Activity
 * shares Chrome's storage for the site). That way the website in Chrome still shows everything.
 */

/** The Play app's package name. Permanent once published, so never change it. */
export const PLAY_PACKAGE = 'com.andthenhabits.app';

/** The query the Play app's start URL carries: `/?source=play`. */
export const PLAY_SOURCE_PARAM = 'source';
export const PLAY_SOURCE_VALUE = 'play';

const SESSION_KEY = 'andthen.playApp';

/** True when this page load came from the Play app. Pure, so it's easy to test. */
export function launchedFromPlay(search: string, referrer: string): boolean {
  if (new URLSearchParams(search).get(PLAY_SOURCE_PARAM) === PLAY_SOURCE_VALUE) return true;
  return (
    referrer === `android-app://${PLAY_PACKAGE}` ||
    referrer.startsWith(`android-app://${PLAY_PACKAGE}/`)
  );
}

let inPlay = false;

/**
 * Call once at startup, before the router runs (its redirects drop the query string).
 * Returns whether AndThen is running inside the Play app.
 */
export function rememberPlayLaunch(
  search: string = globalThis.location?.search ?? '',
  referrer: string = globalThis.document?.referrer ?? '',
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = safeSessionStorage(),
): boolean {
  inPlay = launchedFromPlay(search, referrer) || storage?.getItem(SESSION_KEY) === '1';
  if (inPlay) {
    try {
      storage?.setItem(SESSION_KEY, '1');
    } catch {
      // Storage can be full or blocked; the flag still holds for this page load.
    }
  }
  return inPlay;
}

/** Whether AndThen is running inside the Play app (after rememberPlayLaunch ran). */
export function inPlayApp(): boolean {
  return inPlay;
}

function safeSessionStorage(): Storage | undefined {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
}

import { inPlayApp, launchedFromPlay, PLAY_PACKAGE, rememberPlayLaunch } from './play-app';
import { showTipJar } from './support';

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe('Google Play app detection', () => {
  afterEach(() => rememberPlayLaunch('', '', memoryStorage()));

  it('spots the Play app start URL', () => {
    expect(launchedFromPlay('?source=play', '')).toBe(true);
    expect(launchedFromPlay('?foo=1&source=play', '')).toBe(true);
  });

  it('spots the Android app referrer', () => {
    expect(launchedFromPlay('', `android-app://${PLAY_PACKAGE}`)).toBe(true);
    expect(launchedFromPlay('', `android-app://${PLAY_PACKAGE}/`)).toBe(true);
  });

  it('ignores ordinary visits and other apps', () => {
    expect(launchedFromPlay('', '')).toBe(false);
    expect(launchedFromPlay('?source=web', 'https://www.google.com/')).toBe(false);
    expect(launchedFromPlay('', 'android-app://com.android.chrome/')).toBe(false);
    expect(launchedFromPlay('', `android-app://${PLAY_PACKAGE}.other`)).toBe(false);
  });

  it('remembers the Play app for the rest of the session', () => {
    const storage = memoryStorage();
    expect(rememberPlayLaunch('?source=play', '', storage)).toBe(true);
    // A later reload inside the app, after the router dropped the query string.
    expect(rememberPlayLaunch('', '', storage)).toBe(true);
    expect(inPlayApp()).toBe(true);
  });

  it('leaves the website alone', () => {
    expect(rememberPlayLaunch('', '', memoryStorage())).toBe(false);
    expect(inPlayApp()).toBe(false);
  });

  it('hides the tip jar inside the Play app only', () => {
    expect(showTipJar('https://ko-fi.com/example')).toBe(true);
    rememberPlayLaunch('?source=play', '', memoryStorage());
    expect(showTipJar('https://ko-fi.com/example')).toBe(false);
  });
});

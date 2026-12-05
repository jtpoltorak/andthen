import { showTipJar } from './support';

describe('tip jar', () => {
  it('stays hidden until there is a link', () => {
    expect(showTipJar('', false)).toBe(false);
  });

  it('shows on the website once there is a link', () => {
    expect(showTipJar('https://ko-fi.com/example', false)).toBe(true);
  });

  it('never shows in app store builds', () => {
    expect(showTipJar('https://ko-fi.com/example', true)).toBe(false);
  });
});

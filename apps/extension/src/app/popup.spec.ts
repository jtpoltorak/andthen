import { addDays } from '@andthen/core';
import { TestBed } from '@angular/core/testing';
import { HABIT_REPOSITORY, InMemoryHabitRepository } from '@web/data/habit-repository';
import { HabitStore } from '@web/data/habit-store';
import { Popup, WEB_APP_URL } from './popup';

const buttonsByText = (root: HTMLElement, text: string) =>
  [...root.querySelectorAll('button')].filter((b) => b.textContent?.trim().startsWith(text));

describe('Popup', () => {
  async function setup(opts: { empty?: boolean; startedYesterday?: boolean } = {}) {
    TestBed.configureTestingModule({
      imports: [Popup],
      providers: [{ provide: HABIT_REPOSITORY, useValue: new InMemoryHabitRepository() }],
    });
    const store = TestBed.inject(HabitStore);
    await store.load();
    if (!opts.empty) {
      const now = new Date();
      if (opts.startedYesterday) store.refreshDay(new Date(now.getTime() - 24 * 60 * 60 * 1000));
      const routine = await store.createChain({
        anchor: 'After I pour my coffee',
        habitName: 'Drink water',
        twoMinuteVersion: 'Take one sip of water',
      });
      await store.addLink(routine.id, 'Stretch', 'Touch my toes once');
      store.refreshDay(now);
    }
    const fixture = TestBed.createComponent(Popup);
    await fixture.whenStable();
    return { fixture, store, root: fixture.nativeElement as HTMLElement };
  }

  it('asks about the next habit, with the same three answers as the app', async () => {
    const { root } = await setup();
    expect(root.textContent).toContain('After I pour my coffee');
    expect(root.textContent).toContain('Drink water');
    expect(root.textContent).toContain('Tiny version: take one sip of water');
    expect(buttonsByText(root, 'Done')).toHaveLength(1);
    expect(buttonsByText(root, 'Did 2 min')).toHaveLength(1);
    expect(buttonsByText(root, 'Skip')).toHaveLength(1);
  });

  it('moves along the chain on Done, and Undo takes it back', async () => {
    const { fixture, store, root } = await setup();
    buttonsByText(root, 'Done')[0].click();
    await fixture.whenStable();
    expect(root.textContent).toContain('Stretch');
    expect(root.textContent).toContain('Saved Drink water');
    expect(store.checkIns()).toHaveLength(1);

    buttonsByText(root, 'Undo')[0].click();
    await fixture.whenStable();
    expect(store.checkIns()).toHaveLength(0);
    expect(root.textContent).toContain('Tiny version: take one sip of water');
  });

  it('records a 2-minute answer', async () => {
    const { fixture, store, root } = await setup();
    buttonsByText(root, 'Did 2 min')[0].click();
    await fixture.whenStable();
    expect(store.checkIns()[0].kind).toBe('mini');
  });

  it('says so once everything is answered', async () => {
    const { fixture, root } = await setup();
    buttonsByText(root, 'Done')[0].click();
    await fixture.whenStable();
    buttonsByText(root, 'Skip')[0].click();
    await fixture.whenStable();
    expect(root.textContent).toContain("That's everything for today.");
    expect(root.querySelector('app-day-ring [role="img"]')?.getAttribute('aria-label')).toBe(
      '1 of 2 habits done today, 1 skipped',
    );
  });

  it('welcomes a new person with two ways in, and starts a routine in two taps', async () => {
    const { fixture, store, root } = await setup({ empty: true });
    expect(root.textContent).toContain('Welcome to AndThen');
    expect(buttonsByText(root, 'Sign in')).toHaveLength(1);

    buttonsByText(root, 'Pick a starter routine')[0].click();
    await fixture.whenStable();
    expect(root.textContent).toContain('Start with a routine');
    buttonsByText(root, 'Morning reset')[0].click();
    await fixture.whenStable();
    expect(store.hasRoutines()).toBe(true);
    expect(root.textContent).toContain('After I wake up');
    expect(buttonsByText(root, 'Done')).toHaveLength(1);
  });

  it('opens sign-in from the welcome screen, and offers sync once there are routines', async () => {
    const empty = await setup({ empty: true });
    buttonsByText(empty.root, 'Sign in')[0].click();
    await empty.fixture.whenStable();
    expect(empty.root.textContent).toContain('Sign in to sync');
    expect(empty.root.querySelector('#ext-email')).not.toBeNull();
    TestBed.resetTestingModule();

    const { root } = await setup();
    expect(buttonsByText(root, 'Turn on sync')).toHaveLength(1);
  });

  it("shows the routine's icon and why, and the next habit's why, as on Today", async () => {
    const { fixture, store, root } = await setup();
    const routine = store.activeRoutines()[0];
    const [water] = store.habitsOf(routine.id);
    await store.updateRoutine(routine.id, { icon: 'swim', why: 'A calm start' });
    await store.updateHabit(water.id, { why: 'More energy' });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(root.querySelector('.anchor app-routine-icon')).not.toBeNull();
    expect(root.querySelector('.routine-why')?.textContent).toContain('“A calm start”');
    expect(root.querySelector('.why-note')?.textContent).toContain('More energy');
  });

  it("notes what got in the way of yesterday's miss, only when asked", async () => {
    const { fixture, store, root } = await setup({ startedYesterday: true });
    const yesterday = addDays(store.today(), -1);
    expect(root.textContent).toContain("Don't miss twice.");
    expect(root.querySelector('app-miss-note form')).toBeNull();

    buttonsByText(root, '+ What got in the way?')[0].click();
    await fixture.whenStable();
    expect(root.textContent).toContain('What got in the way yesterday?');
    buttonsByText(root, 'Too busy')[0].click();
    buttonsByText(root, 'Save')[0].click();
    await fixture.whenStable();
    expect(store.habitsOf(store.activeRoutines()[0].id)[0].misses).toEqual([
      { date: yesterday, reason: 'busy' },
    ]);
    expect(root.textContent).toContain('Noted: Too busy');
  });

  it('links to the full app', async () => {
    const { root } = await setup();
    const link = root.querySelector<HTMLAnchorElement>('.foot a');
    expect(link?.href).toBe(WEB_APP_URL + '/');
    expect(link?.target).toBe('_blank');
  });

  it('has no side panel button where the browser has none', async () => {
    const { root } = await setup();
    expect(root.querySelector('[aria-label="Open in the side panel"]')).toBeNull();
    expect(root.textContent).not.toContain('This week');
  });

  describe('in the side panel', () => {
    beforeEach(() => (document.documentElement.dataset['mode'] = 'panel'));
    afterEach(() => delete document.documentElement.dataset['mode']);

    it('adds this week and a note for each habit answered today', async () => {
      const { fixture, root } = await setup();
      expect(fixture.nativeElement.classList).toContain('in-panel');
      expect(root.textContent).toContain('This week');
      expect(root.textContent).not.toContain("Today's notes");

      buttonsByText(root, 'Done')[0].click();
      await fixture.whenStable();
      expect(root.textContent).toContain("Today's notes");
      expect(root.querySelector('.journal-habit')?.textContent).toContain('Drink water');
      const progress = [...root.querySelectorAll<HTMLAnchorElement>('.week a')].map((a) => a.href);
      expect(progress).toContain(WEB_APP_URL + '/progress');
    });

    it('adds up what got in the way this week, with a "make it easy" link to the app', async () => {
      const { fixture, store, root } = await setup();
      const routine = store.activeRoutines()[0];
      const [water, stretch] = store.habitsOf(routine.id);
      await store.noteMiss(water.id, store.today(), { reason: 'busy' });
      await store.noteMiss(stretch.id, store.today(), { reason: 'busy' });
      fixture.detectChanges();
      await fixture.whenStable();
      const tally = root.querySelector('ext-miss-tally');
      expect(tally?.textContent).toContain('Too busy · 2');
      const plan = tally?.querySelector<HTMLAnchorElement>('a.plan');
      expect(plan?.href).toBe(`${WEB_APP_URL}/routines/${routine.id}`);
      expect(plan?.target).toBe('_blank');
    });
  });
});

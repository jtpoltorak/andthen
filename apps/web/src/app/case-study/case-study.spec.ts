import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CaseStudyPage } from './case-study';
import { CASE_STUDY, inlineSegments } from './case-study-content';

describe('inlineSegments', () => {
  it('picks out bold, code and links, and keeps the text around them', () => {
    expect(
      inlineSegments('Try **this** in `core`, or [the site](https://andthenhabits.com).'),
    ).toEqual([
      { kind: 'text', text: 'Try ' },
      { kind: 'bold', text: 'this' },
      { kind: 'text', text: ' in ' },
      { kind: 'code', text: 'core' },
      { kind: 'text', text: ', or ' },
      { kind: 'link', text: 'the site', href: 'https://andthenhabits.com' },
      { kind: 'text', text: '.' },
    ]);
  });

  it('leaves plain text alone', () => {
    expect(inlineSegments('Just words.')).toEqual([{ kind: 'text', text: 'Just words.' }]);
  });
});

describe('Case study page', () => {
  async function render() {
    TestBed.configureTestingModule({ imports: [CaseStudyPage], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CaseStudyPage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows every section, with formatted text and links', async () => {
    const root = await render();
    expect(root.querySelector('h1')?.textContent).toContain('How AndThen was built');
    const headings = [...root.querySelectorAll('h2')].map((h) => h.textContent?.trim());
    expect(headings).toEqual(CASE_STUDY.sections.map((s) => s.heading));
    expect(root.querySelector('strong')).toBeTruthy();
    expect(root.querySelector('code')?.textContent).toBe('packages/core');
    const github = root.querySelector('a[href="https://github.com/jtpoltorak/andthen"]');
    expect(github?.getAttribute('rel')).toBe('noopener');
    expect(root.textContent).toContain('All rights reserved');
  });

  it('gives every screenshot alt text and a caption', async () => {
    const root = await render();
    const figures = [...root.querySelectorAll('figure')];
    expect(figures.length).toBe(4);
    for (const figure of figures) {
      const img = figure.querySelector('img')!;
      expect(img.getAttribute('src')).toMatch(/^\/images\/case-study\/.+\.png$/);
      expect(img.getAttribute('alt')?.length).toBeGreaterThan(20);
      expect(figure.querySelector('figcaption')?.textContent?.trim()).toBeTruthy();
    }
  });
});

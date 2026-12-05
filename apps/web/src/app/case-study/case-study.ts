import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Copyright } from '../legal/copyright';
import { showTipJar, TIP_JAR_URL } from '../about/support';
import { BackButton } from '../shared/back-button';
import { CASE_STUDY, CASE_STUDY_IMAGE_PATH, inlineSegments } from './case-study-content';

/** Inline text with `**bold**`, `` `code` `` and links, from the case study content. */
@Component({
  selector: 'app-rich-text',
  // One line on purpose: any whitespace here would show up as a space before punctuation.
  // prettier-ignore
  template: `@for (seg of segments(); track $index) {@switch (seg.kind) {@case ('bold') {<strong>{{ seg.text }}</strong>}@case ('code') {<code>{{ seg.text }}</code>}@case ('link') {<a [href]="seg.href" target="_blank" rel="noopener">{{ seg.text }}</a>}@default {<ng-container>{{ seg.text }}</ng-container>}}}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichText {
  readonly text = input.required<string>();
  protected readonly segments = computed(() => inlineSegments(this.text()));
}

/**
 * `/case-study`: how AndThen was built, for people who want the story behind the app.
 * The words live in case-study-content.ts, which also writes docs/CASE_STUDY.md.
 */
@Component({
  selector: 'app-case-study',
  imports: [BackButton, Copyright, RichText],
  template: `
    <main class="reading case-study">
      <app-back-button />
      <h1 tabindex="-1">{{ study.title }}</h1>
      <p class="lede">{{ study.lede }}</p>

      @for (section of study.sections; track section.heading) {
        <section>
          <h2>{{ section.heading }}</h2>
          @for (block of section.blocks; track $index) {
            @switch (block.kind) {
              @case ('p') {
                <p><app-rich-text [text]="block.text" /></p>
              }
              @case ('list') {
                <ul>
                  @for (item of block.items; track $index) {
                    <li><app-rich-text [text]="item" /></li>
                  }
                </ul>
              }
              @case ('facts') {
                <dl class="facts">
                  @for (fact of block.items; track fact.label) {
                    <div>
                      <dt>{{ fact.label }}</dt>
                      <dd>{{ fact.value }}</dd>
                    </div>
                  }
                </dl>
              }
              @case ('image') {
                <figure>
                  <img [src]="imagePath + block.file" [alt]="block.alt" loading="lazy" />
                  <figcaption>{{ block.caption }}</figcaption>
                </figure>
              }
            }
          }
        </section>
      }
      @if (tipJarUrl) {
        <p class="tip">
          AndThen is free, with no ads. If you'd like to support it,
          <a [href]="tipJarUrl" target="_blank" rel="noopener">leave a tip on Ko-fi</a>.
        </p>
      }
      <app-copyright />
    </main>
  `,
  styles: `
    .case-study {
      max-width: 860px;
      margin: 0 auto;
    }
    .tip {
      margin-top: 24px;
      color: var(--muted);
    }
    .tip a {
      color: var(--accent-ink);
      font-weight: 700;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    code {
      padding: 1px 5px;
      border-radius: 6px;
      background: var(--accent-soft);
      font-size: 0.9em;
    }
    .facts {
      display: grid;
      gap: 10px;
      margin: 0;
      padding: 16px 18px;
      border-radius: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
    }
    .facts div {
      display: grid;
      grid-template-columns: minmax(110px, 30%) 1fr;
      gap: 12px;
    }
    .facts dt {
      color: var(--muted);
      font-weight: 700;
    }
    .facts dd {
      margin: 0;
    }
    figure {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 8px 0;
    }
    figure img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 14px;
      border: 1px solid var(--border);
    }
    figure:has(img[src$='phone.png']) img {
      max-width: 340px;
      align-self: center;
    }
    figcaption {
      color: var(--muted);
      font-size: 14px;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyPage {
  protected readonly study = CASE_STUDY;
  protected readonly imagePath = CASE_STUDY_IMAGE_PATH;
  protected readonly tipJarUrl = showTipJar() ? TIP_JAR_URL : '';
}

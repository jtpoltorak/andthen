import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  MISS_REASON_LABELS,
  addDays,
  mostMissedHabit,
  tallyMissReasons,
  weekStart,
} from '@andthen/core';
import { HabitStore } from '@web/data/habit-store';
import { PreferencesStore } from '@web/data/preferences';
import { WEB_APP_URL } from './links';

/**
 * "What got in the way" this week, under This week in the side panel. The same as the
 * app's (apps/web today/miss-tally.ts), except its "make it easy" link opens the app in
 * a tab, so the router stays out of the extension.
 */
@Component({
  selector: 'ext-miss-tally',
  template: `
    @if (tally().length) {
      <section class="tally" aria-labelledby="ext-miss-tally-title">
        <h3 id="ext-miss-tally-title" class="eyebrow">What got in the way</h3>
        <ul class="reasons">
          @for (t of tally(); track t.reason) {
            <li class="reason">{{ labels[t.reason] }} · {{ t.count }}</li>
          }
        </ul>
        @if (pattern(); as top) {
          <p class="hint">{{ top }} comes up most. Want to plan around it?</p>
          @if (habitToPlan(); as habit) {
            <a
              class="plan"
              [href]="webAppUrl + '/routines/' + habit.routineId"
              target="_blank"
              rel="noopener"
              >Add a "make it easy" note<span class="visually-hidden"> to {{ habit.name }}</span>
              ↗</a
            >
          }
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: block;
      align-self: stretch;
    }
    .tally {
      margin-top: 6px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .eyebrow {
      margin: 0 0 8px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .reasons {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .reason {
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--amber-soft);
      color: var(--amber-soft-ink);
      font-size: 12px;
      font-weight: 700;
    }
    .hint {
      margin: 8px 0 0;
      font-size: 12px;
      line-height: 1.4;
      color: var(--muted);
    }
    .plan {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      color: var(--accent-ink);
      font-size: 13px;
      font-weight: 700;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MissTally {
  private readonly store = inject(HabitStore);
  private readonly preferences = inject(PreferencesStore);
  protected readonly labels = MISS_REASON_LABELS;
  protected readonly webAppUrl = WEB_APP_URL;

  private readonly span = computed(() => {
    const from = weekStart(this.store.today(), this.preferences.prefs().weekStartsOn);
    return { from, to: addDays(from, 6) };
  });
  protected readonly tally = computed(() => {
    const { from, to } = this.span();
    return tallyMissReasons(this.store.habits(), from, to);
  });
  /** The top reason, once it has come up at least twice. */
  protected readonly pattern = computed(() => {
    const top = this.tally()[0];
    return top && top.count >= 2 ? MISS_REASON_LABELS[top.reason] : undefined;
  });
  protected readonly habitToPlan = computed(() => {
    const { from, to } = this.span();
    return mostMissedHabit(
      this.store.habits().filter((h) => !h.archivedOn),
      from,
      to,
    );
  });
}

import { describe, it, expect } from 'vitest';
import { mountWithLayout } from '../test-utils';
import ReadingPlanDayCard from './ReadingPlanDayCard.vue';
import type { ReadingPlanDayView } from '../composables/useReadingPlan';

const makeDay = (overrides: Partial<ReadingPlanDayView> = {}): ReadingPlanDayView => ({
  day: 4,
  date: '2027-01-04',
  references: [
    {
      label: 'Apocalipsa 1.1-3',
      bibleUrl: 'https://www.bible.com/bible/191/REV.1.1-3.VDC'
    }
  ],
  dayNumber: 4,
  monthIndex: 0,
  monthShort: 'Ian',
  monthLong: 'Ianuarie',
  weekdayName: 'Luni',
  isSunday: false,
  isToday: false,
  ...overrides
});

describe('ReadingPlanDayCard.vue', () => {
  it('renders a clickable reference row with inline link icon for a single-reference weekday', () => {
    const day = makeDay();
    const wrapper = mountWithLayout(ReadingPlanDayCard, {
      props: { day }
    });

    const card = wrapper.find('[data-testid="reading-day-card-2027-01-04"]');
    expect(card.exists()).toBe(true);
    expect(card.attributes('href')).toBeUndefined();
    expect(card.attributes('data-is-today')).toBe('false');
    expect(card.attributes('data-is-sunday')).toBe('false');

    const refLink = wrapper.find('[data-testid="reading-day-reference-link-0"]');
    expect(refLink.exists()).toBe(true);
    expect(refLink.attributes('href')).toBe('https://www.bible.com/bible/191/REV.1.1-3.VDC');
    expect(refLink.attributes('target')).toBe('_blank');
    expect(refLink.attributes('rel')).toBe('noopener noreferrer');
    expect(wrapper.find('[data-testid="reading-day-reference-label-0"]').text()).toBe('Apocalipsa 1.1-3');
    expect(wrapper.find('[data-testid="reading-day-link-icon-0"]').exists()).toBe(true);

    expect(wrapper.find('[data-testid="weekday-label"]').text()).toBe('Luni');
    expect(wrapper.find('[data-testid="today-badge"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="sunday-badge"]').exists()).toBe(false);
  });

  it('renders stacked clickable Bible.com rows when a day has multiple references', () => {
    const day = makeDay({
      date: '2028-01-01',
      dayNumber: 1,
      references: [
        { label: 'Geneza 1-2', bibleUrl: 'https://www.bible.com/bible/191/GEN.1.VDC' },
        { label: 'Matei 1', bibleUrl: 'https://www.bible.com/bible/191/MAT.1.VDC' }
      ]
    });
    const wrapper = mountWithLayout(ReadingPlanDayCard, {
      props: { day }
    });

    const card = wrapper.find('[data-testid="reading-day-card-2028-01-01"]');
    expect(card.attributes('href')).toBeUndefined();
    expect(wrapper.find('[data-testid="reading-day-references-list"]').exists()).toBe(true);

    const firstLink = wrapper.find('[data-testid="reading-day-reference-link-0"]');
    expect(wrapper.find('[data-testid="reading-day-reference-label-0"]').text()).toBe('Geneza 1-2');
    expect(firstLink.attributes('href')).toBe('https://www.bible.com/bible/191/GEN.1.VDC');
    expect(firstLink.attributes('target')).toBe('_blank');
    expect(firstLink.attributes('rel')).toBe('noopener noreferrer');
    expect(wrapper.find('[data-testid="reading-day-link-icon-0"]').exists()).toBe(true);

    const secondLink = wrapper.find('[data-testid="reading-day-reference-link-1"]');
    expect(wrapper.find('[data-testid="reading-day-reference-label-1"]').text()).toBe('Matei 1');
    expect(secondLink.attributes('href')).toBe('https://www.bible.com/bible/191/MAT.1.VDC');
    expect(secondLink.attributes('target')).toBe('_blank');
    expect(secondLink.attributes('rel')).toBe('noopener noreferrer');
    expect(wrapper.find('[data-testid="reading-day-link-icon-1"]').exists()).toBe(true);
  });

  it('highlights Sunday cards with a Duminică badge', () => {
    const day = makeDay({
      date: '2027-01-03',
      dayNumber: 3,
      weekdayName: 'Duminică',
      isSunday: true,
      isToday: false
    });
    const wrapper = mountWithLayout(ReadingPlanDayCard, {
      props: { day }
    });

    const card = wrapper.find('[data-testid="reading-day-card-2027-01-03"]');
    expect(card.attributes('data-is-sunday')).toBe('true');
    expect(wrapper.find('[data-testid="sunday-badge"]').text()).toBe('Duminică');
    expect(wrapper.find('[data-testid="today-badge"]').exists()).toBe(false);
  });

  it('highlights Today cards with an Azi badge (including when Today is Sunday)', () => {
    const day = makeDay({
      date: '2027-01-10',
      dayNumber: 10,
      weekdayName: 'Duminică',
      isSunday: true,
      isToday: true
    });
    const wrapper = mountWithLayout(ReadingPlanDayCard, {
      props: { day }
    });

    const card = wrapper.find('[data-testid="reading-day-card-2027-01-10"]');
    expect(card.attributes('data-is-today')).toBe('true');
    expect(wrapper.find('[data-testid="today-badge"]').text()).toBe('Azi');
    expect(wrapper.find('[data-testid="sunday-badge"]').text()).toBe('Duminică');
  });

  it('omits href and external icon when a reference has no bibleUrl', () => {
    const day = makeDay({
      references: [{ label: 'Pasaj special', bibleUrl: null }]
    });
    const wrapper = mountWithLayout(ReadingPlanDayCard, {
      props: { day }
    });

    const refLink = wrapper.find('[data-testid="reading-day-reference-link-0"]');
    expect(refLink.attributes('href')).toBeUndefined();
    expect(wrapper.find('[data-testid="reading-day-reference-label-0"]').text()).toBe('Pasaj special');
    expect(wrapper.find('[data-testid="reading-day-link-icon-0"]').exists()).toBe(false);
  });
});

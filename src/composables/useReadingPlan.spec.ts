import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ref } from 'vue';
import {
  READING_PLAN_ITEM_HEIGHT,
  calculateCenteredScrollTop,
  dateFromDayOfYear,
  getDayOfYear,
  getLocalIsoDate,
  useReadingPlan
} from './useReadingPlan';
import type { ReadingPlan } from '../services/ReadingPlanRepository';

const mockPlans = ref<ReadingPlan[]>([]);
const mockLoading = ref(false);
const mockError = ref<string | null>(null);
const mockInitialize = vi.fn();

vi.mock('../services/ReadingPlanRepository', () => ({
  default: {
    get plans() {
      return mockPlans;
    },
    get loading() {
      return mockLoading;
    },
    get error() {
      return mockError;
    },
    initialize: (...args: unknown[]) => mockInitialize(...args),
    getPlanByYear: (year: number) => mockPlans.value.find((p) => p.year === year)
  }
}));

const samplePlan2027: ReadingPlan = {
  id: '2027',
  year: 2027,
  title: 'Căliți și testați în credință',
  days: [
    {
      day: 1,
      references: [{ label: 'Apocalipsa 1-3', bookCode: 'REV', chapter: 1 }]
    },
    {
      day: 2,
      references: [
        { label: 'Geneza 1-2', bookCode: 'GEN', chapter: 1 },
        { label: 'Matei 1', bookCode: 'MAT', chapter: 1 }
      ]
    },
    {
      day: 3,
      references: [{ label: 'Apocalipsa 12-22', bookCode: 'REV', chapter: 12 }]
    },
    {
      day: 32,
      references: [{ label: 'Text personalizat', bookCode: 'REV', chapter: 8 }]
    }
  ]
};

describe('useReadingPlan', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPlans.value = [samplePlan2027];
    mockLoading.value = false;
    mockError.value = null;
  });

  it('converts between calendar dates and day of year accurately for normal and leap years', () => {
    // Non-leap year (2027)
    expect(getDayOfYear(new Date(2027, 0, 1))).toBe(1);
    expect(getDayOfYear(new Date(2027, 2, 1))).toBe(60);
    expect(getDayOfYear(new Date(2027, 11, 31))).toBe(365);
    expect(getLocalIsoDate(dateFromDayOfYear(2027, 60))).toBe('2027-03-01');
    expect(getLocalIsoDate(dateFromDayOfYear(2027, 365))).toBe('2027-12-31');

    // Leap year (2028)
    expect(getDayOfYear(new Date(2028, 1, 29))).toBe(60);
    expect(getDayOfYear(new Date(2028, 2, 1))).toBe(61);
    expect(getDayOfYear(new Date(2028, 11, 31))).toBe(366);
    expect(getLocalIsoDate(dateFromDayOfYear(2028, 60))).toBe('2028-02-29');
    expect(getLocalIsoDate(dateFromDayOfYear(2028, 61))).toBe('2028-03-01');
    expect(getLocalIsoDate(dateFromDayOfYear(2028, 366))).toBe('2028-12-31');
  });

  it('calculates centered scroll offset clamped to container bounds', () => {
    expect(calculateCenteredScrollTop(100, READING_PLAN_ITEM_HEIGHT, 500, 365)).toBe(8192);
    expect(calculateCenteredScrollTop(1, READING_PLAN_ITEM_HEIGHT, 500, 365)).toBe(0);
    expect(calculateCenteredScrollTop(364, READING_PLAN_ITEM_HEIGHT, 500, 365)).toBe(30160);
    expect(calculateCenteredScrollTop(10, READING_PLAN_ITEM_HEIGHT, 0, 365)).toBe(840);
  });

  it('shows plans list when current year plan is missing and no year param is specified', () => {
    const selectedYear = ref<number | null>(null);
    const state = useReadingPlan(selectedYear, () => new Date(2026, 11, 27));

    expect(mockInitialize).toHaveBeenCalledTimes(1);
    expect(state.currentYear).toBe(2026);
    expect(state.hasCurrentYearPlan.value).toBe(false);
    expect(state.activePlan.value).toBeNull();
    expect(state.shouldShowPlansList.value).toBe(true);
    expect(state.days.value).toEqual([]);
  });

  it('opens current year plan automatically and builds URLs strictly from bookCode and chapter', () => {
    const selectedYear = ref<number | null>(null);
    const state = useReadingPlan(selectedYear, () => new Date(2027, 0, 3));

    expect(state.hasCurrentYearPlan.value).toBe(true);
    expect(state.shouldShowPlansList.value).toBe(false);
    expect(state.activePlan.value?.year).toBe(2027);
    expect(state.todayDayOfYear).toBe(3);
    expect(state.todayIndex.value).toBe(2);

    const jan1 = state.days.value[0];
    expect(jan1.day).toBe(1);
    expect(jan1.date).toBe('2027-01-01');
    expect(jan1.weekdayName).toBe('Vineri');
    expect(jan1.isSunday).toBe(false);
    expect(jan1.isToday).toBe(false);
    expect(jan1.references).toEqual([
      { label: 'Apocalipsa 1-3', bibleUrl: 'https://www.bible.com/bible/191/REV.1.VDC' }
    ]);

    const jan2 = state.days.value[1];
    expect(jan2.references).toEqual([
      { label: 'Geneza 1-2', bibleUrl: 'https://www.bible.com/bible/191/GEN.1.VDC' },
      { label: 'Matei 1', bibleUrl: 'https://www.bible.com/bible/191/MAT.1.VDC' }
    ]);

    const jan3 = state.days.value[2];
    expect(jan3.weekdayName).toBe('Duminică');
    expect(jan3.isSunday).toBe(true);
    expect(jan3.isToday).toBe(true);
    expect(jan3.references[0].bibleUrl).toBe('https://www.bible.com/bible/191/REV.12.VDC');

    // Display label is completely decoupled from URL generation
    const feb1 = state.days.value[3];
    expect(feb1.date).toBe('2027-02-01');
    expect(feb1.references).toEqual([
      { label: 'Text personalizat', bibleUrl: 'https://www.bible.com/bible/191/REV.8.VDC' }
    ]);

    expect(state.availableMonths.value).toEqual([
      { index: 0, label: 'Ian', startIndex: 0 },
      { index: 1, label: 'Feb', startIndex: 3 }
    ]);
  });

  it('selects an explicitly requested year even when current year plan does not exist', () => {
    const selectedYear = ref<number | null>(2027);
    const state = useReadingPlan(selectedYear, () => new Date(2026, 11, 27));

    expect(state.shouldShowPlansList.value).toBe(false);
    expect(state.activePlan.value?.year).toBe(2027);
    expect(state.todayIndex.value).toBe(-1);
  });

  it('detects active month index from scrollTop', () => {
    const selectedYear = ref<number | null>(2027);
    const state = useReadingPlan(selectedYear, () => new Date(2027, 0, 1));

    expect(state.getMonthIndexForScrollTop(0, 0)).toBe(0);
    expect(state.getMonthIndexForScrollTop(3 * READING_PLAN_ITEM_HEIGHT, 0)).toBe(1);
  });
});

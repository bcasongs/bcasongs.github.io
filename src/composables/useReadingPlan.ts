import { computed, type Ref } from 'vue';
import ReadingPlanRepository, { type ReadingPlan } from '../services/ReadingPlanRepository';
import { buildBibleComUrl } from '../utils/bibleReference';

export const READING_PLAN_ITEM_HEIGHT = 84;

export const ROMANIAN_MONTHS_SHORT = [
  'Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun',
  'Iul', 'Aug', 'Sep', 'Oct', 'Noi', 'Dec'
] as const;

export const ROMANIAN_MONTHS_LONG = [
  'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
  'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
] as const;

export const ROMANIAN_WEEKDAYS = [
  'Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'
] as const;

export interface ReadingPlanReferenceView {
  label: string;
  bibleUrl: string | null;
}

export interface ReadingPlanDayView {
  day: number;
  date: string;
  references: readonly ReadingPlanReferenceView[];
  dayNumber: number;
  monthIndex: number;
  monthShort: string;
  monthLong: string;
  weekdayName: string;
  isSunday: boolean;
  isToday: boolean;
}

export interface ReadingPlanMonthOption {
  index: number;
  label: string;
  startIndex: number;
}

export function getLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayOfYear(date: Date = new Date()): number {
  const currentUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const startUtc = Date.UTC(date.getFullYear(), 0, 1);
  return Math.floor((currentUtc - startUtc) / 86400000) + 1;
}

export function dateFromDayOfYear(year: number, dayOfYear: number): Date {
  return new Date(year, 0, dayOfYear);
}

export function calculateCenteredScrollTop(
  index: number,
  itemHeight: number,
  viewportHeight: number,
  totalItems: number
): number {
  if (index <= 0 || totalItems <= 0) return 0;
  if (viewportHeight <= 0) return index * itemHeight;

  const totalHeight = totalItems * itemHeight;
  const maxScrollTop = Math.max(0, totalHeight - viewportHeight);
  const centeredTop = index * itemHeight - (viewportHeight - itemHeight) / 2;

  return Math.max(0, Math.min(maxScrollTop, Math.round(centeredTop)));
}

export function useReadingPlan(
  selectedYearParam: Ref<number | null>,
  getNow: () => Date = () => new Date()
) {
  ReadingPlanRepository.initialize();

  const now = getNow();
  const currentYear = now.getFullYear();
  const todayDayOfYear = getDayOfYear(now);
  const todayIso = getLocalIsoDate(now);

  const plans = ReadingPlanRepository.plans;
  const loading = ReadingPlanRepository.loading;
  const error = ReadingPlanRepository.error;

  const hasCurrentYearPlan = computed(() =>
    plans.value.some((plan) => plan.year === currentYear)
  );

  const activePlan = computed<ReadingPlan | null>(() => {
    const targetYear = selectedYearParam.value ?? currentYear;
    return ReadingPlanRepository.getPlanByYear(targetYear) ?? null;
  });

  const shouldShowPlansList = computed(() =>
    !loading.value && activePlan.value === null
  );

  const days = computed<ReadingPlanDayView[]>(() => {
    const plan = activePlan.value;
    if (!plan) return [];

    return plan.days.map((entry) => {
      const dateObj = dateFromDayOfYear(plan.year, entry.day);
      const monthIndex = dateObj.getMonth();
      const weekdayIndex = dateObj.getDay();

      return {
        day: entry.day,
        date: getLocalIsoDate(dateObj),
        references: entry.references.map((refItem) => ({
          label: refItem.label,
          bibleUrl: buildBibleComUrl(refItem.bookCode, refItem.chapter)
        })),
        dayNumber: dateObj.getDate(),
        monthIndex,
        monthShort: ROMANIAN_MONTHS_SHORT[monthIndex] ?? '',
        monthLong: ROMANIAN_MONTHS_LONG[monthIndex] ?? '',
        weekdayName: ROMANIAN_WEEKDAYS[weekdayIndex] ?? '',
        isSunday: weekdayIndex === 0,
        isToday: plan.year === currentYear && entry.day === todayDayOfYear
      };
    });
  });

  const todayIndex = computed(() =>
    days.value.findIndex((day) => day.isToday)
  );

  const availableMonths = computed<ReadingPlanMonthOption[]>(() => {
    const seen = new Set<number>();
    const months: ReadingPlanMonthOption[] = [];

    days.value.forEach((day, index) => {
      if (!seen.has(day.monthIndex)) {
        seen.add(day.monthIndex);
        months.push({
          index: day.monthIndex,
          label: day.monthShort,
          startIndex: index
        });
      }
    });

    return months;
  });

  const getMonthIndexForScrollTop = (scrollTop: number, viewportHeight = 0): number => {
    if (days.value.length === 0) return 0;

    // Sample slightly inside the visible viewport so the highlighted month feels natural
    const probeOffset = scrollTop + Math.min(viewportHeight * 0.35, READING_PLAN_ITEM_HEIGHT * 2);
    const index = Math.max(
      0,
      Math.min(days.value.length - 1, Math.floor(probeOffset / READING_PLAN_ITEM_HEIGHT))
    );

    return days.value[index].monthIndex;
  };

  return {
    plans,
    loading,
    error,
    currentYear,
    todayDayOfYear,
    todayIso,
    hasCurrentYearPlan,
    activePlan,
    shouldShowPlansList,
    days,
    todayIndex,
    availableMonths,
    getMonthIndexForScrollTop
  };
}

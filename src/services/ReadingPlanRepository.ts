import { ref, readonly } from 'vue';
import { db } from '../firebaseConfig';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';

export interface ReadingPlanReference {
  label: string;
  bookCode: string;
  chapter: number;
}

export interface ReadingPlanDay {
  day: number;
  references: readonly ReadingPlanReference[];
}

export interface ReadingPlan {
  id: string;
  year: number;
  title: string;
  days: readonly ReadingPlanDay[];
  updatedAt?: unknown;
}

interface RawReadingPlanReference {
  label?: unknown;
  bookCode?: unknown;
  chapter?: unknown;
}

interface RawReadingPlanDay {
  day?: unknown;
  references?: unknown;
}

const READING_PLANS_COLLECTION = 'readingPlans';

const _plans = ref<ReadingPlan[]>([]);
const _loading = ref(true);
const _error = ref<string | null>(null);

let _unsubscribe: Unsubscribe | null = null;

function normalizeReference(raw: unknown): ReadingPlanReference | null {
  if (!raw || typeof raw !== 'object') return null;

  const entry = raw as RawReadingPlanReference;
  const label = typeof entry.label === 'string' ? entry.label.trim() : '';
  const bookCode = typeof entry.bookCode === 'string' ? entry.bookCode.trim().toUpperCase() : '';
  const chapter = Number(entry.chapter);

  if (!label || !bookCode || !Number.isInteger(chapter) || chapter <= 0) {
    return null;
  }

  return { label, bookCode, chapter };
}

function normalizeDays(rawDays: unknown): ReadingPlanDay[] {
  if (!Array.isArray(rawDays)) return [];

  return rawDays
    .map((raw): ReadingPlanDay | null => {
      if (!raw || typeof raw !== 'object') return null;
      const entry = raw as RawReadingPlanDay;
      const day = Number(entry.day);
      if (!Number.isInteger(day) || day < 1 || day > 366) return null;

      const references = Array.isArray(entry.references)
        ? entry.references
            .map(normalizeReference)
            .filter((item): item is ReadingPlanReference => item !== null)
        : [];

      return { day, references };
    })
    .filter((entry): entry is ReadingPlanDay => entry !== null);
}

export default {
  plans: readonly(_plans),
  loading: readonly(_loading),
  error: readonly(_error),

  initialize(): void {
    if (_unsubscribe) return;

    _loading.value = true;
    _error.value = null;

    const plansQuery = query(
      collection(db, READING_PLANS_COLLECTION),
      orderBy('year', 'desc')
    );

    _unsubscribe = onSnapshot(
      plansQuery,
      (snapshot) => {
        _plans.value = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            year: Number(data.year ?? d.id),
            title: String(data.title ?? ''),
            days: normalizeDays(data.days),
            updatedAt: data.updatedAt
          } as ReadingPlan;
        });
        _loading.value = false;
        _error.value = null;
      },
      (err) => {
        console.error('ReadingPlanRepository Error:', err);
        _error.value = err.message;
        _loading.value = false;
      }
    );
  },

  stop(): void {
    if (_unsubscribe) {
      _unsubscribe();
      _unsubscribe = null;
    }
    _plans.value = [];
    _loading.value = true;
    _error.value = null;
  },

  getPlanByYear(year: number): ReadingPlan | undefined {
    return _plans.value.find((plan) => plan.year === year);
  }
};

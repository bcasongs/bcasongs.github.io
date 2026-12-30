import { describe, it, expect, vi, beforeEach } from 'vitest';
import ReadingPlanRepository from './ReadingPlanRepository';
import { onSnapshot } from 'firebase/firestore';
import type { Mock } from 'vitest';

vi.mock('../firebaseConfig', () => ({
  db: {}
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => 'mock-collection'),
  query: vi.fn(() => 'mock-query'),
  orderBy: vi.fn(() => 'mock-orderBy'),
  onSnapshot: vi.fn()
}));

describe('ReadingPlanRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ReadingPlanRepository.stop();
  });

  it('initializes snapshot listener and normalizes structured reading plan days', () => {
    const unsubscribe = vi.fn();
    let onNext: ((snapshot: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void) | undefined;

    (onSnapshot as Mock).mockImplementation((_q, next) => {
      onNext = next;
      return unsubscribe;
    });

    ReadingPlanRepository.initialize();
    expect(ReadingPlanRepository.loading.value).toBe(true);
    expect(onSnapshot).toHaveBeenCalledTimes(1);

    // Calling initialize again is a no-op while subscribed
    ReadingPlanRepository.initialize();
    expect(onSnapshot).toHaveBeenCalledTimes(1);

    onNext?.({
      docs: [
        {
          id: '2027',
          data: () => ({
            year: 2027,
            title: 'Căliți și testați în credință',
            days: [
              {
                day: 1,
                references: [{ label: 'Apocalipsa 1-3', bookCode: 'rev', chapter: 1 }]
              },
              {
                day: 2,
                references: [
                  { label: 'Geneza 1-2', bookCode: 'GEN', chapter: 1 },
                  { label: 'Matei 1', bookCode: 'MAT', chapter: 1 }
                ]
              }
            ]
          })
        }
      ]
    });

    expect(ReadingPlanRepository.loading.value).toBe(false);
    expect(ReadingPlanRepository.error.value).toBeNull();
    expect(ReadingPlanRepository.plans.value).toHaveLength(1);

    const plan2027 = ReadingPlanRepository.getPlanByYear(2027);
    expect(plan2027?.title).toBe('Căliți și testați în credință');
    expect(plan2027?.days[0]).toEqual({
      day: 1,
      references: [{ label: 'Apocalipsa 1-3', bookCode: 'REV', chapter: 1 }]
    });
    expect(plan2027?.days[1]).toEqual({
      day: 2,
      references: [
        { label: 'Geneza 1-2', bookCode: 'GEN', chapter: 1 },
        { label: 'Matei 1', bookCode: 'MAT', chapter: 1 }
      ]
    });
    expect(ReadingPlanRepository.getPlanByYear(2025)).toBeUndefined();

    ReadingPlanRepository.stop();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(ReadingPlanRepository.plans.value).toHaveLength(0);
  });

  it('captures Firestore listener errors and stops loading', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let onError: ((err: Error) => void) | undefined;

    (onSnapshot as Mock).mockImplementation((_q, _next, errorCb) => {
      onError = errorCb;
      return vi.fn();
    });

    ReadingPlanRepository.initialize();
    onError?.(new Error('permission-denied'));

    expect(ReadingPlanRepository.loading.value).toBe(false);
    expect(ReadingPlanRepository.error.value).toBe('permission-denied');

    consoleErrorSpy.mockRestore();
  });
});

/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { useWakeLock } from './useWakeLock';

interface MockSentinel {
  release: ReturnType<typeof vi.fn>;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
  triggerRelease: () => void;
}

const createMockSentinel = (): MockSentinel => {
  const listeners = new Set<() => void>();
  return {
    release: vi.fn().mockResolvedValue(undefined),
    addEventListener: vi.fn((_event: string, cb: () => void) => {
      listeners.add(cb);
    }),
    removeEventListener: vi.fn((_event: string, cb: () => void) => {
      listeners.delete(cb);
    }),
    triggerRelease: () => {
      listeners.forEach(cb => cb());
    }
  };
};

describe('useWakeLock', () => {
  const originalWakeLock = Object.getOwnPropertyDescriptor(navigator, 'wakeLock');
  const originalVisibility = Object.getOwnPropertyDescriptor(document, 'visibilityState');

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible'
    });
  });

  afterEach(() => {
    if (originalWakeLock) {
      Object.defineProperty(navigator, 'wakeLock', originalWakeLock);
    } else {
      delete (navigator as unknown as Record<string, unknown>).wakeLock;
    }

    if (originalVisibility) {
      Object.defineProperty(document, 'visibilityState', originalVisibility);
    } else {
      delete (document as unknown as Record<string, unknown>).visibilityState;
    }
  });

  const mountComposable = () => {
    let result!: ReturnType<typeof useWakeLock>;
    const Comp = defineComponent({
      setup() {
        result = useWakeLock();
        return () => h('div');
      }
    });
    const wrapper = mount(Comp);
    return { wrapper, result };
  };

  it('acquires wake lock on mount and releases it on unmount', async () => {
    const sentinel = createMockSentinel();
    const mockRequest = vi.fn().mockResolvedValue(sentinel);
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: mockRequest }
    });

    const { wrapper, result } = mountComposable();
    await flushPromises();

    expect(result.isSupported).toBe(true);
    expect(mockRequest).toHaveBeenCalledWith('screen');
    expect(result.isActive.value).toBe(true);

    wrapper.unmount();
    await flushPromises();

    expect(sentinel.release).toHaveBeenCalledTimes(1);
    expect(result.isActive.value).toBe(false);
  });

  it('re-acquires wake lock when document returns to visible after release', async () => {
    const firstSentinel = createMockSentinel();
    const secondSentinel = createMockSentinel();
    const mockRequest = vi.fn()
      .mockResolvedValueOnce(firstSentinel)
      .mockResolvedValueOnce(secondSentinel);

    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: mockRequest }
    });

    const { wrapper, result } = mountComposable();
    await flushPromises();

    expect(result.isActive.value).toBe(true);

    // Simulate browser releasing lock when tab is backgrounded
    firstSentinel.triggerRelease();
    expect(result.isActive.value).toBe(false);

    // Simulate returning to foreground
    document.dispatchEvent(new Event('visibilitychange'));
    await flushPromises();

    expect(mockRequest).toHaveBeenCalledTimes(2);
    expect(result.isActive.value).toBe(true);

    wrapper.unmount();
  });

  it('handles unsupported browsers gracefully without throwing', async () => {
    delete (navigator as unknown as Record<string, unknown>).wakeLock;

    const { wrapper, result } = mountComposable();
    await flushPromises();

    expect(result.isSupported).toBe(false);
    expect(result.isActive.value).toBe(false);

    wrapper.unmount();
  });

  it('handles rejected wakeLock.request gracefully', async () => {
    const mockRequest = vi.fn().mockRejectedValue(new Error('Battery too low'));
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: mockRequest }
    });

    const { wrapper, result } = mountComposable();
    await flushPromises();

    expect(mockRequest).toHaveBeenCalledWith('screen');
    expect(result.isActive.value).toBe(false);

    wrapper.unmount();
  });
});

/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ref, defineComponent, h, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { useHeroScrollProgress } from './useHeroScrollProgress';

describe('useHeroScrollProgress', () => {
  const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');

  const setScrollY = (value: number) => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setScrollY(0);
  });

  afterEach(() => {
    if (originalScrollY) {
      Object.defineProperty(window, 'scrollY', originalScrollY);
    } else {
      setScrollY(0);
    }
  });

  const mountComposable = (initialHeight = 64) => {
    const heroEl = ref<HTMLElement | null>(null);
    const forceSticky = ref(false);
    let result!: ReturnType<typeof useHeroScrollProgress>;

    const Comp = defineComponent({
      setup() {
        result = useHeroScrollProgress(heroEl, forceSticky);
        return () =>
          h('div', {
            ref: (el) => {
              const htmlEl = el as HTMLElement | null;
              if (htmlEl && initialHeight > 0) {
                Object.defineProperty(htmlEl, 'offsetHeight', {
                  configurable: true,
                  value: initialHeight
                });
              }
              heroEl.value = htmlEl;
            }
          });
      }
    });

    const wrapper = mount(Comp);
    return { wrapper, heroEl, forceSticky, result };
  };

  it('starts at progress 0 at top of page with visible hero box and transparent bar', () => {
    const { wrapper, result } = mountComposable(64);

    expect(result.progress.value).toBe(0);
    expect(result.isStickyTitleActive.value).toBe(false);
    expect(result.isBarGlassVisible.value).toBe(false);
    expect(result.barGlassAlpha.value).toBe(0);
    expect(result.heroBoxStyle.value).toEqual({ opacity: '1', transform: 'scale(1)' });
    expect(result.barActionsStyle.value.opacity).toBe('1');
    expect(result.barActionsStyle.value.pointerEvents).toBe('auto');
    expect(result.stickyTitleStyle.value.opacity).toBe('0');

    wrapper.unmount();
  });

  it('progressively fades hero box and reveals frosted bar and sticky title on scroll', async () => {
    // heroHeight = 100 -> scrollRange = 90px
    const { wrapper, result } = mountComposable(100);

    // ~25% scroll (22.5px): bar glass half in, actions half out, sticky title still hidden
    setScrollY(22.5);
    window.dispatchEvent(new Event('scroll'));
    await nextTick();

    expect(result.progress.value).toBe(0.25);
    expect(result.isStickyTitleActive.value).toBe(false);
    expect(result.isBarGlassVisible.value).toBe(true);
    expect(result.barGlassAlpha.value).toBe(0.5);
    expect(Number(result.heroBoxStyle.value.opacity)).toBeLessThan(1);
    expect(Number(result.heroBoxStyle.value.opacity)).toBeGreaterThan(0);
    expect(result.stickyTitleStyle.value.opacity).toBe('0');

    // ~50% scroll (45px): bar glass full, actions hidden & non-interactive, sticky title fading in
    setScrollY(45);
    window.dispatchEvent(new Event('scroll'));
    await nextTick();

    expect(result.progress.value).toBe(0.5);
    expect(result.isStickyTitleActive.value).toBe(true);
    expect(result.barGlassAlpha.value).toBe(1);
    expect(result.barActionsStyle.value.opacity).toBe('0');
    expect(result.barActionsStyle.value.pointerEvents).toBe('none');
    expect(Number(result.stickyTitleStyle.value.opacity)).toBeGreaterThan(0);
    expect(Number(result.stickyTitleStyle.value.opacity)).toBeLessThan(1);

    // 100%+ scroll (120px): clamped to 1, hero hidden, sticky title fully visible
    setScrollY(120);
    window.dispatchEvent(new Event('scroll'));
    await nextTick();

    expect(result.progress.value).toBe(1);
    expect(result.heroBoxStyle.value).toEqual({ opacity: '0', transform: 'scale(0.96)' });
    expect(result.stickyTitleStyle.value).toEqual({ opacity: '1', transform: 'translateY(0px)' });

    wrapper.unmount();
  });

  it('forces progress to 1 when forceSticky (edit mode) is true even at scrollY 0', async () => {
    const { wrapper, forceSticky, result } = mountComposable(80);

    expect(result.progress.value).toBe(0);

    forceSticky.value = true;
    await nextTick();

    expect(result.progress.value).toBe(1);
    expect(result.isStickyTitleActive.value).toBe(true);
    expect(result.barGlassAlpha.value).toBe(1);
    expect(result.barActionsStyle.value.opacity).toBe('0');
    expect(result.stickyTitleStyle.value.opacity).toBe('1');

    forceSticky.value = false;
    await nextTick();

    expect(result.progress.value).toBe(0);
    expect(result.isStickyTitleActive.value).toBe(false);

    wrapper.unmount();
  });

  it('removes scroll and resize listeners on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { wrapper } = mountComposable(64);

    wrapper.unmount();

    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});

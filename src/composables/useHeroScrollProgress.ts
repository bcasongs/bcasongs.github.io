import { ref, computed, watch, onMounted, onUnmounted, type Ref } from 'vue';

const DEFAULT_HERO_HEIGHT = 64;
const MIN_SCROLL_RANGE = 48;
const SCROLL_RANGE_FACTOR = 0.9;
const STICKY_ACTIVE_THRESHOLD = 0.45;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const round3 = (value: number): number => Math.round(value * 1000) / 1000;

export function useHeroScrollProgress(
  heroEl: Ref<HTMLElement | null>,
  forceSticky: Ref<boolean>
) {
  const scrollProgress = ref(0);
  let heroHeight = DEFAULT_HERO_HEIGHT;
  let resizeObserver: ResizeObserver | null = null;

  const measureHeroHeight = () => {
    const measured = heroEl.value?.offsetHeight ?? 0;
    heroHeight = measured > 0 ? measured : DEFAULT_HERO_HEIGHT;
  };

  const updateProgress = () => {
    if (typeof window === 'undefined') return;
    const range = Math.max(MIN_SCROLL_RANGE, heroHeight * SCROLL_RANGE_FACTOR);
    const next = round3(clamp(window.scrollY / range, 0, 1));
    if (next !== scrollProgress.value) {
      scrollProgress.value = next;
    }
  };

  const handleResize = () => {
    measureHeroHeight();
    updateProgress();
  };

  const disconnectResizeObserver = () => {
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
  };

  const observeHeroElement = (el: HTMLElement | null) => {
    disconnectResizeObserver();
    if (!el) {
      heroHeight = DEFAULT_HERO_HEIGHT;
      updateProgress();
      return;
    }
    measureHeroHeight();
    updateProgress();
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        measureHeroHeight();
        updateProgress();
      });
      resizeObserver.observe(el);
    }
  };

  watch(heroEl, observeHeroElement);

  onMounted(() => {
    observeHeroElement(heroEl.value);
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });
    }
  });

  onUnmounted(() => {
    disconnectResizeObserver();
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', handleResize);
    }
  });

  const progress = computed(() => (forceSticky.value ? 1 : scrollProgress.value));

  const isStickyTitleActive = computed(() => progress.value >= STICKY_ACTIVE_THRESHOLD);

  const barGlassAlpha = computed(() => round3(clamp(progress.value / 0.5, 0, 1)));

  const isBarGlassVisible = computed(() => barGlassAlpha.value > 0);

  const heroBoxStyle = computed(() => {
    const p = progress.value;
    const opacity = round3(1 - clamp(p / 0.8, 0, 1));
    const scale = round3(1 - 0.04 * p);
    return {
      opacity: String(opacity),
      transform: `scale(${scale})`
    };
  });

  const barGlassStyle = computed(() => ({
    '--bar-glass-alpha': String(barGlassAlpha.value)
  }));

  const barActionsStyle = computed(() => {
    const opacity = round3(1 - clamp(progress.value / 0.45, 0, 1));
    const translateY = Math.round(-5 * (1 - opacity) * 10) / 10;
    return {
      opacity: String(opacity),
      transform: `translateY(${translateY}px)`,
      pointerEvents: isStickyTitleActive.value ? ('none' as const) : ('auto' as const)
    };
  });

  const stickyTitleStyle = computed(() => {
    const opacity = round3(clamp((progress.value - 0.35) / 0.55, 0, 1));
    const translateY = Math.round(6 * (1 - opacity) * 10) / 10;
    return {
      opacity: String(opacity),
      transform: `translateY(${translateY}px)`
    };
  });

  return {
    progress,
    isStickyTitleActive,
    isBarGlassVisible,
    barGlassAlpha,
    heroBoxStyle,
    barGlassStyle,
    barActionsStyle,
    stickyTitleStyle
  };
}

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { reactive, ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { mountWithLayout } from '../test-utils';
import ReadingPlan from './ReadingPlan.vue';
import { READING_PLAN_ITEM_HEIGHT } from '../composables/useReadingPlan';
import type { ReadingPlan as ReadingPlanModel } from '../services/ReadingPlanRepository';

const mockRoute = reactive<{ name: string; params: Record<string, string> }>({
  name: 'ReadingPlan',
  params: {}
});
const mockPush = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute,
  useRouter: () => ({
    push: mockPush
  })
}));

const mockToggleDrawer = vi.fn();
vi.mock('../composables/useNavigationDrawer', () => ({
  useNavigationDrawer: () => ({
    isDrawerOpen: ref(false),
    toggleDrawer: mockToggleDrawer,
    openDrawer: vi.fn(),
    closeDrawer: vi.fn()
  })
}));

vi.mock('../composables/useAuth', () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: ref(false),
    isAuthenticating: ref(false),
    initializeAuth: vi.fn()
  }))
}));

vi.mock('../composables/usePlaylist', () => ({
  usePlaylist: vi.fn(() => ({
    isInPlaylist: vi.fn(() => false),
    playlistCount: ref(0)
  }))
}));

vi.mock('../composables/useThemeMode', () => ({
  useThemeMode: vi.fn(() => ({
    isDark: ref(false),
    toggleTheme: vi.fn()
  }))
}));

const mockPlans = ref<ReadingPlanModel[]>([]);
const mockLoading = ref(false);
const mockError = ref<string | null>(null);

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
    initialize: vi.fn(),
    getPlanByYear: (year: number) => mockPlans.value.find((p) => p.year === year)
  }
}));

const makeFullYearPlan = (year: number, title: string): ReadingPlanModel => {
  const days = [];
  for (let i = 0; i < 365; i++) {
    days.push({
      day: i + 1,
      references: [{ label: 'Apocalipsa 1-3', bookCode: 'REV', chapter: 1 }]
    });
  }
  return { id: String(year), year, title, days };
};

describe('ReadingPlan.vue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mockRoute.name = 'ReadingPlan';
    mockRoute.params = {};
    mockLoading.value = false;
    mockError.value = null;
    mockPlans.value = [makeFullYearPlan(2027, 'Căliți și testați în credință')];
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const mountView = () =>
    mountWithLayout(ReadingPlan, {
      global: {
        stubs: {
          UserAuth: true,
          ReadingPlanDayCard: true,
          VVirtualScroll: false
        }
      }
    });

  it('lists available plans with year and title when no plan exists for the current year', async () => {
    vi.setSystemTime(new Date(2026, 11, 27));
    const wrapper = mountView();
    await flushPromises();

    expect(wrapper.find('[data-testid="reading-plans-list"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="missing-current-year-notice"]').text()).toContain('2026');

    const card2027 = wrapper.find('[data-testid="plan-list-card-2027"]');
    expect(card2027.exists()).toBe(true);
    expect(card2027.text()).toContain('2027');
    expect(card2027.text()).toContain('Căliți și testați în credință');
    expect(wrapper.find('[data-testid="plan-today-btn"]').exists()).toBe(false);
  });

  it('opens current year plan directly, shows Azi and year selector, and centers scroll on today', async () => {
    vi.setSystemTime(new Date(2027, 4, 15)); // May 15, 2027 (index 134)
    const wrapper = mountView();
    await flushPromises();

    expect(wrapper.find('[data-testid="reading-plans-list"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="plan-title"]').text()).toBe('Căliți și testați în credință');
    expect(wrapper.find('[data-testid="plan-year-menu-btn"]').text()).toContain('2027');
    expect(wrapper.find('[data-testid="plan-today-btn"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="month-jump-bar"]').exists()).toBe(true);

    const scrollerEl = wrapper.find('[data-testid="reading-plan-virtual-scroll"]').element as HTMLElement;
    Object.defineProperty(scrollerEl, 'clientHeight', { value: 600, configurable: true });

    // Scroll away then click Azi to verify centering
    scrollerEl.scrollTop = 0;
    await wrapper.find('[data-testid="plan-today-btn"]').trigger('click');

    // Index 134: 134 * 84 - (600 - 84)/2 = 11256 - 258 = 10998
    expect(scrollerEl.scrollTop).toBe(134 * READING_PLAN_ITEM_HEIGHT - (600 - READING_PLAN_ITEM_HEIGHT) / 2);
  });

  it('jumps to selected month when clicking a month chip', async () => {
    vi.setSystemTime(new Date(2027, 0, 1));
    const wrapper = mountView();
    await flushPromises();

    const scrollerEl = wrapper.find('[data-testid="reading-plan-virtual-scroll"]').element as HTMLElement;
    // February (index 1) starts at day index 31
    await wrapper.find('[data-testid="month-chip-1"]').trigger('click');

    expect(scrollerEl.scrollTop).toBe(31 * READING_PLAN_ITEM_HEIGHT);
  });

  it('navigates back to current year plan when clicking Azi from a different year', async () => {
    vi.setSystemTime(new Date(2027, 0, 15));
    mockPlans.value = [
      makeFullYearPlan(2027, 'Căliți și testați în credință'),
      makeFullYearPlan(2026, 'Plan 2026')
    ];
    mockRoute.name = 'ReadingPlanYear';
    mockRoute.params = { year: '2026' };

    const wrapper = mountView();
    await flushPromises();

    expect(wrapper.find('[data-testid="plan-title"]').text()).toBe('Plan 2026');
    await wrapper.find('[data-testid="plan-today-btn"]').trigger('click');

    expect(mockPush).toHaveBeenCalledWith({
      name: 'ReadingPlanYear',
      params: { year: '2027' }
    });
  });

  it('opens the navigation drawer when clicking the burger button', async () => {
    vi.setSystemTime(new Date(2027, 0, 1));
    const wrapper = mountView();
    await flushPromises();

    await wrapper.find('[data-testid="nav-drawer-toggle-btn"]').trigger('click');
    expect(mockToggleDrawer).toHaveBeenCalledTimes(1);
  });

  it('hides playlist button on reading plan pages even when authenticated', async () => {
    const { useAuth } = await import('../composables/useAuth');
    vi.mocked(useAuth).mockReturnValueOnce({
      isAuthenticated: ref(true),
      isAuthenticating: ref(false),
      initializeAuth: vi.fn()
    } as never);

    vi.setSystemTime(new Date(2027, 0, 1));
    const wrapper = mountView();
    await flushPromises();

    expect(wrapper.find('[data-testid="playlist-nav-btn"]').exists()).toBe(false);
  });

  it('displays loading spinner while plans are loading', async () => {
    mockLoading.value = true;
    mockPlans.value = [];

    const wrapper = mountView();
    await flushPromises();

    expect(wrapper.find('[data-testid="plan-loading"]').exists()).toBe(true);
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reactive, ref, computed } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { mountWithLayout } from '../test-utils';
import AppNavigationDrawer from './AppNavigationDrawer.vue';
import { useNavigationDrawer } from '../composables/useNavigationDrawer';

const mockRoute = reactive<{ name: string }>({ name: 'Home' });
const mockSignInWithGoogle = vi.fn();
const mockIsDark = ref(false);
const mockToggleTheme = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute
}));

vi.mock('../composables/useAuth', () => ({
  useAuth: vi.fn(() => ({
    user: ref(null),
    isAuthenticated: computed(() => false),
    isAuthenticating: ref(false),
    initializeAuth: vi.fn(),
    signInWithGoogle: mockSignInWithGoogle,
    logout: vi.fn(),
    loginError: ref('')
  }))
}));

vi.mock('../composables/useThemeMode', () => ({
  useThemeMode: vi.fn(() => ({
    isDark: mockIsDark,
    toggleTheme: mockToggleTheme
  }))
}));

describe('AppNavigationDrawer.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSignInWithGoogle.mockResolvedValue(undefined);
    mockIsDark.value = false;
    mockRoute.name = 'Home';
    useNavigationDrawer().openDrawer();
  });

  it('renders navigation items and UserAuth in footer and closes drawer on click', async () => {
    const wrapper = mountWithLayout(AppNavigationDrawer, {
      global: {
        stubs: {
          RouterLink: true
        }
      }
    });

    const logo = wrapper.find('[data-testid="drawer-logo"]');
    const songsItem = wrapper.find('[data-testid="nav-item-songs"]');
    const planItem = wrapper.find('[data-testid="nav-item-plan"]');
    const loginBtn = wrapper.find('[data-testid="login-btn"]');

    expect(logo.exists()).toBe(true);
    expect(logo.attributes('src')).toContain('icon.svg');
    expect(songsItem.exists()).toBe(true);
    expect(songsItem.text()).toContain('Cântece');
    expect(planItem.exists()).toBe(true);
    expect(planItem.text()).toContain('Plan de citire');
    expect(loginBtn.exists()).toBe(true);

    await planItem.trigger('click');
    expect(useNavigationDrawer().isDrawerOpen.value).toBe(false);

    useNavigationDrawer().openDrawer();
    await loginBtn.trigger('click');
    await flushPromises();
    expect(mockSignInWithGoogle).toHaveBeenCalledTimes(1);
    expect(useNavigationDrawer().isDrawerOpen.value).toBe(false);
  });

  it('renders dark mode toggle in footer and toggles theme without closing drawer', async () => {
    const wrapper = mountWithLayout(AppNavigationDrawer, {
      global: {
        stubs: {
          RouterLink: true
        }
      }
    });

    const themeItem = wrapper.find('[data-testid="theme-toggle-btn"]');
    const themeSwitch = wrapper.find('[data-testid="theme-toggle-switch"]');

    expect(themeItem.exists()).toBe(true);
    expect(themeItem.text()).toContain('Mod întunecat');
    expect(themeSwitch.exists()).toBe(true);
    expect(themeItem.findComponent({ name: 'VIcon' }).props('icon')).toBe('dark_mode');
    expect(themeItem.findComponent({ name: 'VSwitch' }).props('modelValue')).toBe(false);

    await themeItem.trigger('click');
    expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    expect(useNavigationDrawer().isDrawerOpen.value).toBe(true);

    mockIsDark.value = true;
    await flushPromises();
    expect(themeItem.findComponent({ name: 'VIcon' }).props('icon')).toBe('light_mode');
    expect(themeItem.findComponent({ name: 'VSwitch' }).props('modelValue')).toBe(true);
  });
});

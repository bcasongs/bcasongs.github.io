import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { ref } from 'vue';
import AppBarActions from './AppBarActions.vue';

const mockIsAuthenticated = ref(true);
const mockIsAuthenticating = ref(false);
const mockPlaylistCount = ref(3);
const mockIsDark = ref(false);
const mockToggleTheme = vi.fn();

vi.mock('../composables/useAuth', () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: mockIsAuthenticated,
    isAuthenticating: mockIsAuthenticating
  }))
}));

vi.mock('../composables/usePlaylist', () => ({
  usePlaylist: vi.fn(() => ({
    playlistCount: mockPlaylistCount
  }))
}));

vi.mock('../composables/useThemeMode', () => ({
  useThemeMode: vi.fn(() => ({
    isDark: mockIsDark,
    toggleTheme: mockToggleTheme
  }))
}));

describe('AppBarActions.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthenticated.value = true;
    mockIsAuthenticating.value = false;
    mockPlaylistCount.value = 3;
    mockIsDark.value = false;
  });

  const mountComponent = (props?: { showPlaylist?: boolean }) =>
    mount(AppBarActions, { props });

  it('shows playlist button by default when authenticated and hides when showPlaylist is false', () => {
    const withPlaylist = mountComponent();
    expect(withPlaylist.find('[data-testid="playlist-nav-btn"]').exists()).toBe(true);

    const withoutPlaylist = mountComponent({ showPlaylist: false });
    expect(withoutPlaylist.find('[data-testid="playlist-nav-btn"]').exists()).toBe(false);
  });

  it('hides playlist button when not authenticated', () => {
    mockIsAuthenticated.value = false;
    const wrapper = mountComponent();
    expect(wrapper.find('[data-testid="playlist-nav-btn"]').exists()).toBe(false);
  });

  it('does not render UserAuth in the top app bar actions', () => {
    const wrapper = mountComponent();
    expect(wrapper.find('[data-testid="user-auth"]').exists()).toBe(false);
  });

  it('toggles theme when theme button is clicked', async () => {
    const wrapper = mountComponent();
    const toggleBtn = wrapper.find('[data-testid="theme-toggle-btn"]');

    expect(toggleBtn.findComponent({ name: 'VIcon' }).props('icon')).toBe('dark_mode');
    await toggleBtn.trigger('click');
    expect(mockToggleTheme).toHaveBeenCalledTimes(1);

    mockIsDark.value = true;
    await flushPromises();
    expect(toggleBtn.findComponent({ name: 'VIcon' }).props('icon')).toBe('light_mode');
  });
});

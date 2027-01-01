import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref } from 'vue';
import AppBarActions from './AppBarActions.vue';

const mockIsAuthenticated = ref(true);
const mockIsAuthenticating = ref(false);
const mockPlaylistCount = ref(3);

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

describe('AppBarActions.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthenticated.value = true;
    mockIsAuthenticating.value = false;
    mockPlaylistCount.value = 3;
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

  it('does not render UserAuth or theme toggle in the top app bar actions', () => {
    const wrapper = mountComponent();
    expect(wrapper.find('[data-testid="user-auth"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="theme-toggle-btn"]').exists()).toBe(false);
  });
});

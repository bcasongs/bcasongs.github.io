import { describe, it, expect, vi, beforeEach } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import UserAuth from './UserAuth.vue';
import { ref, computed } from 'vue';
import { useAuth } from '../composables/useAuth';
import { mountWithLayout, getSnackbarText } from '../test-utils';
import type { Mock } from 'vitest';

vi.mock('../composables/useAuth', () => ({
  useAuth: vi.fn()
}));

const mockSignInWithGoogle = vi.fn();
const mockLogout = vi.fn();

const setupUnauthenticated = () => {
  (useAuth as Mock).mockReturnValue({
    user: ref(null),
    isAuthenticated: computed(() => false),
    isAuthenticating: ref(false),
    initializeAuth: vi.fn(),
    signInWithGoogle: mockSignInWithGoogle,
    logout: mockLogout,
    loginError: ref('')
  });
};

const setupAuthenticated = (userOverrides: Record<string, unknown> = {}) => {
  const mockUser = {
    displayName: 'Test User',
    email: 'test@example.com',
    photoURL: 'http://example.com/photo.jpg',
    ...userOverrides
  };

  (useAuth as Mock).mockReturnValue({
    user: ref(mockUser),
    isAuthenticated: computed(() => true),
    isAuthenticating: ref(false),
    initializeAuth: vi.fn(),
    signInWithGoogle: mockSignInWithGoogle,
    logout: mockLogout,
    loginError: ref('')
  });

  return mockUser;
};

describe('UserAuth.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSignInWithGoogle.mockResolvedValue(undefined);
    mockLogout.mockResolvedValue(undefined);
  });

  it('shows login list item when user is not authenticated', async () => {
    setupUnauthenticated();

    const wrapper = mountWithLayout(UserAuth);
    await flushPromises();

    const loginBtn = wrapper.find('[data-testid="login-btn"]');
    expect(loginBtn.exists()).toBe(true);
    expect(loginBtn.text()).toContain('Autentificare');
    expect(wrapper.find('[data-testid="user-profile-section"]').exists()).toBe(false);
  });

  it('shows user profile and logout button when user is logged in', async () => {
    const mockUser = setupAuthenticated({ displayName: 'John Doe', email: 'john@example.com' });

    const wrapper = mountWithLayout(UserAuth);
    await flushPromises();

    expect(wrapper.find('[data-testid="login-btn"]').exists()).toBe(false);
    const profileItem = wrapper.find('[data-testid="user-profile-item"]');
    expect(profileItem.exists()).toBe(true);
    expect(profileItem.text()).toContain('John Doe');
    expect(profileItem.text()).toContain('john@example.com');

    const img = wrapper.findComponent({ name: 'VImg' });
    expect(img.exists()).toBe(true);
    expect(img.props('src')).toBe(mockUser.photoURL);

    expect(wrapper.find('[data-testid="logout-btn"]').exists()).toBe(true);
  });

  it('calls signInWithGoogle and emits action-complete when login item is clicked', async () => {
    setupUnauthenticated();

    const wrapper = mountWithLayout(UserAuth);
    await flushPromises();

    await wrapper.find('[data-testid="login-btn"]').trigger('click');
    await flushPromises();

    expect(mockSignInWithGoogle).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('action-complete')).toHaveLength(1);
  });

  it('shows error snackbar when login fails', async () => {
    const loginError = ref('');
    mockSignInWithGoogle.mockImplementation(async () => {
      loginError.value = 'Login Failed: Popup closed';
      throw new Error('Popup closed');
    });

    (useAuth as Mock).mockReturnValue({
      user: ref(null),
      isAuthenticated: computed(() => false),
      isAuthenticating: ref(false),
      initializeAuth: vi.fn(),
      signInWithGoogle: mockSignInWithGoogle,
      logout: mockLogout,
      loginError
    });

    const wrapper = mountWithLayout(UserAuth);
    await flushPromises();

    await wrapper.find('[data-testid="login-btn"]').trigger('click');
    await flushPromises();

    expect(getSnackbarText()).toContain('Login Failed');
    expect(getSnackbarText()).toContain('Popup closed');
    expect(wrapper.emitted('action-complete')).toBeUndefined();
  });

  it('shows error snackbar reactively when loginError is set after an OAuth redirect', async () => {
    const loginError = ref('Sesiunea de autentificare a expirat.');
    (useAuth as Mock).mockReturnValue({
      user: ref(null),
      isAuthenticated: computed(() => false),
      isAuthenticating: ref(false),
      initializeAuth: vi.fn(),
      signInWithGoogle: mockSignInWithGoogle,
      logout: mockLogout,
      loginError
    });

    mountWithLayout(UserAuth);
    await flushPromises();

    expect(getSnackbarText()).toContain('Sesiunea de autentificare a expirat.');
  });

  it('calls logout and emits action-complete when logout button is clicked', async () => {
    setupAuthenticated();

    const wrapper = mountWithLayout(UserAuth);
    await flushPromises();

    await wrapper.find('[data-testid="logout-btn"]').trigger('click');
    await flushPromises();

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('action-complete')).toHaveLength(1);
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockOnAuthStateChanged = vi.fn();
const mockSignOut = vi.fn();
const mockSignInWithPopup = vi.fn();
const mockSignInWithCredential = vi.fn();
const mockCredential = vi.fn((idToken: string) => ({ providerId: 'google.com', idToken }));
const mockDoc = vi.fn();
const mockGetDoc = vi.fn();
const mockStartGoogleOAuthRedirect = vi.fn();
const mockConsumeGoogleOAuthCallback = vi.fn();

let mockGoogleClientId: string | undefined;

vi.mock('../firebaseConfig', () => ({
  auth: { name: 'mock-auth' },
  db: { name: 'mock-db' },
  get googleClientId() {
    return mockGoogleClientId;
  }
}));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (...args: unknown[]) => mockOnAuthStateChanged(...args),
  signOut: (...args: unknown[]) => mockSignOut(...args),
  signInWithPopup: (...args: unknown[]) => mockSignInWithPopup(...args),
  signInWithCredential: (...args: unknown[]) => mockSignInWithCredential(...args),
  GoogleAuthProvider: Object.assign(vi.fn(), {
    credential: (idToken: string) => mockCredential(idToken)
  })
}));

vi.mock('firebase/firestore', () => ({
  doc: (...args: unknown[]) => mockDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args)
}));

vi.mock('../services/GoogleOAuthService', () => ({
  startGoogleOAuthRedirect: (...args: unknown[]) => mockStartGoogleOAuthRedirect(...args),
  consumeGoogleOAuthCallback: () => mockConsumeGoogleOAuthCallback()
}));

describe('useAuth composable', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    mockGoogleClientId = undefined;
    mockConsumeGoogleOAuthCallback.mockReturnValue({ status: 'none' });
    mockSignOut.mockResolvedValue(undefined);
    mockSignInWithPopup.mockResolvedValue(undefined);
    mockSignInWithCredential.mockResolvedValue(undefined);
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ allowedEmails: ['allowed@example.com'] })
    });
  });

  it('uses direct Google OAuth redirect when googleClientId is configured', async () => {
    mockGoogleClientId = 'client-123.apps.googleusercontent.com';
    const { useAuth } = await import('./useAuth');
    const { signInWithGoogle } = useAuth();

    await signInWithGoogle();

    expect(mockStartGoogleOAuthRedirect).toHaveBeenCalledWith(
      'client-123.apps.googleusercontent.com'
    );
    expect(mockSignInWithPopup).not.toHaveBeenCalled();
  });

  it('falls back to signInWithPopup when googleClientId is not configured', async () => {
    mockGoogleClientId = undefined;
    const { useAuth } = await import('./useAuth');
    const { signInWithGoogle } = useAuth();

    await signInWithGoogle();

    expect(mockSignInWithPopup).toHaveBeenCalledTimes(1);
    expect(mockStartGoogleOAuthRedirect).not.toHaveBeenCalled();
  });

  it('exchanges OAuth callback id_token with Firebase and holds authReady until signed in', async () => {
    mockConsumeGoogleOAuthCallback.mockReturnValue({
      status: 'success',
      idToken: 'fake-id-token',
      returnPath: '/song/42'
    });

    let authCallback: ((u: unknown) => Promise<void>) | undefined;
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      authCallback = cb;
    });

    let resolveCredential!: () => void;
    mockSignInWithCredential.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveCredential = resolve;
      })
    );

    const { useAuth } = await import('./useAuth');
    const { initializeAuth, authReady, isAuthenticated, isAuthenticating, consumeOAuthReturnPath } =
      useAuth();

    initializeAuth();

    expect(mockCredential).toHaveBeenCalledWith('fake-id-token');
    expect(mockSignInWithCredential).toHaveBeenCalledTimes(1);
    expect(consumeOAuthReturnPath()).toBe('/song/42');
    expect(consumeOAuthReturnPath()).toBeNull();

    // Initial null emission while credential exchange is in flight must not resolve authReady
    await authCallback?.(null);
    let readyResolved = false;
    authReady.then(() => {
      readyResolved = true;
    });
    await Promise.resolve();
    expect(readyResolved).toBe(false);
    expect(isAuthenticating.value).toBe(true);

    // Complete signInWithCredential and emit authenticated user
    resolveCredential();
    await authCallback?.({ email: 'allowed@example.com', displayName: 'Allowed User' });
    await authReady;

    expect(readyResolved).toBe(true);
    expect(isAuthenticated.value).toBe(true);
    expect(isAuthenticating.value).toBe(false);
  });

  it('sets loginError and resolves authReady when signInWithCredential fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockConsumeGoogleOAuthCallback.mockReturnValue({
      status: 'success',
      idToken: 'bad-token',
      returnPath: '/'
    });
    mockSignInWithCredential.mockRejectedValue(new Error('Invalid credential'));
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      cb(null);
    });

    const { useAuth } = await import('./useAuth');
    const { initializeAuth, authReady, loginError, isAuthenticated, isAuthenticating } = useAuth();

    initializeAuth();
    await authReady;

    expect(isAuthenticated.value).toBe(false);
    expect(isAuthenticating.value).toBe(false);
    expect(loginError.value).toContain('Invalid credential');
  });

  it('sets loginError when OAuth callback reports an error', async () => {
    mockConsumeGoogleOAuthCallback.mockReturnValue({
      status: 'error',
      message: 'Sesiunea de autentificare a expirat.',
      returnPath: '/'
    });
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      cb(null);
    });

    const { useAuth } = await import('./useAuth');
    const { initializeAuth, authReady, loginError } = useAuth();

    initializeAuth();
    await authReady;

    expect(loginError.value).toBe('Sesiunea de autentificare a expirat.');
  });

  it('denies non-whitelisted user, sets loginError, and resolves authReady', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      cb({ email: 'stranger@example.com' });
    });

    const { useAuth } = await import('./useAuth');
    const { initializeAuth, authReady, isAuthenticated, isAuthenticating, loginError } = useAuth();

    initializeAuth();
    await authReady;

    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(isAuthenticated.value).toBe(false);
    expect(isAuthenticating.value).toBe(false);
    expect(loginError.value).toContain('Acces refuzat');
  });
});

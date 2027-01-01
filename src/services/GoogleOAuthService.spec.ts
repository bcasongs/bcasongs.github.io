import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  sanitizeReturnPath,
  decodeJwtPayload,
  buildGoogleOAuthUrl,
  startGoogleOAuthRedirect,
  consumeGoogleOAuthCallback
} from './GoogleOAuthService';

function createFakeJwt(payload: Record<string, unknown>): string {
  const encodeBase64Url = (obj: Record<string, unknown>) => {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  return `${encodeBase64Url({ alg: 'RS256', typ: 'JWT' })}.${encodeBase64Url(payload)}.signature`;
}

describe('GoogleOAuthService', () => {
  const originalLocation = window.location;

  const setMockLocation = (url: string) => {
    const parsed = new URL(url);
    const assign = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        origin: parsed.origin,
        pathname: parsed.pathname,
        search: parsed.search,
        hash: parsed.hash,
        href: parsed.href,
        assign
      }
    });
    return { assign };
  };

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.restoreAllMocks();
    setMockLocation('https://bcasongs.github.io/');
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation
    });
  });

  describe('sanitizeReturnPath', () => {
    it('keeps safe relative paths with query parameters', () => {
      expect(sanitizeReturnPath('/song/abc?key=G')).toBe('/song/abc?key=G');
      expect(sanitizeReturnPath('/plan/2026')).toBe('/plan/2026');
    });

    it('rejects protocol-relative, external, or malformed paths', () => {
      expect(sanitizeReturnPath(undefined)).toBe('/');
      expect(sanitizeReturnPath('')).toBe('/');
      expect(sanitizeReturnPath('//evil.com')).toBe('/');
      expect(sanitizeReturnPath('https://evil.com')).toBe('/');
      expect(sanitizeReturnPath('/\\evil.com')).toBe('/');
    });
  });

  describe('decodeJwtPayload', () => {
    it('decodes a valid base64url JWT payload including UTF-8 characters', () => {
      const token = createFakeJwt({ nonce: 'abc123', name: 'Ștefan' });
      expect(decodeJwtPayload(token)).toEqual({ nonce: 'abc123', name: 'Ștefan' });
    });

    it('returns null for malformed tokens', () => {
      expect(decodeJwtPayload('not-a-jwt')).toBeNull();
      expect(decodeJwtPayload('a.!!!invalid!!!.c')).toBeNull();
    });
  });

  describe('startGoogleOAuthRedirect', () => {
    it('stores pending auth state in localStorage and redirects to Google OAuth', () => {
      const { assign } = setMockLocation('https://bcasongs.github.io/song/123?k=D');

      startGoogleOAuthRedirect('test-client-id.apps.googleusercontent.com');

      const storedRaw = window.localStorage.getItem('bcasongs:google-oauth-pending');
      expect(storedRaw).toBeTruthy();
      const stored = JSON.parse(storedRaw!);
      expect(stored.state).toMatch(/^[0-9a-f]{48}$/);
      expect(stored.nonce).toMatch(/^[0-9a-f]{48}$/);
      expect(stored.returnPath).toBe('/song/123?k=D');

      expect(assign).toHaveBeenCalledTimes(1);
      const redirectedUrl = new URL(assign.mock.calls[0]![0] as string);
      expect(redirectedUrl.origin + redirectedUrl.pathname).toBe(
        'https://accounts.google.com/o/oauth2/v2/auth'
      );
      expect(redirectedUrl.searchParams.get('client_id')).toBe(
        'test-client-id.apps.googleusercontent.com'
      );
      expect(redirectedUrl.searchParams.get('redirect_uri')).toBe('https://bcasongs.github.io/');
      expect(redirectedUrl.searchParams.get('response_type')).toBe('id_token');
      expect(redirectedUrl.searchParams.get('scope')).toBe('openid email profile');
      expect(redirectedUrl.searchParams.get('state')).toBe(stored.state);
      expect(redirectedUrl.searchParams.get('nonce')).toBe(stored.nonce);
      expect(redirectedUrl.searchParams.get('prompt')).toBe('select_account');
    });

    it('falls back to sessionStorage when localStorage throws', () => {
      const { assign } = setMockLocation('https://bcasongs.github.io/plan');
      const spy = vi.spyOn(window.localStorage, 'setItem').mockImplementationOnce(() => {
        throw new Error('QuotaExceededError');
      });

      try {
        startGoogleOAuthRedirect('test-client-id');
      } finally {
        spy.mockRestore();
      }

      const stored = window.sessionStorage.getItem('bcasongs:google-oauth-pending');
      expect(stored).toContain('/plan');
      expect(assign).toHaveBeenCalledTimes(1);
    });
  });

  describe('buildGoogleOAuthUrl', () => {
    it('builds the expected OAuth URL', () => {
      const url = new URL(buildGoogleOAuthUrl('cid', 'st', 'nn'));
      expect(url.searchParams.get('client_id')).toBe('cid');
      expect(url.searchParams.get('state')).toBe('st');
      expect(url.searchParams.get('nonce')).toBe('nn');
    });
  });

  describe('consumeGoogleOAuthCallback', () => {
    it('returns status none when there is no OAuth hash', () => {
      setMockLocation('https://bcasongs.github.io/song/1#verse-2');
      expect(consumeGoogleOAuthCallback()).toEqual({ status: 'none' });
    });

    it('validates state and nonce, clears URL hash, and consumes pending auth', () => {
      const replaceStateSpy = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      const idToken = createFakeJwt({ nonce: 'expected-nonce', email: 'user@example.com' });

      window.localStorage.setItem(
        'bcasongs:google-oauth-pending',
        JSON.stringify({
          state: 'expected-state',
          nonce: 'expected-nonce',
          returnPath: '/song/42',
          createdAt: Date.now()
        })
      );

      setMockLocation(
        `https://bcasongs.github.io/#state=expected-state&id_token=${encodeURIComponent(idToken)}`
      );

      const result = consumeGoogleOAuthCallback();

      expect(result).toEqual({
        status: 'success',
        idToken,
        returnPath: '/song/42'
      });
      expect(replaceStateSpy).toHaveBeenCalledWith(null, '', '/');
      expect(window.localStorage.getItem('bcasongs:google-oauth-pending')).toBeNull();
    });

    it('returns cancelled when Google returns access_denied', () => {
      vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      window.localStorage.setItem(
        'bcasongs:google-oauth-pending',
        JSON.stringify({
          state: 's',
          nonce: 'n',
          returnPath: '/plan',
          createdAt: Date.now()
        })
      );
      setMockLocation('https://bcasongs.github.io/#error=access_denied&state=s');

      expect(consumeGoogleOAuthCallback()).toEqual({
        status: 'cancelled',
        returnPath: '/plan'
      });
    });

    it('returns error when Google returns another OAuth error', () => {
      vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      setMockLocation(
        'https://bcasongs.github.io/#error=server_error&error_description=Temporary+failure'
      );

      expect(consumeGoogleOAuthCallback()).toEqual({
        status: 'error',
        message: 'Temporary failure',
        returnPath: '/'
      });
    });

    it('returns error when pending state is missing', () => {
      vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      const idToken = createFakeJwt({ nonce: 'n' });
      setMockLocation(`https://bcasongs.github.io/#state=s&id_token=${idToken}`);

      const result = consumeGoogleOAuthCallback();
      expect(result.status).toBe('error');
    });

    it('returns error when pending state is expired', () => {
      vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      const idToken = createFakeJwt({ nonce: 'n' });
      window.localStorage.setItem(
        'bcasongs:google-oauth-pending',
        JSON.stringify({
          state: 's',
          nonce: 'n',
          returnPath: '/',
          createdAt: Date.now() - 11 * 60 * 1000
        })
      );
      setMockLocation(`https://bcasongs.github.io/#state=s&id_token=${idToken}`);

      const result = consumeGoogleOAuthCallback();
      expect(result.status).toBe('error');
    });

    it('returns error when state does not match', () => {
      vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      const idToken = createFakeJwt({ nonce: 'n' });
      window.localStorage.setItem(
        'bcasongs:google-oauth-pending',
        JSON.stringify({
          state: 'expected',
          nonce: 'n',
          returnPath: '/',
          createdAt: Date.now()
        })
      );
      setMockLocation(`https://bcasongs.github.io/#state=wrong&id_token=${idToken}`);

      const result = consumeGoogleOAuthCallback();
      expect(result.status).toBe('error');
    });

    it('returns error when nonce inside JWT does not match', () => {
      vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
      const idToken = createFakeJwt({ nonce: 'wrong-nonce' });
      window.localStorage.setItem(
        'bcasongs:google-oauth-pending',
        JSON.stringify({
          state: 'expected',
          nonce: 'expected-nonce',
          returnPath: '/',
          createdAt: Date.now()
        })
      );
      setMockLocation(`https://bcasongs.github.io/#state=expected&id_token=${idToken}`);

      const result = consumeGoogleOAuthCallback();
      expect(result.status).toBe('error');
    });
  });
});

const PENDING_AUTH_STORAGE_KEY = 'bcasongs:google-oauth-pending';
const PENDING_AUTH_TTL_MS = 10 * 60 * 1000; // 10 minutes
const GOOGLE_OAUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';

export interface PendingGoogleAuth {
  state: string;
  nonce: string;
  returnPath: string;
  createdAt: number;
}

export type GoogleOAuthCallbackResult =
  | { status: 'none' }
  | { status: 'success'; idToken: string; returnPath: string }
  | { status: 'cancelled'; returnPath: string }
  | { status: 'error'; message: string; returnPath: string };

function generateRandomToken(byteLength = 24): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function sanitizeReturnPath(path: string | undefined): string {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    return '/';
  }
  return path;
}

export function getGoogleOAuthRedirectUri(): string {
  const basePath = import.meta.env.BASE_URL || '/';
  return new URL(basePath, window.location.origin).toString();
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function savePendingAuth(pending: PendingGoogleAuth): void {
  const serialized = JSON.stringify(pending);
  try {
    window.localStorage.setItem(PENDING_AUTH_STORAGE_KEY, serialized);
  } catch {
    try {
      window.sessionStorage.setItem(PENDING_AUTH_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage errors; callback validation will report an expired/missing session
    }
  }
}

function consumePendingAuth(): PendingGoogleAuth | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PENDING_AUTH_STORAGE_KEY);
    window.localStorage.removeItem(PENDING_AUTH_STORAGE_KEY);
  } catch {
    // Fallback to sessionStorage below
  }

  try {
    if (!raw) {
      raw = window.sessionStorage.getItem(PENDING_AUTH_STORAGE_KEY);
    }
    window.sessionStorage.removeItem(PENDING_AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage access failures
  }

  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PendingGoogleAuth>;
    if (
      typeof parsed.state === 'string' &&
      typeof parsed.nonce === 'string' &&
      typeof parsed.returnPath === 'string' &&
      typeof parsed.createdAt === 'number'
    ) {
      return {
        state: parsed.state,
        nonce: parsed.nonce,
        returnPath: sanitizeReturnPath(parsed.returnPath),
        createdAt: parsed.createdAt
      };
    }
  } catch {
    // Malformed stored entry
  }

  return null;
}

export function buildGoogleOAuthUrl(clientId: string, state: string, nonce: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGoogleOAuthRedirectUri(),
    response_type: 'id_token',
    scope: 'openid email profile',
    nonce,
    state,
    prompt: 'select_account'
  });

  return `${GOOGLE_OAUTH_ENDPOINT}?${params.toString()}`;
}

export function startGoogleOAuthRedirect(clientId: string): void {
  const state = generateRandomToken();
  const nonce = generateRandomToken();
  const returnPath = sanitizeReturnPath(window.location.pathname + window.location.search);

  savePendingAuth({
    state,
    nonce,
    returnPath,
    createdAt: Date.now()
  });

  const authUrl = buildGoogleOAuthUrl(clientId, state, nonce);
  window.location.assign(authUrl);
}

export function consumeGoogleOAuthCallback(): GoogleOAuthCallbackResult {
  if (typeof window === 'undefined') {
    return { status: 'none' };
  }

  const hash = window.location.hash;
  if (!hash || !hash.startsWith('#')) {
    return { status: 'none' };
  }

  const params = new URLSearchParams(hash.slice(1));
  if (!params.has('id_token') && !params.has('error')) {
    return { status: 'none' };
  }

  const pending = consumePendingAuth();
  const returnPath = sanitizeReturnPath(pending?.returnPath);

  // Immediately strip sensitive OAuth hash params from the address bar and history
  const cleanUrl = window.location.pathname + window.location.search;
  window.history.replaceState(null, '', cleanUrl || '/');

  const oauthError = params.get('error');
  if (oauthError) {
    if (oauthError === 'access_denied') {
      return { status: 'cancelled', returnPath };
    }
    return {
      status: 'error',
      message: params.get('error_description') || oauthError,
      returnPath
    };
  }

  if (!pending) {
    return {
      status: 'error',
      message: 'Sesiunea de autentificare a expirat. Încearcă din nou.',
      returnPath: '/'
    };
  }

  if (Date.now() - pending.createdAt > PENDING_AUTH_TTL_MS) {
    return {
      status: 'error',
      message: 'Sesiunea de autentificare a expirat. Încearcă din nou.',
      returnPath
    };
  }

  const returnedState = params.get('state');
  if (!returnedState || returnedState !== pending.state) {
    return {
      status: 'error',
      message: 'Starea de autentificare nu corespunde. Încearcă din nou.',
      returnPath
    };
  }

  const idToken = params.get('id_token');
  const payload = idToken ? decodeJwtPayload(idToken) : null;
  if (!idToken || !payload || payload.nonce !== pending.nonce) {
    return {
      status: 'error',
      message: 'Tokenul de autentificare este invalid. Încearcă din nou.',
      returnPath
    };
  }

  return {
    status: 'success',
    idToken,
    returnPath
  };
}

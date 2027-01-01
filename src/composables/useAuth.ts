import { ref, computed } from 'vue';
import { auth, db, googleClientId } from '../firebaseConfig';
import {
    onAuthStateChanged,
    signOut,
    signInWithPopup,
    signInWithCredential,
    GoogleAuthProvider
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
    consumeGoogleOAuthCallback,
    startGoogleOAuthRedirect
} from '../services/GoogleOAuthService';

interface FirebaseError extends Error {
    code?: string
}

const user = ref<User | null>(null);
const isAuthenticating = ref(true);
let _initialized = false;
let _pendingCredentialExchange = false;
let _oauthReturnPath: string | null = null;
let _resolveAuthReady: () => void;
const authReady = new Promise<void>((resolve) => {
    _resolveAuthReady = resolve;
});

const loginError = ref('');
const isAuthenticated = computed(() => !!user.value);
const googleProvider = new GoogleAuthProvider();

function initializeAuth(): void {
    if (_initialized) return;
    _initialized = true;

    const oauthResult = consumeGoogleOAuthCallback();
    if (oauthResult.status !== 'none') {
        _oauthReturnPath = oauthResult.returnPath;
    }

    if (oauthResult.status === 'error') {
        loginError.value = oauthResult.message;
    } else if (oauthResult.status === 'success') {
        _pendingCredentialExchange = true;
        const credential = GoogleAuthProvider.credential(oauthResult.idToken);
        signInWithCredential(auth, credential)
            .then(() => {
                _pendingCredentialExchange = false;
            })
            .catch((error) => {
                console.error('Login Failed', error);
                loginError.value = 'Login Failed: ' + (error as Error).message;
                _pendingCredentialExchange = false;
                user.value = null;
                isAuthenticating.value = false;
                _resolveAuthReady();
            });
    }

    onAuthStateChanged(auth, async (currentUser) => {
        if (!currentUser && _pendingCredentialExchange) {
            return;
        }

        if (currentUser) {
            _pendingCredentialExchange = false;
            try {
                const settingsRef = doc(db, 'settings', 'auth');
                const settingsSnap = await getDoc(settingsRef);

                if (settingsSnap.exists()) {
                    const allowedEmails: string[] = settingsSnap.data().allowedEmails || [];
                    if (!allowedEmails.includes(currentUser.email || '')) {
                        console.error('Access Denied: User not in whitelist');
                        loginError.value = 'Acces refuzat: contul nu este autorizat.';
                        await signOut(auth);
                        user.value = null;
                        isAuthenticating.value = false;
                        _resolveAuthReady();
                        return;
                    }
                }
            } catch (e) {
                if ((e as FirebaseError).code === 'permission-denied') {
                    console.error('Access Denied: Permission error checking whitelist');
                    loginError.value = 'Acces refuzat: contul nu este autorizat.';
                } else {
                    console.error('Error checking auth whitelist:', e);
                    loginError.value = 'Eroare la verificarea accesului.';
                }
                // Fail-closed: if we can't verify the whitelist, don't authenticate
                await signOut(auth);
                user.value = null;
                isAuthenticating.value = false;
                _resolveAuthReady();
                return;
            }
        }

        user.value = currentUser;
        isAuthenticating.value = false;
        _resolveAuthReady();
    });
}

function consumeOAuthReturnPath(): string | null {
    const path = _oauthReturnPath;
    _oauthReturnPath = null;
    return path;
}

async function signInWithGoogle(): Promise<void> {
    loginError.value = '';
    if (googleClientId) {
        startGoogleOAuthRedirect(googleClientId);
        return;
    }

    try {
        await signInWithPopup(auth, googleProvider);
    } catch (error) {
        console.error('Login Failed', error);
        loginError.value = 'Login Failed: ' + (error as Error).message;
        throw error;
    }
}

async function logout(): Promise<void> {
    try {
        await signOut(auth);
    } catch (error) {
        console.error('Logout Failed', error);
        throw error;
    }
}

export function useAuth() {
    return {
        user,
        isAuthenticated,
        isAuthenticating,
        initializeAuth,
        consumeOAuthReturnPath,
        authReady,
        signInWithGoogle,
        logout,
        loginError
    };
}

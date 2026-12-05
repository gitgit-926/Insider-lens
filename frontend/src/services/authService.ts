/**
 * Isolated authentication service abstraction for InsiderLens.
 *
 * Current implementation manages a temporary client-side session so analysts
 * can authenticate through the enterprise UI flow before Supabase Authentication
 * is provisioned in Phase 2. Replace internals of signIn / signOut / getSession
 * with Supabase Auth calls without modifying UI components.
 */

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  roleLabel: string;
  provider: 'local-session' | 'supabase';
}

export interface SignInCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  error?: string;
}

const SESSION_STORAGE_KEY = 'insiderlens_session_v1';

function deriveDisplayName(email: string): string {
  const localPart = email.split('@')[0] || 'Analyst';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
}

function readPersistedSession(): AuthUser | null {
  try {
    const rawLocal = window.localStorage.getItem(SESSION_STORAGE_KEY);
    const rawSession = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    const raw = rawLocal ?? rawSession;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed || typeof parsed.email !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export const authService = {
  isExternalAuthConfigured(): boolean {
    return false;
  },

  getCurrentSession(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    return readPersistedSession();
  },

  async signIn(credentials: SignInCredentials): Promise<AuthResult> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      return { success: false, error: 'Please enter your organisational email address.' };
    }
    if (!emailRegex.test(email)) {
      return { success: false, error: 'Enter a valid email address format (e.g., analyst@organisation.org).' };
    }
    if (!password) {
      return { success: false, error: 'Please enter your password.' };
    }
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    const user: AuthUser = {
      id: 'ANALYST-01',
      email,
      displayName: deriveDisplayName(email),
      roleLabel: 'Security Operations Analyst',
      provider: 'local-session',
    };

    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      const targetStorage = credentials.rememberMe ? window.localStorage : window.sessionStorage;
      targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Storage unavailable in restricted browser context; keep in-memory state.
    }

    return { success: true, user };
  },

  async signOut(): Promise<void> {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failures.
    }
  },
};

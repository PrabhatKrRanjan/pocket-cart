import type { CountryCode, CurrencyCode } from '@/config/currencies';
import type { UserRole } from '@/constants/domain';

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  district?: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  country?: CountryCode;
  currency?: CurrencyCode;
  phone: string;
  avatarUrl: string;
  addresses: Address[];
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
}

const STORAGE_KEY = 'pocketcart_auth_v1';

export function loadSession(): AuthState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw) as Partial<AuthState>;
    if (typeof parsed.token === 'string' && parsed.user) {
      return { token: parsed.token, user: parsed.user };
    }
  } catch {
    // Ignore storage read errors
  }
  return { token: null, user: null };
}

export function saveSession(state: AuthState): void {
  try {
    if (!state.token || !state.user) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

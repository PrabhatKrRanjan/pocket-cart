import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  detectDefaultCountry,
  getCountryMeta,
  type CountryCode,
  type CurrencyCode,
} from '@/config/currencies';
import { setActiveCurrency } from '@/utils/format';

export interface PreferencesState {
  country: CountryCode;
  currency: CurrencyCode;
}

const STORAGE_KEY = 'pocketcart_locale_v1';

function loadPreferences(): PreferencesState {
  if (typeof window === 'undefined') {
    setActiveCurrency('INR');
    return { country: 'IN', currency: 'INR' };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PreferencesState>;
      const meta = getCountryMeta(parsed.country);
      setActiveCurrency(meta.currency);
      return { country: meta.code, currency: meta.currency };
    }
  } catch {
    // Ignore storage read errors
  }
  const detected = getCountryMeta(detectDefaultCountry());
  setActiveCurrency(detected.currency);
  return { country: detected.code, currency: detected.currency };
}

export function savePreferences(state: PreferencesState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

const initialState: PreferencesState = loadPreferences();

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setLocaleByCountry(state, action: PayloadAction<CountryCode>) {
      const meta = getCountryMeta(action.payload);
      state.country = meta.code;
      state.currency = meta.currency;
      setActiveCurrency(meta.currency);
    },
  },
});

export const { setLocaleByCountry } = preferencesSlice.actions;
export default preferencesSlice.reducer;

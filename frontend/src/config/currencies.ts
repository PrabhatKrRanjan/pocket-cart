export const SUPPORTED_COUNTRIES = [
  { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', locale: 'en-IN', rateFromUsd: 92.87 },
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', locale: 'en-US', rateFromUsd: 1 },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', locale: 'en-GB', rateFromUsd: 0.79 },
  { code: 'EU', name: 'European Union', currency: 'EUR', symbol: '€', locale: 'de-DE', rateFromUsd: 0.92 },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', symbol: 'AED ', locale: 'en-AE', rateFromUsd: 3.67 },
  { code: 'SG', name: 'Singapore', currency: 'SGD', symbol: 'S$', locale: 'en-SG', rateFromUsd: 1.34 },
  { code: 'CA', name: 'Canada', currency: 'CAD', symbol: 'CA$', locale: 'en-CA', rateFromUsd: 1.36 },
  { code: 'AU', name: 'Australia', currency: 'AUD', symbol: 'A$', locale: 'en-AU', rateFromUsd: 1.52 },
  { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', locale: 'ja-JP', rateFromUsd: 155 },
] as const;

export type CountryCode = (typeof SUPPORTED_COUNTRIES)[number]['code'];
export type CurrencyCode = (typeof SUPPORTED_COUNTRIES)[number]['currency'];

export interface CountryMeta {
  readonly code: CountryCode;
  readonly name: string;
  readonly currency: CurrencyCode;
  readonly symbol: string;
  readonly locale: string;
  readonly rateFromUsd: number;
}

const BY_CURRENCY: Record<CurrencyCode, CountryMeta> = SUPPORTED_COUNTRIES.reduce(
  (acc, item) => {
    acc[item.currency] = item;
    return acc;
  },
  {} as Record<CurrencyCode, CountryMeta>,
);

const BY_COUNTRY: Record<CountryCode, CountryMeta> = SUPPORTED_COUNTRIES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<CountryCode, CountryMeta>,
);

export function getCountryMeta(country: string | undefined): CountryMeta {
  if (country && country.toUpperCase() in BY_COUNTRY) {
    return BY_COUNTRY[country.toUpperCase() as CountryCode];
  }
  return BY_COUNTRY.IN;
}

export function getCurrencyMeta(currency: string | undefined): CountryMeta {
  if (currency && currency.toUpperCase() in BY_CURRENCY) {
    return BY_CURRENCY[currency.toUpperCase() as CurrencyCode];
  }
  return BY_CURRENCY.INR;
}

export function detectDefaultCountry(): CountryCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return 'IN';
    const lang = (navigator.language ?? '').toUpperCase();
    if (lang.endsWith('-IN')) return 'IN';
    if (lang.endsWith('-GB')) return 'GB';
    if (lang.endsWith('-US')) return 'US';
    if (lang.endsWith('-CA')) return 'CA';
    if (lang.endsWith('-AU')) return 'AU';
    if (lang.endsWith('-SG')) return 'SG';
    if (lang.endsWith('-JP')) return 'JP';
    if (lang.endsWith('-AE')) return 'AE';
  } catch {
    // Fallback to India
  }
  return 'IN';
}

export const COUNTRY_SELECT_OPTIONS = SUPPORTED_COUNTRIES.map((c) => {
  const sym = c.symbol.trim();
  const unitLabel = sym === c.currency ? c.currency : `${sym} ${c.currency}`;
  return {
    value: c.code,
    label: `${c.name} (${unitLabel})`,
  };
});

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

export const COUNTRY_CODES = SUPPORTED_COUNTRIES.map((c) => c.code) as [CountryCode, ...CountryCode[]];
export const CURRENCY_CODES = SUPPORTED_COUNTRIES.map((c) => c.currency) as [CurrencyCode, ...CurrencyCode[]];

export function currencyForCountry(countryCode: string): CurrencyCode {
  const match = SUPPORTED_COUNTRIES.find((c) => c.code === countryCode.toUpperCase());
  return match?.currency ?? 'INR';
}

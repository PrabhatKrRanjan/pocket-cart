export interface PincodeLookupResult {
  postalCode: string;
  country: string;
  countryCode: string;
  state: string;
  district: string;
  city: string;
  localities: string[];
  source: 'india-post' | 'zippopotam';
}

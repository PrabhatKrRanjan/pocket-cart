import { BadRequestError, NotFoundError } from '../../utils/AppError.js';
import { fetchJsonWithTimeout } from '../../utils/http.js';
import type { PincodeLookupResult } from './location.types.js';

interface IndiaPostOffice {
  Name?: string;
  District?: string;
  State?: string;
  Country?: string;
}

interface IndiaPostalResponse {
  Status?: string;
  PostOffice?: IndiaPostOffice[] | null;
}

interface ZippopotamResponse {
  country?: string;
  'country abbreviation'?: string;
  places?: Array<{ 'place name'?: string; state?: string }>;
}

export class LocationService {
  async lookupPincode(code: string, countryCode: string): Promise<PincodeLookupResult> {
    const cleanCode = code.trim();
    const cc = countryCode.trim().toUpperCase();

    if (cc === 'IN') {
      if (!/^\d{6}$/.test(cleanCode)) {
        throw new BadRequestError('Enter a valid 6-digit Indian PIN code.');
      }
      const res = await fetchJsonWithTimeout<IndiaPostalResponse[]>(
        `https://api.postalpincode.in/pincode/${encodeURIComponent(cleanCode)}`,
        6_000,
      );
      if (!res.ok || !res.data) {
        throw new BadRequestError('PIN code service is temporarily unavailable.');
      }
      const entry = res.data[0];
      if (!entry || entry.Status !== 'Success' || !entry.PostOffice?.length) {
        throw new NotFoundError(`PIN code ${cleanCode}`);
      }
      const first = entry.PostOffice[0]!;
      const district = first.District?.trim() ?? '';
      return {
        postalCode: cleanCode,
        country: first.Country?.trim() || 'India',
        countryCode: 'IN',
        state: first.State?.trim() ?? '',
        district,
        city: district,
        localities: Array.from(
          new Set(entry.PostOffice.map((p) => p.Name?.trim()).filter((n): n is string => Boolean(n))),
        ).slice(0, 12),
        source: 'india-post',
      };
    }

    const zipCountry = cc === 'GB' ? 'gb' : cc === 'EU' ? 'de' : cc.toLowerCase();
    const res = await fetchJsonWithTimeout<ZippopotamResponse>(
      `https://api.zippopotam.us/${encodeURIComponent(zipCountry)}/${encodeURIComponent(cleanCode)}`,
      6_000,
    );
    if (res.status === 404) throw new NotFoundError(`Postal code ${cleanCode}`);
    if (!res.ok || !res.data?.places?.length) {
      throw new BadRequestError('Postal code lookup is temporarily unavailable.');
    }
    const first = res.data.places[0]!;
    const place = first['place name']?.trim() ?? '';
    return {
      postalCode: cleanCode,
      country: res.data.country?.trim() || cc,
      countryCode: res.data['country abbreviation']?.trim() || cc,
      state: first.state?.trim() ?? '',
      district: place,
      city: place,
      localities: Array.from(
        new Set(res.data.places.map((p) => p['place name']?.trim()).filter((n): n is string => Boolean(n))),
      ).slice(0, 12),
      source: 'zippopotam',
    };
  }
}

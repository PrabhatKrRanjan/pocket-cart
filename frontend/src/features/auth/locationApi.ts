import { API_PATHS } from '@/utils/apiPaths';
import { api, type ApiEnvelope } from '@/services/api';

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

export const locationApi = api.injectEndpoints({
  endpoints: (build) => ({
    lookupPincode: build.query<
      ApiEnvelope<PincodeLookupResult>,
      { code: string; country: string }
    >({
      query: ({ code, country }) => API_PATHS.LOCATION.PINCODE(code, country),
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useLazyLookupPincodeQuery } = locationApi;

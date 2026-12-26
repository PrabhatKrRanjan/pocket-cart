import { useEffect, useState } from 'react';
import { useLazyLookupPincodeQuery, type PincodeLookupResult } from '@/features/auth/locationApi';
import { useDebounce } from './useDebounce';

export function usePincodeLookup(
  postalCode: string,
  countryCode: string,
  onResolved: (info: PincodeLookupResult) => void,
) {
  const [localities, setLocalities] = useState<string[]>([]);
  const [lookupNote, setLookupNote] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [triggerLookup, { isFetching }] = useLazyLookupPincodeQuery();
  const debouncedPin = useDebounce(postalCode.trim(), 350);

  useEffect(() => {
    const valid =
      (countryCode === 'IN' && /^\d{6}$/.test(debouncedPin)) ||
      (countryCode !== 'IN' && debouncedPin.length >= 4 && debouncedPin.length <= 10);

    if (!valid) {
      setLocalities([]);
      setLookupNote(null);
      return;
    }

    let cancelled = false;
    void triggerLookup({ code: debouncedPin, country: countryCode })
      .unwrap()
      .then((res) => {
        if (cancelled) return;
        const info = res.data;
        setLocalities(info.localities);
        setLookupNote({
          tone: 'ok',
          text: `Auto-filled from ${info.source === 'india-post' ? 'India Post' : 'Postal Directory'}: ${info.district || info.city}, ${info.state}`,
        });
        onResolved(info);
      })
      .catch(() => {
        if (cancelled) return;
        setLocalities([]);
        setLookupNote({
          tone: 'err',
          text: `Could not auto-fill "${debouncedPin}". You can enter address details manually.`,
        });
      });

    return () => {
      cancelled = true;
    };
    // Trigger lookup only when debounced PIN or country changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedPin, countryCode, triggerLookup]);

  const resetLookup = () => {
    setLocalities([]);
    setLookupNote(null);
  };

  return { localities, lookupNote, isLookingUp: isFetching, resetLookup };
}

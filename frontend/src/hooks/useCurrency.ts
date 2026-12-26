import { useAppSelector } from '@/app/hooks';
import { formatMoney as baseFormatMoney } from '@/utils/format';

export function useCurrency() {
  const currency = useAppSelector((s) => s.preferences.currency);
  const country = useAppSelector((s) => s.preferences.country);
  return {
    currency,
    country,
    formatMoney: (usdCents: number) => baseFormatMoney(usdCents, currency),
  };
}

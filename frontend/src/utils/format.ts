import { getCurrencyMeta, type CurrencyCode } from '@/config/currencies';

let activeCurrency: CurrencyCode = 'INR';

export function setActiveCurrency(currency: CurrencyCode): void {
  activeCurrency = currency;
}

export function getActiveCurrency(): CurrencyCode {
  return activeCurrency;
}

export function formatMoney(usdCents: number, currency: CurrencyCode = activeCurrency): string {
  const meta = getCurrencyMeta(currency);
  const converted = (usdCents / 100) * meta.rateFromUsd;
  const isZeroDecimal = currency === 'INR' || currency === 'JPY';
  const rounded = isZeroDecimal ? Math.round(converted) : converted;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.currency,
    minimumFractionDigits: isZeroDecimal || rounded % 1 === 0 ? 0 : 2,
    maximumFractionDigits: isZeroDecimal ? 0 : 2,
  }).format(rounded);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function etaDateLabel(daysFromNow: number): string {
  const target = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(target);
}

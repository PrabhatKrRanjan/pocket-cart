export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function calcDiscountPercent(priceCents: number, mrpCents: number): number {
  if (mrpCents <= 0 || priceCents >= mrpCents) return 0;
  return Math.round(((mrpCents - priceCents) / mrpCents) * 100);
}

export function toCents(amount: number): number {
  return Math.max(0, Math.round(amount * 100));
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(10000 + Math.random() * 89999));
  return `PKT-${year}-${suffix}`;
}

export function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let body = '';
  for (let i = 0; i < 10; i += 1) {
    body += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PCX${body}`;
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 8_000,
): Promise<{ status: number; ok: boolean; data: T | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return { status: res.status, ok: false, data: null };
    const data = (await res.json()) as T;
    return { status: res.status, ok: true, data };
  } finally {
    clearTimeout(timer);
  }
}

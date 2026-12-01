export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string | undefined,
    public body: unknown,
  ) {
    super(`HTTP ${status}${code ? ` ${code}` : ""}`);
  }
}

type Options = RequestInit & { timeoutMs?: number };

export async function fetchJson<T>(
  url: string,
  { timeoutMs = 10_000, signal, ...init }: Options = {},
): Promise<T> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const response = await fetch(url, {
    ...init,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new HttpError(response.status, (body as { code?: string } | null)?.code, body);
  }
  return body as T;
}

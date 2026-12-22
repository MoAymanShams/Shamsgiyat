const utf8Encoder = new TextEncoder();

/** Returns the true UTF-8 byte length (important for Arabic / multi-byte text). */
export function getUtf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength;
}

/** Wraps fetch with an AbortController timeout so slow upstreams never hang serverless handlers or forms. */
export async function fetchWithTimeout(
  input: string | URL | Request,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, {
      ...init,
      signal: init.signal ?? controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export function isAbortError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === "AbortError" || err.name === "TimeoutError")
  );
}

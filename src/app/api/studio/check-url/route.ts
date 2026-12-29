import dns from "node:dns/promises";
import net from "node:net";

const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 8000;

function isPrivateIp(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) {
    const parts = address.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }

  if (family === 6) {
    const normalized = address.toLowerCase();
    if (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe80:") ||
      normalized.startsWith("ff")
    ) {
      return true;
    }
    if (normalized.startsWith("::ffff:")) {
      return isPrivateIp(normalized.slice("::ffff:".length));
    }
    return false;
  }

  return true;
}

async function assertPublicHttpUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("INVALID_URL");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("UNSUPPORTED_PROTOCOL");
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("BLOCKED_HOST");
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) throw new Error("BLOCKED_HOST");
    return parsed;
  }

  let records: { address: string }[];
  try {
    records = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error("DNS_FAILED");
  }

  if (!records.length || records.some((r) => isPrivateIp(r.address))) {
    throw new Error("BLOCKED_HOST");
  }

  return parsed;
}

async function probeUrl(initialUrl: string): Promise<Response> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const safeUrl = await assertPublicHttpUrl(currentUrl);
    const baseHeaders = {
      "User-Agent": "ShamsStudio-LinkChecker/1.0 (+local-studio)",
      Accept: "*/*",
    };

    let res = await fetch(safeUrl.toString(), {
      method: "HEAD",
      redirect: "manual",
      headers: baseHeaders,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (res.status === 405 || res.status === 403 || res.status === 501) {
      res = await fetch(safeUrl.toString(), {
        method: "GET",
        redirect: "manual",
        headers: { ...baseHeaders, Range: "bytes=0-0" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      res.body?.cancel().catch(() => {});
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) return res;
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }

    return res;
  }

  throw new Error("TOO_MANY_REDIRECTS");
}

function parseContentLength(headers: Headers): number | null {
  const contentRange = headers.get("content-range");
  if (contentRange) {
    const match = /\/(\d+)$/.exec(contentRange.trim());
    if (match) {
      const total = Number(match[1]);
      if (Number.isFinite(total) && total > 0) return total;
    }
  }
  const raw = headers.get("content-length");
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return Response.json(
      { error: "URL checking is disabled in production." },
      { status: 503 }
    );
  }

  let body: { url?: unknown };
  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
  if (!rawUrl) {
    return Response.json({ error: "URL is required." }, { status: 400 });
  }

  try {
    const res = await probeUrl(rawUrl);
    const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
    const isHtmlPage = contentType.includes("text/html");
    const contentLength = parseContentLength(res.headers);

    return Response.json({
      ok: res.ok,
      status: res.status,
      statusText: res.statusText || "",
      contentType: contentType.split(";")[0]?.trim() || "",
      contentLength,
      isHtmlPage,
      finalUrl: res.url || rawUrl,
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : "FETCH_FAILED";
    if (code === "BLOCKED_HOST") {
      return Response.json(
        { error: "Private or local network addresses are blocked." },
        { status: 400 }
      );
    }
    if (code === "INVALID_URL" || code === "UNSUPPORTED_PROTOCOL") {
      return Response.json(
        { error: "Only valid http/https URLs can be checked." },
        { status: 400 }
      );
    }
    if (code === "DNS_FAILED") {
      return Response.json(
        { error: "Could not resolve hostname." },
        { status: 502 }
      );
    }
    if (code === "TOO_MANY_REDIRECTS") {
      return Response.json(
        { error: "Too many redirects." },
        { status: 502 }
      );
    }
    return Response.json(
      { error: "Request timed out or host refused connection." },
      { status: 502 }
    );
  }
}

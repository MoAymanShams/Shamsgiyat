import { NextResponse } from "next/server";
import { SHAMS_APPS } from "@/data/apps";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const VALID_APP_IDS = new Set(SHAMS_APPS.map((app) => app.id));

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const { appId } = await context.params;
  if (!VALID_APP_IDS.has(appId)) {
    return NextResponse.json(
      { ok: false, error: "Unknown application." },
      { status: 404 }
    );
  }

  const redis = getRedisConfig();
  if (!redis) {
    return NextResponse.json({ ok: true, appId, count: null });
  }

  try {
    const res = await fetch(`${redis.url}/get/dl:${encodeURIComponent(appId)}`, {
      headers: { Authorization: `Bearer ${redis.token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ ok: true, appId, count: null });
    }
    const data = (await res.json()) as { result?: string | number | null };
    const count = data.result != null ? Number(data.result) : 0;
    return NextResponse.json({
      ok: true,
      appId,
      count: Number.isFinite(count) ? count : 0,
    });
  } catch {
    return NextResponse.json({ ok: true, appId, count: null });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const { appId } = await context.params;
  if (!VALID_APP_IDS.has(appId)) {
    return NextResponse.json(
      { ok: false, error: "Unknown application." },
      { status: 404 }
    );
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`dl:${appId}:${ip}`, 20, 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests." },
      { status: 429 }
    );
  }

  const redis = getRedisConfig();
  if (!redis) {
    return NextResponse.json({ ok: true, appId, count: null });
  }

  try {
    const res = await fetch(
      `${redis.url}/incr/dl:${encodeURIComponent(appId)}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: "no-store",
      }
    );
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: "Counter unavailable." }, { status: 502 });
    }
    const data = (await res.json()) as { result?: number };
    return NextResponse.json({
      ok: true,
      appId,
      count: Number(data.result ?? 0),
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Counter unavailable." }, { status: 502 });
  }
}

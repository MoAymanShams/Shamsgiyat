import { NextResponse } from "next/server";
import { fetchWithTimeout, getUtf8ByteLength } from "@/lib/api-utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  normalizeEmail,
  validateEmailBasic,
} from "@/lib/email-validation";
import { hasValidEmailDomainMx } from "@/lib/email-dns";

const MAX_BODY_BYTES = 4 * 1024;

interface NewsletterPayload {
  email?: unknown;
  website?: unknown; // Honeypot
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { ok: false, error: "Unsupported content type." },
      { status: 415 }
    );
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`newsletter:${ip}`, 5, 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await request.text();
    if (getUtf8ByteLength(rawBody) > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Payload too large." },
        { status: 413 }
      );
    }

    const body = JSON.parse(rawBody) as NewsletterPayload;

    // Honeypot: silently succeed for bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const rawEmail =
      typeof body.email === "string"
        ? body.email.replace(/[\r\n]+/g, "").trim()
        : "";
    const email = normalizeEmail(rawEmail);

    const emailError = validateEmailBasic(email);
    if (!email || emailError === "invalid_format") {
      return NextResponse.json(
        {
          ok: false,
          code: "invalid_format",
          error: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    if (emailError === "disposable") {
      return NextResponse.json(
        {
          ok: false,
          code: "disposable",
          error: "Temporary or disposable email addresses are not allowed.",
        },
        { status: 400 }
      );
    }

    const hasMx = await hasValidEmailDomainMx(email);
    if (!hasMx) {
      return NextResponse.json(
        {
          ok: false,
          code: "no_mx",
          error: "This email domain cannot receive messages. Please check for typos.",
        },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const audienceId = process.env.RESEND_AUDIENCE_ID;

    if (!resendKey || !audienceId) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { ok: false, error: "Newsletter service is not configured yet." },
          { status: 503 }
        );
      }
      return NextResponse.json({ ok: true, dev: true });
    }

    const res = await fetchWithTimeout(
      `https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          unsubscribed: false,
        }),
      },
      8000
    );

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "Could not complete subscription." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

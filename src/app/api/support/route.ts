import { NextResponse } from "next/server";
import { fetchWithTimeout, getUtf8ByteLength } from "@/lib/api-utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  normalizeEmail,
  validateEmailBasic,
} from "@/lib/email-validation";
import { hasValidEmailDomainMx } from "@/lib/email-dns";

interface SupportPayload {
  type?: unknown;
  app?: unknown;
  subject?: unknown;
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot
  turnstileToken?: unknown;
}

const MAX_BODY_BYTES = 16 * 1024;

function cleanSingleLine(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);
}

async function verifyTurnstile(
  token: string,
  ip: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token);
    if (ip && ip !== "unknown") form.set("remoteip", ip);

    const res = await fetchWithTimeout(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: form,
        cache: "no-store",
      },
      6000
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { ok: false, error: "Unsupported content type." },
      { status: 415 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload too large." },
      { status: 413 }
    );
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`support:${ip}`, 5, 60);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many requests. Please wait a minute and try again.",
      },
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

    const body = JSON.parse(rawBody) as SupportPayload;

    // Honeypot check: silently drop automated bot submissions
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, ticketId: "SHM-OK" });
    }

    const turnstileToken = cleanSingleLine(body.turnstileToken, 2048);
    const turnstileOk = await verifyTurnstile(turnstileToken, ip);
    if (!turnstileOk) {
      return NextResponse.json(
        { ok: false, error: "Human verification failed. Please try again." },
        { status: 403 }
      );
    }

    const name = cleanSingleLine(body.name, 120);
    // Do not truncate before validation (RFC max is 254); slice at 255+ only to cap work
    const rawEmail =
      typeof body.email === "string"
        ? body.email.replace(/[\r\n]+/g, " ").trim()
        : "";
    const email = normalizeEmail(rawEmail);
    const message =
      typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";
    const type = cleanSingleLine(body.type, 80) || "General Inquiry";
    const app = cleanSingleLine(body.app, 80) || "Shamsgiyat";
    const subject = cleanSingleLine(body.subject, 160);

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const emailError = validateEmailBasic(email);
    if (emailError === "invalid_format") {
      return NextResponse.json(
        {
          ok: false,
          code: "invalid_format",
          error: "Please provide a valid email address.",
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

    const ticketId = `SHM-${Date.now().toString(36).toUpperCase()}`;

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.SUPPORT_EMAIL;
    const fromEmail =
      process.env.RESEND_FROM || "Shamsgiyat <onboarding@resend.dev>";

    if (!resendKey) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            ok: false,
            error: "Support email service is not configured yet.",
          },
          { status: 503 }
        );
      }

      // Development-only log without PII
      console.info("[Shamsgiyat Support:dev]", {
        ticketId,
        type,
        app,
        messageLength: message.length,
      });
      return NextResponse.json({ ok: true, ticketId });
    }

    if (!toEmail) {
      return NextResponse.json(
        { ok: false, error: "Support destination email is not configured." },
        { status: 503 }
      );
    }

    const resendRes = await fetchWithTimeout(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: subject
            ? `[${ticketId}] ${subject} — ${app}`
            : `[${ticketId}] ${type} — ${app}`,
          text: `From: ${name} <${email}>\nType: ${type}\nApp: ${app}${subject ? `\nSubject: ${subject}` : ""}\n\n${message}`,
        }),
      },
      8000
    );

    if (!resendRes.ok) {
      return NextResponse.json(
        { ok: false, error: "Email delivery service returned an error." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, ticketId });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

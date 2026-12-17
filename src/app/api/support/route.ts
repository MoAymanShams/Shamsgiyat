import { NextResponse } from "next/server";

interface SupportPayload {
  type?: unknown;
  app?: unknown;
  subject?: unknown;
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanSingleLine(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SupportPayload;

    // Honeypot check: silently drop automated bot submissions
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, ticketId: "SHM-OK" });
    }

    const name = cleanSingleLine(body.name, 120);
    const email = cleanSingleLine(body.email, 160);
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

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const ticketId = `SHM-${Date.now().toString(36).toUpperCase()}`;

    // Optional Resend email delivery when RESEND_API_KEY is configured
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const toEmail = process.env.SUPPORT_EMAIL || "hello@shamsstudio.dev";
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Shamsgiyat <onboarding@resend.dev>",
          to: [toEmail],
          reply_to: email,
          subject: subject
            ? `[${ticketId}] ${subject} — ${app}`
            : `[${ticketId}] ${type} — ${app}`,
          text: `From: ${name} <${email}>\nType: ${type}\nApp: ${app}${subject ? `\nSubject: ${subject}` : ""}\n\n${message}`,
        }),
      });

      if (!resendRes.ok) {
        return NextResponse.json(
          { ok: false, error: "Email delivery service returned an error." },
          { status: 502 }
        );
      }
    } else {
      console.info("[Shamsgiyat Support]", {
        ticketId,
        type,
        app,
        name,
        email,
        messageLength: message.length,
      });
    }

    return NextResponse.json({ ok: true, ticketId });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

import { SITE_URL } from "@/lib/site";

export function GET() {
  const body = [
    `Contact: ${SITE_URL}/en/support?open=1&type=bug`,
    "Expires: 2027-12-23T00:00:00.000Z",
    "Preferred-Languages: en, ar",
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    `Policy: ${SITE_URL}/en/security`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

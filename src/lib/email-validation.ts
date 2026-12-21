export type EmailErrorCode = "invalid_format" | "disposable" | "no_mx";

const LOCAL_PART_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const INVISIBLE_CHARS_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

// RFC 2606 & RFC 6761 reserved TLDs and domains (never deliverable in production)
const RESERVED_TLDS = new Set(["test", "example", "invalid", "localhost", "local"]);
const RESERVED_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "example.edu",
  "test.com",
  "fake.com",
  "domain.com",
  "email.com",
]);

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "temp-mail.ru",
  "10minutemail.com",
  "10minutemail.net",
  "10minutemail.org",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamail.de",
  "guerrillamailblock.com",
  "grr.la",
  "sharklasers.com",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "trashmail.com",
  "trashmail.net",
  "trashmail.de",
  "throwawaymail.com",
  "fakeinbox.com",
  "getnada.com",
  "nada.email",
  "dispostable.com",
  "maildrop.cc",
  "moakt.com",
  "mohmal.com",
  "emailondeck.com",
  "mintemail.com",
  "burnermail.io",
  "generator.email",
  "tmpmail.org",
  "tmpmail.net",
  "mailnesia.com",
  "spamgourmet.com",
  "mytemp.email",
  "tempail.com",
  "tempinbox.com",
  "inboxbear.com",
  "harakirimail.com",
  "crazymailing.com",
]);

// Known real providers that must NEVER trigger a false-positive typo suggestion
// (e.g. mail.com has edit distance 1 from gmail.com!)
const KNOWN_VALID_PROVIDERS = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "outlook.sa",
  "hotmail.com",
  "hotmail.co.uk",
  "yahoo.com",
  "yahoo.co.uk",
  "ymail.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "live.com",
  "msn.com",
  "mail.com",
  "gmx.com",
  "gmx.net",
  "zoho.com",
  "aol.com",
  "hey.com",
  "fastmail.com",
  "qq.com",
  "yandex.com",
  "yandex.ru",
]);

// Fuzzy targets only include longer, unambiguous domains to prevent collisions
// with short 3-letter corporate domains (e.g. mtn.com vs msn.com).
const FUZZY_PROVIDERS: ReadonlyArray<{ domain: string; maxDist: 1 | 2 }> = [
  { domain: "gmail.com", maxDist: 2 },
  { domain: "outlook.com", maxDist: 2 },
  { domain: "hotmail.com", maxDist: 2 },
  { domain: "yahoo.com", maxDist: 2 },
  { domain: "icloud.com", maxDist: 2 },
  { domain: "protonmail.com", maxDist: 2 },
  { domain: "proton.me", maxDist: 1 },
  { domain: "live.com", maxDist: 1 },
];

const EXPLICIT_TYPO_MAP: Record<string, string> = {
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.cmo": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmai.com": "gmail.com",
  "hotmail.con": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "hotmail.cm": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "outlook.con": "outlook.com",
  "outlook.co": "outlook.com",
  "outlook.cm": "outlook.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "yahoo.con": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "yahoo.cm": "yahoo.com",
  "yaho.com": "yahoo.com",
  "yhaoo.com": "yahoo.com",
  "icloud.con": "icloud.com",
  "iclod.com": "icloud.com",
  "live.con": "live.com",
  "msn.con": "msn.com",
};

/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) distance.
 * Catches insertions, deletions, substitutions, and adjacent transpositions.
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

export function normalizeEmail(email: string): string {
  const cleaned = email.replace(INVISIBLE_CHARS_RE, "").trim();
  const atIdx = cleaned.lastIndexOf("@");
  if (atIdx <= 0) return cleaned;
  const local = cleaned.slice(0, atIdx);
  const domain = cleaned.slice(atIdx + 1).toLowerCase().replace(/\.+$/, "");
  return `${local}@${domain}`;
}

export function getEmailDomain(email: string): string {
  const normalized = normalizeEmail(email);
  const atIdx = normalized.lastIndexOf("@");
  return atIdx > 0 ? normalized.slice(atIdx + 1) : "";
}

/**
 * Strict RFC-aware email syntax check:
 * - Rejects raw whitespace/invisible chars inside local or domain
 * - Total <= 254 chars, local <= 64 chars, domain <= 253 chars
 * - No leading/trailing/consecutive dots in local part
 * - Valid DNS hostname labels (no leading/trailing hyphen, TLD 2–24 ASCII letters)
 */
export function isValidEmailFormat(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized || normalized.length > 254) return false;

  const atIdx = normalized.indexOf("@");
  if (atIdx <= 0 || atIdx !== normalized.lastIndexOf("@")) return false;

  const local = normalized.slice(0, atIdx);
  const domain = normalized.slice(atIdx + 1);

  if (local.length > 64 || domain.length > 253) return false;
  if (!LOCAL_PART_RE.test(local)) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/.test(tld)) return false;

  return labels.every((label) => DOMAIN_LABEL_RE.test(label));
}

/**
 * Rejects:
 * - Exact disposable domains AND any subdomain of them (e.g. x.mailinator.com)
 * - RFC 2606 / 6761 reserved TLDs (.test, .invalid, .localhost, .example, .local)
 * - Reserved/placeholder domains AND their subdomains (e.g. foo.example.com)
 */
export function isDisposableEmail(email: string): boolean {
  const domain = getEmailDomain(email);
  if (!domain) return false;

  const parts = domain.split(".");
  const tld = parts[parts.length - 1];
  if (RESERVED_TLDS.has(tld)) return true;

  for (let i = 0; i <= parts.length - 2; i++) {
    const candidate = parts.slice(i).join(".");
    if (DISPOSABLE_DOMAINS.has(candidate) || RESERVED_DOMAINS.has(candidate)) {
      return true;
    }
  }

  return false;
}

/**
 * Runs synchronous client/server pre-checks (no DNS).
 * Returns an EmailErrorCode if invalid, or null if syntax & domain policy pass.
 */
export function validateEmailBasic(email: string): EmailErrorCode | null {
  const normalized = normalizeEmail(email);
  if (!isValidEmailFormat(normalized)) return "invalid_format";
  if (isDisposableEmail(normalized)) return "disposable";
  return null;
}

/**
 * Suggests typo corrections for major email providers while guarding against
 * false positives on legitimate providers (e.g. mail.com, me.com) and short
 * corporate domains (e.g. mtn.com).
 */
export function suggestEmailTypo(email: string): string | null {
  const normalized = normalizeEmail(email);
  const atIdx = normalized.indexOf("@");
  if (atIdx <= 0) return null;

  const local = normalized.slice(0, atIdx);
  const domain = normalized.slice(atIdx + 1);
  if (!domain || !domain.includes(".") || KNOWN_VALID_PROVIDERS.has(domain)) {
    return null;
  }

  const explicit = EXPLICIT_TYPO_MAP[domain];
  if (explicit) return `${local}@${explicit}`;

  const domainTld = domain.slice(domain.lastIndexOf(".") + 1);
  let bestProvider: string | null = null;
  let bestDist = 3;
  let bestSameTld = false;

  for (const { domain: provider, maxDist } of FUZZY_PROVIDERS) {
    const dist = editDistance(domain, provider);
    if (dist === 0 || dist > maxDist) continue;

    const sameTld = provider.slice(provider.lastIndexOf(".") + 1) === domainTld;
    if (dist < bestDist || (dist === bestDist && sameTld && !bestSameTld)) {
      bestDist = dist;
      bestProvider = provider;
      bestSameTld = sameTld;
    }
  }

  return bestProvider ? `${local}@${bestProvider}` : null;
}

/**
 * Single localized error mapper shared between API consumers (SupportForm,
 * NewsletterSignup) so error copy stays consistent across the entire site.
 */
export function getEmailErrorMessage(
  code: EmailErrorCode | undefined,
  isAr: boolean
): string | null {
  switch (code) {
    case "invalid_format":
      return isAr
        ? "صيغة البريد الإلكتروني غير صحيحة."
        : "Please enter a valid email address.";
    case "disposable":
      return isAr
        ? "لا يُسمح باستخدام عناوين البريد المؤقتة أو الوهمية."
        : "Temporary or disposable email addresses are not allowed.";
    case "no_mx":
      return isAr
        ? "هذا النطاق لا يمكنه استقبال رسائل. تأكد من صحة كتابة البريد."
        : "This email domain cannot receive messages. Please check for typos.";
    default:
      return null;
  }
}

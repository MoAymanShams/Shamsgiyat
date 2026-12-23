export type DetectedPlatform = "android" | "windows" | "other";

export function detectPlatformFromUserAgent(ua: string): DetectedPlatform {
  const lower = ua.toLowerCase();
  if (lower.includes("android")) return "android";
  if (lower.includes("windows")) return "windows";
  return "other";
}

export function getClientPlatform(): DetectedPlatform {
  if (typeof navigator === "undefined") return "other";
  return detectPlatformFromUserAgent(navigator.userAgent || "");
}

export function isPreferredDownloadPlatform(
  downloadPlatform: string,
  detected: DetectedPlatform
): boolean {
  if (detected === "other") return false;
  return downloadPlatform.toLowerCase().includes(detected);
}

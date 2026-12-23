export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://shamsgiyat.vercel.app");

export const SITE_NAME = "Shamsgiyat";

export const SITE_EMAIL = "hello@shamsstudio.dev";

export const SITE_DOMAIN = (() => {
  try {
    return new URL(SITE_URL).host;
  } catch {
    return "shamsgiyat.vercel.app";
  }
})();

export const SITE_DESCRIPTION =
  "Independent software studio crafting precision desktop, web, and mobile applications with architectural clarity and warm human craft.";

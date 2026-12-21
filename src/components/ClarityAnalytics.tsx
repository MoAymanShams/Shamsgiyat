import Script from "next/script";

const RAW_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() || "";
const PROJECT_ID = /^[a-zA-Z0-9]{6,32}$/.test(RAW_PROJECT_ID)
  ? RAW_PROJECT_ID
  : "";

export function ClarityAnalytics() {
  if (!PROJECT_ID) return null;

  return (
    <Script
      id="microsoft-clarity"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${PROJECT_ID}");`,
      }}
    />
  );
}

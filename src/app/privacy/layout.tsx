import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Zero-telemetry privacy policy and per-application permission details for Watazawwadu, Shams Radio, Khayal, and Baseera.",
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

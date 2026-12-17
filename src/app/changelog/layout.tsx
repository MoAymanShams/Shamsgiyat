import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unified Changelog",
  description:
    "Chronological release notes and updates across Watazawwadu, Shams Radio, Khayal, and Baseera.",
};

export default function ChangelogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

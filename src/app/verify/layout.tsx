import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify Downloads (SHA-256)",
  description:
    "Verify the cryptographic SHA-256 checksum of Shamsgiyat .apk and .exe releases locally in your browser.",
};

export default function VerifyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

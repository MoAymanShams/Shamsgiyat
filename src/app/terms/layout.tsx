import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Licensing",
  description:
    "Licensing terms and usage guidelines for Shamsgiyat Android and Windows applications.",
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

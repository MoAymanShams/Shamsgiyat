import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support & Feedback",
  description:
    "Contact Shamsgiyat technical support, submit feature suggestions, and search application FAQs.",
};

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Subscription Confirmed",
  description: "Your subscription to the SEO Newsroom Daily Algorithm Dispatch is confirmed.",
  alternates: { canonical: "/newsletter/confirmed" },
  robots: { index: false, follow: false },
};

export default function NewsletterConfirmedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

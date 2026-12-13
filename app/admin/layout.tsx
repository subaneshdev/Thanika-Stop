import type { Metadata } from "next";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Kolathur Kural · Staff", template: "%s · Kolathur Kural staff" },
  robots: { index: false, follow: false },
};

/** Separate root layout for the staff panel: English UI, no public header/footer. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh bg-paper text-ink">{children}</body>
    </html>
  );
}

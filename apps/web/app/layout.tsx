import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "MNT Education – CampusGuide | Colleges in Uttar Pradesh & Delhi NCR",
  description:
    "MNT Education CampusGuide helps students discover top colleges in Uttar Pradesh, Noida, Greater Noida, and Delhi NCR — compare courses, fees, admissions, and placements.",
  keywords: [
    "mnt education",
    "MNT Education",
    "CampusGuide",
    "colleges in Uttar Pradesh",
    "colleges in Greater Noida",
    "colleges in Noida",
    "law colleges in Uttar Pradesh",
    "college fees and placements",
  ],
  openGraph: {
    title: "MNT Education – CampusGuide | Colleges in Uttar Pradesh & Delhi NCR",
    description:
      "Discover verified colleges in Uttar Pradesh, Noida, and Greater Noida with MNT Education. Compare courses, fees, admissions, and placements.",
    url: APP_URL,
    siteName: "MNT Education – CampusGuide",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MNT Education – CampusGuide",
    description:
      "Discover and compare colleges in Uttar Pradesh, Noida, Greater Noida, and Delhi NCR with MNT Education.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}

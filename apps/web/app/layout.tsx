import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AnalyticsScripts } from "@/components/seo/Analytics";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { StudentPortalProvider } from "@/components/student/StudentPortalProvider";
import {
  DEFAULT_OG_IMAGE_PATH,
  SITE_ALT_NAME,
  SITE_NAME,
  getSiteUrl,
  toAbsoluteMediaUrl,
  toCanonicalUrl,
} from "@/lib/seo/canonical";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const APP_URL = getSiteUrl();
const DEFAULT_OG_URL = toAbsoluteMediaUrl(DEFAULT_OG_IMAGE_PATH);
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();
const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: `${SITE_NAME} | Best Colleges in Uttar Pradesh & Delhi NCR`,
  description:
    "MMT Education helps students discover top colleges in Uttar Pradesh, Noida, Greater Noida, and Delhi NCR — compare courses, fees, admissions, and placements.",
  applicationName: `${SITE_NAME} ${SITE_ALT_NAME}`,
  keywords: [
    "MMT Education",
    "CampusGuide",
    "colleges in Uttar Pradesh",
    "B.Tech colleges in Noida",
    "colleges in Greater Noida",
    "law colleges in Uttar Pradesh",
    "college fees and placements",
  ],
  ...(GSC_VERIFICATION || BING_VERIFICATION
    ? {
        verification: {
          ...(GSC_VERIFICATION ? { google: GSC_VERIFICATION } : {}),
          ...(BING_VERIFICATION
            ? { other: { "msvalidate.01": BING_VERIFICATION } }
            : {}),
        },
      }
    : {}),
  openGraph: {
    title: `${SITE_NAME} | Best Colleges in Uttar Pradesh & Delhi NCR`,
    description:
      "Discover verified colleges in Uttar Pradesh, Noida, and Greater Noida with MMT Education. Compare courses, fees, admissions, and placements.",
    url: toCanonicalUrl("/"),
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
    ...(DEFAULT_OG_URL
      ? {
          images: [{ url: DEFAULT_OG_URL, alt: `${SITE_NAME} ${SITE_ALT_NAME}` }],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | College Discovery & Admission Guidance`,
    description:
      "Discover and compare verified colleges in Uttar Pradesh, Noida, Greater Noida, and Delhi NCR with MMT Education.",
    ...(DEFAULT_OG_URL ? { images: [DEFAULT_OG_URL] } : {}),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>
        <StudentPortalProvider>
          {children}
          <MobileStickyBar />
        </StudentPortalProvider>
        <AnalyticsScripts />
      </body>
    </html>
  );
}

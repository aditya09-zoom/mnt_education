import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Hero from "../components/home/Hero";
import Stats from "../components/home/Stats";
import Streams from "../components/home/Streams";
import { Explore, Exams, Predictor, Counselling } from "../components/home/Features";
import { Updates } from "../components/home/Updates";
import Stories from "../components/home/Stories";
import FAQ from "../components/home/FAQ";
import Cta from "../components/home/Cta";
import { faqs } from "../lib/data";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title:
    "MNT Education – CampusGuide | Find Best Colleges in Uttar Pradesh & Delhi NCR",
  description:
    "Explore verified colleges in Noida, Greater Noida, and Uttar Pradesh with MNT Education CampusGuide. Compare courses, annual fees, admissions, and placement packages.",
  alternates: {
    canonical: `${APP_URL}/`,
  },
  openGraph: {
    title:
      "MNT Education – CampusGuide | Find Best Colleges in Uttar Pradesh & Delhi NCR",
    description:
      "Compare colleges, courses, annual fees, entrance exams, and placements across Uttar Pradesh and Delhi NCR on MNT Education CampusGuide.",
    url: `${APP_URL}/`,
    siteName: "MNT Education – CampusGuide",
    type: "website",
  },
};

export default function HomePage() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "MNT Education – CampusGuide",
    alternateName: ["MNT Education", "mnt education", "CampusGuide"],
    url: `${APP_URL}/`,
    description:
      "College discovery and admission guidance platform helping students compare colleges, fees, courses, and placements in Uttar Pradesh and Delhi NCR.",
    areaServed: ["Uttar Pradesh", "Greater Noida", "Noida", "Delhi NCR"],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MNT Education – CampusGuide",
    url: `${APP_URL}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: `${APP_URL}/colleges?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Streams />
        <Explore />
        <Exams />
        <Predictor />
        <Counselling />
        <Updates />
        <Stories />
        <FAQ />
        <Cta />
      </main>
      <Footer />
    </>
  );
}

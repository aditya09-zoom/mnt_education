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
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
} from "@/lib/seo/schema";

const HOME_TITLE =
  "MMT Education | Find Best Colleges in Uttar Pradesh & Delhi NCR";
const HOME_DESCRIPTION =
  "Explore verified colleges in Noida, Greater Noida, and Uttar Pradesh with MMT Education. Compare courses, annual fees, admissions, and placement packages.";

export const metadata: Metadata = buildPageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  keywords: [
    "best college",
    "best colleges in India",
    "best colleges in Uttar Pradesh",
    "best colleges in Delhi NCR",
    "best B.Tech colleges in Noida",
    "best colleges in Greater Noida",
    "top MBA and law colleges Delhi NCR",
    "compare college fees and placements",
    "MMT Education",
    "CampusGuide",
  ],
});

export default function HomePage() {
  const organizationJsonLd = buildOrganizationSchema();
  const websiteJsonLd = buildWebSiteSchema();
  const webPageJsonLd = buildWebPageSchema({
    name: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
  });
  const faqJsonLd = buildFaqSchema(
    faqs.map((item) => ({ question: item.q, answer: item.a }))
  );

  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={webPageJsonLd} />
      <JsonLd data={faqJsonLd} />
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

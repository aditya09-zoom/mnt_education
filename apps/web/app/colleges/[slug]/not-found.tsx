import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SplitHeading } from '@/components/animations/SplitHeading';

export default function CollegeNotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl bg-white px-4 py-20 text-center sm:px-6">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-mmt-gold/40 bg-mmt-tint text-sm font-extrabold text-mmt-green">
          MMT
        </div>
        <SplitHeading
          as="h1"
          greenText="College"
          blackText="not found"
          immediate
          showGoldLine
          className="mt-5 text-2xl sm:text-3xl"
        />
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          The college profile you are looking for may not be published yet or the link
          might be outdated.
        </p>
        <Link
          href="/colleges"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest"
        >
          <span aria-hidden="true">←</span>
          Browse Colleges in Uttar Pradesh
        </Link>
      </main>
      <Footer />
    </>
  );
}

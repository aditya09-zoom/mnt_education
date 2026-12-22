import Link from 'next/link';
import { Building2, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function CollegeNotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl bg-white px-4 py-20 text-center sm:px-6">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-mmt-tint text-mmt-green">
          <Building2 size={30} aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-mmt-green sm:text-3xl">
          College <span className="text-mmt-black">not found</span>
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          The college profile you are looking for may not be published yet or the link
          might be outdated.
        </p>
        <Link
          href="/colleges"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-5 py-2.5 text-sm font-semibold text-white transition hover:border-mmt-gold/70 hover:bg-mmt-forest"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Browse Colleges in Uttar Pradesh
        </Link>
      </main>
      <Footer />
    </>
  );
}

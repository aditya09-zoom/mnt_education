import Link from 'next/link';
import { Building2, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function CollegeNotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-tint text-brand">
          <Building2 size={30} aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-navy sm:text-3xl">
          College not found
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          The college profile you are looking for may not be published yet or the link
          might be outdated.
        </p>
        <Link
          href="/colleges"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Browse Colleges in Uttar Pradesh
        </Link>
      </main>
      <Footer />
    </>
  );
}

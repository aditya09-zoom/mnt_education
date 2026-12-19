import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function CollegeDetailLoading() {
  return (
    <>
      <Navbar />
      <main className="bg-slate-50/50 pb-14">
        <div className="border-b border-slate-200 bg-white py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-2xl bg-slate-200" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
                <div className="h-8 w-96 max-w-full animate-pulse rounded-lg bg-slate-200" />
                <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-6 h-20 animate-pulse rounded-2xl bg-slate-100" />
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </main>
      <Footer />
    </>
  );
}

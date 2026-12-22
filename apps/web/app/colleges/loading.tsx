import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CollegeCardSkeletonGrid } from '@/components/colleges/CollegeCardSkeleton';

export default function CollegesLoading() {
  return (
    <>
      <Navbar />
      <main className="bg-white">
        <div className="border-b border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="h-8 w-80 max-w-full animate-pulse rounded-lg bg-slate-200" />
            <div className="mt-3 h-5 w-[32rem] max-w-full animate-pulse rounded bg-slate-200/80" />
            <div className="mt-7 h-16 animate-pulse rounded-2xl bg-white shadow-sm" />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="hidden lg:col-span-3 lg:block">
              <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />
            </div>
            <div className="lg:col-span-9">
              <CollegeCardSkeletonGrid count={6} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

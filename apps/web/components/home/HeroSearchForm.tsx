'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingButton } from '@/components/LoadingButton';

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    const trimmed = query.trim();
    const target = trimmed
      ? `/colleges?q=${encodeURIComponent(trimmed)}`
      : '/colleges';
    startTransition(() => {
      router.push(target);
    });
  };

  return (
    <form
      action="/colleges"
      method="GET"
      onSubmit={handleSubmit}
      className="mx-auto mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition focus-within:border-mmt-green focus-within:ring-2 focus-within:ring-mmt-green/10 sm:flex-row sm:items-center sm:gap-0 sm:p-1.5 lg:mx-0"
    >
      <input
        name="q"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search college, course or city..."
        aria-label="Search colleges"
        className="min-h-[44px] min-w-0 flex-1 bg-transparent px-4 py-2 text-base text-mmt-black placeholder:text-slate-400 outline-none sm:text-sm"
      />
      <LoadingButton
        type="submit"
        isLoading={isPending}
        loadingText="Searching..."
        rounded="xl"
        size="md"
        className="w-full shrink-0 sm:w-auto"
      >
        <span>Search Colleges</span>
        <span className="text-mmt-gold-soft" aria-hidden="true">
          →
        </span>
      </LoadingButton>
    </form>
  );
}

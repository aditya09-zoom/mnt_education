'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingButton } from '@/components/LoadingButton';

export function HeroSearchForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    const trimmed = query.trim();
    if (!trimmed) {
      setError('Please enter a college name, course, or city.');
      inputRef.current?.focus();
      return;
    }

    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters to search.');
      inputRef.current?.focus();
      return;
    }

    setError(null);
    const target = `/colleges?q=${encodeURIComponent(trimmed)}`;
    startTransition(() => {
      router.push(target);
    });
  };

  return (
    <div className="mx-auto mt-7 max-w-xl lg:mx-0">
      <form
        action="/colleges"
        method="GET"
        noValidate
        onSubmit={handleSubmit}
        className={`flex flex-col gap-2 rounded-2xl border bg-white p-2 shadow-sm transition sm:flex-row sm:items-center sm:gap-0 sm:p-1.5 ${
          error
            ? 'border-red-400 ring-2 ring-red-200'
            : 'border-slate-200 focus-within:border-mmt-green focus-within:ring-2 focus-within:ring-mmt-green/10'
        }`}
      >
        <input
          ref={inputRef}
          name="q"
          type="search"
          value={query}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'hero-search-error' : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Search college, course or city..."
          aria-label="Search colleges"
          className="min-h-[44px] min-w-0 flex-1 bg-transparent px-4 py-2 text-base text-mmt-black placeholder:text-slate-400 outline-none sm:text-sm"
        />
        <LoadingButton
          type="submit"
          isLoading={isPending}
          loadingText="Searching..."
          rounded="full"
          size="md"
          className="w-full shrink-0 sm:w-auto"
        >
          <span>Search Colleges</span>
          <span className="text-mmt-gold-soft" aria-hidden="true">
            →
          </span>
        </LoadingButton>
      </form>
      {error && (
        <p
          id="hero-search-error"
          role="alert"
          className="mt-2 px-1 text-left text-xs font-semibold text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

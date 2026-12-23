'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { BlogListItem } from '@/lib/blogs/types';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { Label } from '@/components/ui';
import { LoadingButton } from '@/components/LoadingButton';
import { BlogCard } from './BlogCard';

interface BlogListingClientProps {
  items: BlogListItem[];
  featured: BlogListItem | null;
  page: number;
  totalPages: number;
  error?: string;
}

export function BlogListingClient({
  items,
  featured,
  page,
  totalPages,
  error,
}: BlogListingClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [navDirection, setNavDirection] = useState<'prev' | 'next' | null>(null);

  function buildPageUrl(nextPage: number) {
    return nextPage > 1 ? `/blog?page=${nextPage}` : '/blog';
  }

  function goToPage(nextPage: number, direction: 'prev' | 'next') {
    if (isPending) return;
    setNavDirection(direction);
    startTransition(() => {
      router.push(buildPageUrl(nextPage));
    });
  }

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {error && (
          <div
            role="alert"
            className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
          >
            Unable to load articles right now: {error}
          </div>
        )}

        {/* Featured Blog */}
        {featured && (
          <section aria-labelledby="featured-blog-heading" className="mb-12">
            <div className="mb-7 text-center">
              <Label tone="gold">Editor&apos;s Pick</Label>
              <SplitHeading
                as="h2"
                id="featured-blog-heading"
                greenText="Featured"
                blackText="Education Guide"
                align="center"
                showGoldLine
                className="mt-3 text-2xl sm:text-3xl"
              />
            </div>
            <BlogCard blog={featured} featured />
          </section>
        )}

        {/* Latest Blogs Grid */}
        <section aria-labelledby="latest-blogs-heading">
          <div className="mb-8 text-center">
            <Label>All Student Resources</Label>
            <SplitHeading
              as="h2"
              id="latest-blogs-heading"
              greenText="Latest Education"
              blackText="Guides & Insights"
              align="center"
              showGoldLine
              className="mt-3 text-2xl sm:text-3xl"
            />
          </div>

          {items.length === 0 && !featured ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-mmt-neutral/50 p-10 text-center">
              <h3 className="text-lg font-bold text-mmt-black">
                No education guides published yet
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Check back soon for verified college guides, admission tips, and course comparisons.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Blog pagination"
              className="mt-10 flex items-center justify-center gap-2 border-t border-slate-100 pt-8"
            >
              <LoadingButton
                type="button"
                variant="secondary"
                rounded="full"
                size="sm"
                disabled={page <= 1}
                isLoading={isPending && navDirection === 'prev'}
                loadingText="Loading..."
                onClick={() => goToPage(page - 1, 'prev')}
              >
                <span aria-hidden="true">←</span>
                Previous
              </LoadingButton>

              <span className="px-3 text-xs font-semibold text-slate-600">
                Page {page} of {totalPages}
              </span>

              <LoadingButton
                type="button"
                variant="secondary"
                rounded="full"
                size="sm"
                disabled={page >= totalPages}
                isLoading={isPending && navDirection === 'next'}
                loadingText="Loading..."
                onClick={() => goToPage(page + 1, 'next')}
              >
                Next
                <span aria-hidden="true">→</span>
              </LoadingButton>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

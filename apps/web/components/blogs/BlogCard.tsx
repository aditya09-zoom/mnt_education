import Link from 'next/link';
import type { BlogListItem } from '@/lib/blogs/types';
import { formatDateReadable } from '@/lib/colleges/format';
import TextType from '@/components/animations/TextType';
import { LoadingLinkButton } from '@/components/LoadingButton';

export function BlogCard({
  blog,
  featured = false,
}: {
  blog: BlogListItem;
  featured?: boolean;
}) {
  const dateLabel = formatDateReadable(blog.published_at) || 'Recently Published';

  if (featured) {
    return (
      <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/40 hover:shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-mmt-neutral lg:col-span-6 lg:aspect-auto lg:min-h-[320px]">
            {blog.featured_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={blog.featured_image_url}
                alt={blog.title}
                width={1200}
                height={675}
                className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-full min-h-[240px] w-full items-center justify-center bg-mmt-tint text-sm font-semibold text-mmt-green">
                MMT Education Editorial Guide
              </div>
            )}
            <span className="absolute left-4 top-4 rounded-full border border-mmt-gold/60 bg-mmt-green/95 px-3 py-1 text-xs font-semibold text-mmt-gold-soft backdrop-blur-sm">
              Featured Guide
            </span>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                {blog.category && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-3 py-1 font-semibold text-mmt-green">
                    <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
                    {blog.category.name}
                  </span>
                )}
                <span className="text-slate-500">{dateLabel}</span>
                <span className="text-slate-300" aria-hidden="true">•</span>
                <span className="text-slate-500">{blog.reading_time_minutes} min read</span>
              </div>

              <h2 className="mt-4 text-center text-xl font-bold leading-snug text-mmt-black transition group-hover:text-mmt-green sm:text-2xl lg:text-[26px]">
                <Link href={`/blog/${blog.slug}`} className="inline-block w-full">
                  <TextType
                    text={[blog.title]}
                    typingSpeed={75}
                    pauseDuration={1500}
                    deletingSpeed={50}
                    deleteMode="backspace"
                    typeEffect="none"
                    mistakes={0}
                    cursorStyle="underscore"
                    cursorGlide
                    showCursor
                    cursorColor="currentColor"
                    prefixColor="currentColor"
                    cursorBlinkDuration={0.5}
                    cursorCharacter="_"
                    prefix=""
                    startOnVisible
                    loop
                    reserveSpace
                  />
                </Link>
              </h2>

              {blog.short_description && (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {blog.short_description}
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="text-xs font-medium text-slate-500">
                By {blog.author_name || 'MMT Education Editorial Team'}
              </span>
              <LoadingLinkButton
                href={`/blog/${blog.slug}`}
                variant="primary"
                size="sm"
                rounded="full"
                loadingText="Opening..."
                className="min-h-[42px] px-5 py-2 text-xs"
              >
                <span>Read More</span>
                <span className="text-mmt-gold-soft" aria-hidden="true">
                  →
                </span>
              </LoadingLinkButton>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-mmt-green/35 hover:shadow-md">
      <Link href={`/blog/${blog.slug}`} className="relative block aspect-[16/10] w-full overflow-hidden bg-mmt-neutral">
        {blog.featured_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={blog.featured_image_url}
            alt={blog.title}
            width={1200}
            height={675}
            loading="lazy"
            className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-mmt-tint text-xs font-semibold text-mmt-green">
            MMT Education Guide
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {blog.category ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-mmt-gold/40 bg-mmt-neutral px-2.5 py-0.5 font-semibold text-mmt-green">
              {blog.category.name}
            </span>
          ) : (
            <span className="rounded-full bg-mmt-tint px-2.5 py-0.5 font-semibold text-mmt-green">
              Education Guide
            </span>
          )}
          <span className="text-slate-500">{blog.reading_time_minutes} min read</span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-mmt-black transition group-hover:text-mmt-green sm:text-lg">
          <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
        </h3>

        {blog.short_description && (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
            {blog.short_description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs">
          <span className="text-slate-500">{dateLabel}</span>
          <Link
            href={`/blog/${blog.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-mmt-green transition hover:text-mmt-forest hover:underline"
          >
            <span>Read More</span>
            <span className="text-mmt-gold" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

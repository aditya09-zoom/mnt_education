import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { BlogCard } from '@/components/blogs/BlogCard';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { getPublishedBlogBySlug, getRecommendedBlogs } from '@/lib/blogs/queries';
import { formatDateReadable } from '@/lib/colleges/format';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '@/lib/seo/schema';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);

  if (!blog) {
    return {
      title: 'Article Not Found | MMT Education Blog',
      description: 'The requested educational article could not be found.',
      robots: { index: false, follow: true },
    };
  }

  const title = blog.seo_title || `${blog.title} | MMT Education`;
  const description =
    blog.seo_description ||
    blog.short_description ||
    `Read ${blog.title} on MMT Education for practical college selection, admission, and fee comparison guidance.`;

  const baseMeta = buildPageMetadata({
    title,
    description,
    path: `/blog/${blog.slug}`,
    keywords: [
      ...(blog.primary_keyword ? [blog.primary_keyword] : []),
      ...blog.tags,
      'MMT Education',
    ],
    ogImage: blog.featured_image_url,
    robots: {
      index: blog.robots_index,
      follow: blog.robots_follow,
    },
  });

  return {
    ...baseMeta,
    openGraph: {
      ...baseMeta.openGraph,
      type: 'article',
      publishedTime: blog.published_at ?? undefined,
      modifiedTime: blog.updated_at ?? blog.published_at ?? undefined,
    },
    ...(blog.canonical_url &&
    (blog.canonical_url.startsWith('http://') ||
      blog.canonical_url.startsWith('https://'))
      ? { alternates: { canonical: blog.canonical_url } }
      : {}),
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const recommended = await getRecommendedBlogs({
    excludeBlogId: blog.id,
    categoryId: blog.category?.id ?? null,
    tags: blog.tags,
    limit: 3,
  });

  const publishedDate = formatDateReadable(blog.published_at) || 'Recently Published';
  const updatedDate =
    blog.updated_at && blog.updated_at !== blog.published_at
      ? formatDateReadable(blog.updated_at)
      : null;

  const titleWords = blog.title.trim().split(/\s+/).filter(Boolean);
  const splitIdx = titleWords.length > 1 ? Math.ceil(titleWords.length / 2) : 1;
  const blogGreenTitle = titleWords.slice(0, splitIdx).join(' ');
  const blogBlackTitle = titleWords.slice(splitIdx).join(' ');

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    ...(blog.category
      ? [
          {
            name: blog.category.name,
            path: `/blog?category=${encodeURIComponent(blog.category.slug)}`,
          },
        ]
      : []),
    { name: blog.title, path: `/blog/${blog.slug}` },
  ]);

  const articleSchema = buildBlogPostingSchema({
    title: blog.title,
    description: blog.seo_description || blog.short_description || blog.title,
    slug: blog.slug,
    imageUrl: blog.featured_image_url,
    authorName: blog.author_name,
    categoryName: blog.category?.name,
    keywords: [
      ...(blog.primary_keyword ? [blog.primary_keyword] : []),
      ...blog.tags,
    ],
    publishedAt: blog.published_at,
    updatedAt: blog.updated_at,
  });

  const faqSchema =
    blog.faqs.length > 0
      ? buildFaqSchema(
          blog.faqs.map((f) => ({ question: f.question, answer: f.answer }))
        )
      : null;

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: blog.title },
        ]}
      />

      <main className="bg-white pb-16">
        <article className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="mb-5">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-mmt-green hover:underline"
            >
              <span aria-hidden="true">←</span>
              Back to All Education Guides
            </Link>
          </div>

          {/* Article Header */}
          <header className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {blog.category && (
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 rounded-full border border-mmt-gold/50 bg-mmt-neutral px-3 py-1 font-bold text-mmt-green transition hover:border-mmt-green"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-mmt-gold" aria-hidden="true" />
                  {blog.category.name}
                </Link>
              )}
              <span className="inline-flex items-center gap-1 text-slate-600">
                {blog.reading_time_minutes} min read
              </span>
            </div>

            <SplitHeading
              as="h1"
              greenText={blogGreenTitle}
              blackText={blogBlackTitle}
              align="left"
              immediate
              showGoldLine
              className="mt-4 text-2xl leading-tight sm:text-4xl lg:text-[42px] lg:leading-[1.16]"
            />

            {blog.short_description && (
              <p className="mt-4 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
                {blog.short_description}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-slate-100 py-3.5 text-xs text-slate-600 sm:text-sm">
              <span className="font-medium text-mmt-black">
                By {blog.author_name || 'MMT Education Editorial Team'}
              </span>
              <span>Published: {publishedDate}</span>
              {updatedDate && <span>Updated: {updatedDate}</span>}
            </div>
          </header>

          {/* Featured Image */}
          {blog.featured_image_url && (
            <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-mmt-neutral shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={blog.featured_image_url}
                alt={blog.title}
                width={1200}
                height={675}
                className="aspect-[16/9] max-h-[480px] w-full object-cover object-center"
              />
            </div>
          )}

          {/* Body + Sticky Table of Contents */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Sidebar TOC on Desktop / Collapsible-Clean Top Box on Mobile */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:order-2 space-y-6">
              {blog.table_of_contents.length > 0 && (
                <nav
                  aria-label="Table of Contents"
                  className="rounded-2xl border border-slate-200 bg-mmt-neutral/60 p-5"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-mmt-green">
                    Table of Contents
                  </div>
                  <div className="mt-2 h-0.5 w-10 rounded-full bg-mmt-gold" aria-hidden="true" />
                  <ol className="mt-3.5 space-y-2 text-sm">
                    {blog.table_of_contents.map((item) => (
                      <li
                        key={item.id}
                        className={item.level === 3 ? 'pl-3.5 text-xs text-slate-600' : 'font-medium text-mmt-black'}
                      >
                        <a
                          href={`#${item.id}`}
                          className="block leading-snug transition hover:text-mmt-green hover:underline"
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Quick Explore Box */}
              <div className="rounded-2xl border border-mmt-green/20 bg-white p-5 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-wider text-mmt-green">
                  MMT Discovery Shortcuts
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  Compare verified colleges, annual fees, and approved seats directly on MMT Education.
                </p>
                <div className="mt-4 flex flex-col gap-2.5 text-xs font-semibold">
                  <Link
                    href="/colleges?region=delhi-ncr"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                  >
                    <span>Explore Delhi NCR Colleges</span>
                    <span className="text-mmt-gold" aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/compare"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                  >
                    <span>Compare Colleges Side by Side</span>
                    <span className="text-mmt-gold" aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/colleges?state=Uttar%20Pradesh&city=Greater%20Noida"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                  >
                    <span>Colleges in Greater Noida</span>
                    <span className="text-mmt-gold" aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/colleges?state=Uttar%20Pradesh&city=Noida"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                  >
                    <span>Colleges in Noida</span>
                    <span className="text-mmt-gold" aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/colleges?state=Uttar%20Pradesh&stream=Engineering"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-mmt-black transition hover:border-mmt-green hover:text-mmt-green"
                  >
                    <span>B.Tech Colleges in UP</span>
                    <span className="text-mmt-gold" aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/free-counselling"
                    className="mt-1 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-mmt-forest"
                  >
                    <span>Book Free Counselling</span>
                    <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </aside>

            {/* Main Article Body */}
            <div className="min-w-0 lg:col-span-8 lg:order-1">
              <div
                className="space-y-5 text-[15.5px] leading-relaxed text-slate-700 sm:text-base [&_a]:font-semibold [&_a]:text-mmt-green [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-mmt-forest [&_h2]:mt-8 [&_h2]:scroll-mt-24 [&_h2]:border-b [&_h2]:border-slate-100 [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-mmt-black sm:[&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:scroll-mt-24 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-mmt-green [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ol>li]:list-decimal [&_strong]:font-semibold [&_strong]:text-mmt-black [&_table]:my-6 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:rounded-xl [&_table]:border [&_table]:border-slate-200 [&_td]:border-t [&_td]:border-slate-100 [&_td]:px-4 [&_td]:py-3 [&_td]:text-sm [&_th]:bg-mmt-neutral [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:text-xs [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-mmt-green [&_ul]:space-y-2"
                dangerouslySetInnerHTML={{ __html: blog.content_html }}
              />

              {/* Tags */}
              {blog.tags.length > 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Topics:
                  </span>
                  {blog.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-slate-200 bg-mmt-neutral px-3 py-1 text-xs font-medium text-mmt-black"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Topic-Specific FAQ Section */}
              {blog.faqs.length > 0 && (
                <section
                  aria-labelledby="blog-faq-heading"
                  className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
                >
                  <SplitHeading
                    as="h2"
                    id="blog-faq-heading"
                    greenText="Frequently Asked"
                    blackText="Questions"
                    align="left"
                    className="text-xl sm:text-2xl"
                  />
                  <div className="mt-5 space-y-3">
                    {blog.faqs.map((faq) => (
                      <details
                        key={faq.id}
                        className="group rounded-xl border border-slate-200 bg-white transition hover:border-mmt-green/35"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-bold text-mmt-black transition hover:text-mmt-green sm:text-base [&::-webkit-details-marker]:hidden">
                          <span>{faq.question}</span>
                          <span
                            aria-hidden="true"
                            className="shrink-0 text-base text-mmt-green transition-transform duration-200 group-open:rotate-180"
                          >
                            ▾
                          </span>
                        </summary>
                        <div className="border-t border-slate-100 px-4 py-3.5 text-sm leading-relaxed text-slate-600">
                          {faq.answer}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Final Counselling CTA */}
              <section
                aria-labelledby="blog-cta-heading"
                className="relative mt-10 overflow-hidden rounded-3xl border border-mmt-green/20 bg-white p-6 text-center shadow-md sm:p-8 sm:text-left"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-mmt-gold" aria-hidden="true" />
                <SplitHeading
                  as="h2"
                  id="blog-cta-heading"
                  greenText="Need Help Shortlisting"
                  blackText="Your Ideal College?"
                  align="left"
                  mobileCenter="sm"
                  className="text-xl sm:text-2xl"
                />
                <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:mx-0 sm:text-base">
                  Connect with MMT Education advisors for transparent guidance on course
                  eligibility, annual tuition costs, and admission deadlines across Noida,
                  Greater Noida, and Delhi NCR.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                  <Link
                    href="/free-counselling"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-mmt-green px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:border-mmt-gold/70 hover:bg-mmt-forest"
                  >
                    <span>Get Free Counselling</span>
                    <span className="text-mmt-gold-soft" aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/colleges"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-mmt-green bg-white px-5 py-2.5 text-sm font-semibold text-mmt-green transition hover:border-mmt-gold hover:bg-mmt-tint/50"
                  >
                    <span>Compare Colleges</span>
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </article>

        {/* Recommended Blogs */}
        {recommended.length > 0 && (
          <section
            aria-labelledby="recommended-blogs-heading"
            className="mx-auto mt-14 max-w-7xl border-t border-slate-100 px-4 pt-12 sm:px-6 lg:px-8"
          >
            <div className="mb-6 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
              <div>
                <SplitHeading
                  as="h2"
                  id="recommended-blogs-heading"
                  greenText="Recommended"
                  blackText="Education Guides"
                  align="left"
                  mobileCenter="sm"
                  className="text-2xl sm:text-3xl"
                />
                <div className="mx-auto mt-2 h-0.5 w-14 rounded-full bg-mmt-gold sm:mx-0" aria-hidden="true" />
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-mmt-green hover:underline"
              >
                <span>View All Guides</span>
                <span className="text-mmt-gold" aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommended.map((item) => (
                <BlogCard key={item.id} blog={item} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

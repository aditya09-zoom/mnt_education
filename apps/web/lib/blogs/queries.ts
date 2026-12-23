import fs from 'node:fs';
import path from 'node:path';
import { createPublicSupabaseClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { sanitizeRichHtml, stripHtml } from '@/lib/colleges/format';
import type {
  BlogCategoryItem,
  BlogDetail,
  BlogFaqItem,
  BlogListItem,
  BlogListingResult,
  BlogTocItem,
} from './types';

function slugifyHeading(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function resolveLocalBlogImage(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('/images/blog/')) return null;
  const cleanPath = trimmed.split('?')[0].split('#')[0];
  const relPath = cleanPath.replace(/^\/+/, '');
  const inWeb = path.join(process.cwd(), 'public', relPath);
  const fromRoot = path.join(process.cwd(), 'apps', 'web', 'public', relPath);
  if (fs.existsSync(inWeb) || fs.existsSync(fromRoot)) {
    return cleanPath;
  }
  return null;
}

export function computeReadingTimeMinutes(html: string): number {
  const plain = stripHtml(html);
  if (!plain) return 4;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 210));
}

/**
 * Sanitizes article HTML, adds anchor IDs onto h2/h3 headings, and returns TOC entries.
 */
export function prepareBlogHtmlAndToc(rawHtml: string): {
  contentHtml: string;
  toc: BlogTocItem[];
} {
  const safeHtml = sanitizeRichHtml(rawHtml);
  const toc: BlogTocItem[] = [];
  const usedIds = new Map<string, number>();

  const processed = safeHtml.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_full, levelStr: string, attrs: string, innerHtml: string) => {
      const level = Number(levelStr) === 3 ? 3 : 2;
      const text = stripHtml(innerHtml);
      if (!text) return _full;

      const existingIdMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      let baseId = existingIdMatch ? existingIdMatch[1] : slugifyHeading(text) || `section-${toc.length + 1}`;
      const seenCount = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, seenCount + 1);
      if (seenCount > 0) baseId = `${baseId}-${seenCount + 1}`;

      toc.push({ id: baseId, title: text, level });
      const cleanedAttrs = attrs.replace(/\sid=["'][^"']*["']/gi, '').trim();
      return `<h${level}${cleanedAttrs ? ` ${cleanedAttrs}` : ''} id="${baseId}">${innerHtml}</h${level}>`;
    }
  );

  return { contentHtml: processed, toc };
}

function mapCategory(raw: unknown): BlogListItem['category'] {
  const row = Array.isArray(raw) ? raw[0] : raw;
  if (!row || typeof row !== 'object') return null;
  const cat = row as Record<string, unknown>;
  if (!cat.id || !cat.name) return null;
  return {
    id: String(cat.id),
    name: String(cat.name),
    slug: String(cat.slug ?? slugifyHeading(String(cat.name))),
  };
}

function mapBlogListItem(
  row: Record<string, unknown>,
  focusKeywordMap: Map<string, string>
): BlogListItem {
  const id = String(row.id);
  const rawImg = resolveLocalBlogImage(row.featured_image_url);
  return {
    id,
    title: String(row.title ?? ''),
    slug: String(row.slug ?? ''),
    short_description: row.short_description ? String(row.short_description) : null,
    featured_image_url: rawImg,
    author_name: row.author_name ? String(row.author_name) : 'MMT Education Editorial Team',
    category: mapCategory(row.blog_categories),
    tags: Array.isArray(row.tags) ? row.tags.map(String).filter(Boolean) : [],
    primary_keyword: focusKeywordMap.get(id) ?? null,
    reading_time_minutes: computeReadingTimeMinutes(String(row.content ?? '')),
    published_at: row.published_at ? String(row.published_at) : row.created_at ? String(row.created_at) : null,
    updated_at: row.updated_at ? String(row.updated_at) : null,
  };
}

export async function queryPublishedBlogs(params: {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<BlogListingResult> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, Math.min(100, params.limit ?? 50));
  const q = (params.q ?? '').trim().toLowerCase();
  const categorySlug = (params.category ?? '').trim().toLowerCase();

  if (!isSupabaseServerConfigured()) {
    return {
      items: [],
      featured: null,
      categories: [],
      total: 0,
      page,
      limit,
      totalPages: 0,
      error: 'Database configuration missing.',
    };
  }

  try {
    const supabase = createPublicSupabaseClient();
    const [{ data: rows, error }, { data: catRows }, { data: seoRows }] = await Promise.all([
      supabase
        .from('blogs')
        .select(
          'id, title, slug, short_description, featured_image_url, author_name, tags, content, published_at, updated_at, created_at, blog_categories(id, name, slug, description)'
        )
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null)
        .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }),
      supabase.from('blog_categories').select('id, name, slug, description').order('name'),
      supabase
        .from('seo_metadata')
        .select('entity_id, focus_keyword')
        .eq('entity_type', 'blog'),
    ]);

    if (error) {
      return {
        items: [],
        featured: null,
        categories: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
        error: error.message,
      };
    }

    const focusKeywordMap = new Map<string, string>();
    for (const s of (seoRows as Array<Record<string, unknown>> | null) ?? []) {
      if (s.entity_id && s.focus_keyword) {
        focusKeywordMap.set(String(s.entity_id), String(s.focus_keyword));
      }
    }

    const allItems = ((rows as Array<Record<string, unknown>> | null) ?? []).map((row) =>
      mapBlogListItem(row, focusKeywordMap)
    );

    const catCounts = new Map<string, number>();
    for (const item of allItems) {
      if (item.category?.slug) {
        catCounts.set(item.category.slug, (catCounts.get(item.category.slug) ?? 0) + 1);
      }
    }

    const categories: BlogCategoryItem[] = (
      (catRows as Array<Record<string, unknown>> | null) ?? []
    )
      .map((c) => {
        const slug = String(c.slug ?? '');
        return {
          id: String(c.id),
          name: String(c.name ?? ''),
          slug,
          description: c.description ? String(c.description) : null,
          count: catCounts.get(slug) ?? 0,
        };
      })
      .filter((c) => c.count > 0);

    const filtered = allItems.filter((item) => {
      if (categorySlug && item.category?.slug !== categorySlug) return false;
      if (q) {
        const haystack = [
          item.title,
          item.short_description ?? '',
          item.primary_keyword ?? '',
          item.category?.name ?? '',
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const showFeatured = !q && !categorySlug && page === 1 && filtered.length > 0;
    const featured = showFeatured ? filtered[0] : null;
    const listPool = showFeatured ? filtered.slice(1) : filtered;

    const total = listPool.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = listPool.slice(start, start + limit);

    return {
      items,
      featured,
      categories,
      total,
      page: safePage,
      limit,
      totalPages,
    };
  } catch (err) {
    return {
      items: [],
      featured: null,
      categories: [],
      total: 0,
      page,
      limit,
      totalPages: 0,
      error: err instanceof Error ? err.message : 'Unable to load blog articles.',
    };
  }
}

export async function getPublishedBlogBySlug(slug: string): Promise<BlogDetail | null> {
  if (!isSupabaseServerConfigured()) return null;

  try {
    const supabase = createPublicSupabaseClient();
    const { data: row, error } = await supabase
      .from('blogs')
      .select(
        'id, title, slug, short_description, featured_image_url, author_name, tags, content, related_college_ids, seo_title, seo_description, canonical_url, published_at, updated_at, created_at, blog_categories(id, name, slug)'
      )
      .eq('slug', slug)
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .maybeSingle();

    if (error || !row) return null;

    const r = row as Record<string, unknown>;
    const blogId = String(r.id);

    const [{ data: seoRow }, { data: faqRows }] = await Promise.all([
      supabase
        .from('seo_metadata')
        .select(
          'meta_title, meta_description, focus_keyword, canonical_url, robots_index, robots_follow'
        )
        .eq('entity_type', 'blog')
        .eq('entity_id', blogId)
        .maybeSingle(),
      supabase
        .from('faqs')
        .select('id, question, answer, display_order')
        .eq('category', `blog:${slug}`)
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
    ]);

    const { contentHtml, toc } = prepareBlogHtmlAndToc(String(r.content ?? ''));
    const seo = (seoRow as Record<string, unknown> | null) ?? null;

    const focusMap = new Map<string, string>();
    if (seo?.focus_keyword) {
      focusMap.set(blogId, String(seo.focus_keyword));
    }
    const baseItem = mapBlogListItem(r, focusMap);

    const faqs: BlogFaqItem[] = (
      (faqRows as Array<Record<string, unknown>> | null) ?? []
    ).map((f) => ({
      id: String(f.id),
      question: String(f.question ?? ''),
      answer: String(f.answer ?? ''),
    }));

    return {
      ...baseItem,
      content_html: contentHtml,
      table_of_contents: toc,
      faqs,
      related_college_ids: Array.isArray(r.related_college_ids)
        ? r.related_college_ids.map(String)
        : [],
      seo_title:
        (seo?.meta_title ? String(seo.meta_title) : null) ||
        (r.seo_title ? String(r.seo_title) : null),
      seo_description:
        (seo?.meta_description ? String(seo.meta_description) : null) ||
        (r.seo_description ? String(r.seo_description) : null),
      canonical_url:
        (seo?.canonical_url ? String(seo.canonical_url) : null) ||
        (r.canonical_url ? String(r.canonical_url) : null),
      robots_index: seo?.robots_index != null ? Boolean(seo.robots_index) : true,
      robots_follow: seo?.robots_follow != null ? Boolean(seo.robots_follow) : true,
    };
  } catch {
    return null;
  }
}

export async function getRecommendedBlogs(params: {
  excludeBlogId: string;
  categoryId?: string | null;
  tags?: string[];
  limit?: number;
}): Promise<BlogListItem[]> {
  if (!isSupabaseServerConfigured()) return [];
  const limit = params.limit ?? 3;

  try {
    const supabase = createPublicSupabaseClient();
    const [{ data: rows }, { data: seoRows }] = await Promise.all([
      supabase
        .from('blogs')
        .select(
          'id, title, slug, short_description, featured_image_url, author_name, tags, content, published_at, updated_at, created_at, category_id, blog_categories(id, name, slug)'
        )
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null)
        .neq('id', params.excludeBlogId)
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(24),
      supabase
        .from('seo_metadata')
        .select('entity_id, focus_keyword')
        .eq('entity_type', 'blog'),
    ]);

    const focusMap = new Map<string, string>();
    for (const s of (seoRows as Array<Record<string, unknown>> | null) ?? []) {
      if (s.entity_id && s.focus_keyword) {
        focusMap.set(String(s.entity_id), String(s.focus_keyword));
      }
    }

    const tagSet = new Set((params.tags ?? []).map((t) => t.toLowerCase()));
    const scored = ((rows as Array<Record<string, unknown>> | null) ?? []).map((row) => {
      const item = mapBlogListItem(row, focusMap);
      let score = 0;
      if (params.categoryId && String(row.category_id ?? '') === params.categoryId) {
        score += 10;
      }
      for (const t of item.tags) {
        if (tagSet.has(t.toLowerCase())) score += 2;
      }
      return { item, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.item);
  } catch {
    return [];
  }
}

export async function getPublishedBlogSlugsForSitemap(): Promise<
  Array<{ slug: string; updated_at: string | null }>
> {
  if (!isSupabaseServerConfigured()) return [];

  try {
    const supabase = createPublicSupabaseClient();
    const { data } = await supabase
      .from('blogs')
      .select('slug, updated_at, published_at')
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .order('published_at', { ascending: false });

    return ((data as Array<Record<string, unknown>> | null) ?? []).map((r) => ({
      slug: String(r.slug),
      updated_at: r.updated_at ? String(r.updated_at) : r.published_at ? String(r.published_at) : null,
    }));
  } catch {
    return [];
  }
}

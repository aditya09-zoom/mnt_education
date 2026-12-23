export interface BlogCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  count: number;
}

export interface BlogTocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface BlogFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BlogListItem {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  featured_image_url: string | null;
  author_name: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  tags: string[];
  primary_keyword: string | null;
  reading_time_minutes: number;
  published_at: string | null;
  updated_at: string | null;
}

export interface BlogDetail extends BlogListItem {
  content_html: string;
  table_of_contents: BlogTocItem[];
  faqs: BlogFaqItem[];
  related_college_ids: string[];
  seo_title: string | null;
  seo_description: string | null;
  canonical_url: string | null;
  robots_index: boolean;
  robots_follow: boolean;
}

export interface BlogListingResult {
  items: BlogListItem[];
  featured: BlogListItem | null;
  categories: BlogCategoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  error?: string;
}

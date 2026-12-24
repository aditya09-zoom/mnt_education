import type { SupabaseClient } from '@supabase/supabase-js';

export function isUniqueViolationError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  if (err.code === '23505') return true;
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('duplicate key') || msg.includes('already exists') || msg.includes('unique constraint');
}

export async function findDuplicateCollege(
  supabase: SupabaseClient,
  opts: { name: string; slug: string; excludeId?: string }
): Promise<string | null> {
  const cleanName = opts.name.trim();
  const cleanSlug = opts.slug.trim().toLowerCase();

  let slugQuery = supabase
    .from('colleges')
    .select('id, name, slug')
    .is('deleted_at', null)
    .ilike('slug', cleanSlug)
    .limit(1);
  if (opts.excludeId) slugQuery = slugQuery.neq('id', opts.excludeId);
  const { data: slugMatch } = await slugQuery;
  if (slugMatch && slugMatch.length > 0) {
    return `Data already present: A college with slug "${cleanSlug}" already exists (${slugMatch[0].name}).`;
  }

  let nameQuery = supabase
    .from('colleges')
    .select('id, name')
    .is('deleted_at', null)
    .ilike('name', cleanName)
    .limit(1);
  if (opts.excludeId) nameQuery = nameQuery.neq('id', opts.excludeId);
  const { data: nameMatch } = await nameQuery;
  if (nameMatch && nameMatch.length > 0) {
    return `Data already present: College "${nameMatch[0].name}" already exists.`;
  }

  return null;
}

export async function findDuplicateByNameOrSlug(
  supabase: SupabaseClient,
  opts: {
    table: 'courses' | 'exams' | 'blogs';
    nameColumn: 'name' | 'title';
    nameValue: string;
    slugValue: string;
    label: string;
    excludeId?: string;
  }
): Promise<string | null> {
  const cleanName = opts.nameValue.trim();
  const cleanSlug = opts.slugValue.trim().toLowerCase();

  let slugQuery = supabase
    .from(opts.table)
    .select(`id, ${opts.nameColumn}, slug`)
    .is('deleted_at', null)
    .ilike('slug', cleanSlug)
    .limit(1);
  if (opts.excludeId) slugQuery = slugQuery.neq('id', opts.excludeId);
  const { data: slugMatch } = await slugQuery;
  if (slugMatch && slugMatch.length > 0) {
    return `Data already present: ${opts.label} with slug "${cleanSlug}" already exists.`;
  }

  let nameQuery = supabase
    .from(opts.table)
    .select(`id, ${opts.nameColumn}`)
    .is('deleted_at', null)
    .ilike(opts.nameColumn, cleanName)
    .limit(1);
  if (opts.excludeId) nameQuery = nameQuery.neq('id', opts.excludeId);
  const { data: nameMatch } = await nameQuery;
  if (nameMatch && nameMatch.length > 0) {
    return `Data already present: ${opts.label} "${cleanName}" already exists.`;
  }

  return null;
}

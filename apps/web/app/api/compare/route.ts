import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ensureStudentProfile } from '@/lib/student/profile';
import { getCollegesForComparison } from '@/lib/colleges/queries';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_COMPARE_COLLEGES = 4;

function sanitizeUniqueIds(raw: unknown[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of raw) {
    if (typeof val !== 'string') continue;
    const trimmed = val.trim();
    if (!UUID_RE.test(trimmed) || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

async function filterPublishedIds(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  ids: string[]
): Promise<string[]> {
  if (ids.length === 0) return [];
  const { data } = await supabase
    .from('colleges')
    .select('id')
    .eq('status', 'PUBLISHED')
    .is('deleted_at', null)
    .in('id', ids);

  const validSet = new Set((data ?? []).map((r) => String(r.id)));
  return ids.filter((id) => validSet.has(id));
}

async function syncComparisonRecord(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  nextIds: string[]
) {
  const { data: existingRows, error: fetchErr } = await supabase
    .from('college_comparisons')
    .select('id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (fetchErr) throw new Error(fetchErr.message);

  let comparisonId: string;

  if (existingRows && existingRows.length > 0) {
    comparisonId = String(existingRows[0].id);

    if (existingRows.length > 1) {
      const staleIds = existingRows.slice(1).map((r) => String(r.id));
      await supabase.from('college_comparisons').delete().in('id', staleIds);
    }

    const { error: updErr } = await supabase
      .from('college_comparisons')
      .update({ college_ids: nextIds })
      .eq('id', comparisonId)
      .eq('user_id', userId);

    if (updErr) throw new Error(updErr.message);
  } else {
    const { data: inserted, error: insErr } = await supabase
      .from('college_comparisons')
      .insert({
        user_id: userId,
        college_ids: nextIds,
      })
      .select('id')
      .single();

    if (insErr || !inserted) {
      throw new Error(insErr?.message || 'Unable to create comparison record.');
    }
    comparisonId = String(inserted.id);
  }

  await supabase
    .from('comparison_colleges')
    .delete()
    .eq('comparison_id', comparisonId);

  if (nextIds.length > 0) {
    const joinRows = nextIds.map((collegeId, index) => ({
      comparison_id: comparisonId,
      college_id: collegeId,
      sort_order: index,
    }));
    const { error: joinErr } = await supabase
      .from('comparison_colleges')
      .insert(joinRows);

    if (joinErr) throw new Error(joinErr.message);
  }
}

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: 'Please log in to view your college comparison.' },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const idsParam = url.searchParams.get('ids');
  const includeDetails = url.searchParams.get('includeColleges') !== '0';

  if (idsParam !== null) {
    const requestedIds = sanitizeUniqueIds(idsParam.split(',')).slice(
      0,
      MAX_COMPARE_COLLEGES
    );
    const validIds = await filterPublishedIds(supabase, requestedIds);
    const colleges = includeDetails ? await getCollegesForComparison(validIds) : [];
    return NextResponse.json({
      collegeIds: validIds,
      colleges,
      source: 'query',
    });
  }

  const { data: row } = await supabase
    .from('college_comparisons')
    .select('college_ids')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const rawIds = Array.isArray(row?.college_ids) ? row.college_ids : [];
  const validIds = await filterPublishedIds(
    supabase,
    sanitizeUniqueIds(rawIds).slice(0, MAX_COMPARE_COLLEGES)
  );
  const colleges = includeDetails ? await getCollegesForComparison(validIds) : [];

  return NextResponse.json({
    collegeIds: validIds,
    colleges,
    source: 'account',
  });
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Please log in to sync your comparison list.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      college_id?: unknown;
      college_ids?: unknown;
      merge?: unknown;
    };

    const { data: existingRow } = await supabase
      .from('college_comparisons')
      .select('college_ids')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const currentIds = sanitizeUniqueIds(
      Array.isArray(existingRow?.college_ids) ? existingRow.college_ids : []
    ).slice(0, MAX_COMPARE_COLLEGES);

    let nextIds = currentIds;

    if (typeof body.college_id === 'string') {
      const targetId = body.college_id.trim();
      if (!UUID_RE.test(targetId)) {
        return NextResponse.json(
          { error: 'Invalid college identifier.' },
          { status: 400 }
        );
      }

      const valid = await filterPublishedIds(supabase, [targetId]);
      if (valid.length === 0) {
        return NextResponse.json(
          { error: 'Selected college is not available.' },
          { status: 404 }
        );
      }

      if (!currentIds.includes(targetId)) {
        if (currentIds.length >= MAX_COMPARE_COLLEGES) {
          return NextResponse.json(
            {
              error: 'You can compare up to 4 colleges at a time.',
              code: 'COMPARE_LIMIT_REACHED',
              collegeIds: currentIds,
            },
            { status: 400 }
          );
        }
        nextIds = [...currentIds, targetId];
      }
    } else if (Array.isArray(body.college_ids)) {
      const incoming = await filterPublishedIds(
        supabase,
        sanitizeUniqueIds(body.college_ids)
      );

      if (body.merge === true) {
        const merged: string[] = [...currentIds];
        for (const id of incoming) {
          if (!merged.includes(id) && merged.length < MAX_COMPARE_COLLEGES) {
            merged.push(id);
          }
        }
        nextIds = merged;
      } else {
        if (incoming.length > MAX_COMPARE_COLLEGES) {
          return NextResponse.json(
            {
              error: 'You can compare up to 4 colleges at a time.',
              code: 'COMPARE_LIMIT_REACHED',
            },
            { status: 400 }
          );
        }
        nextIds = incoming;
      }
    } else {
      return NextResponse.json(
        { error: 'Provide college_id or college_ids.' },
        { status: 400 }
      );
    }

    await ensureStudentProfile(supabase, user);
    await syncComparisonRecord(supabase, user.id, nextIds);

    const colleges = await getCollegesForComparison(nextIds);

    return NextResponse.json({
      collegeIds: nextIds,
      colleges,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to save comparison.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Please log in to manage your comparison list.' },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const clearAll = url.searchParams.get('all') === 'true';
    let collegeId = url.searchParams.get('collegeId')?.trim() ?? '';

    if (!clearAll && !collegeId) {
      try {
        const body = (await request.json()) as { college_id?: unknown };
        if (typeof body.college_id === 'string') {
          collegeId = body.college_id.trim();
        }
      } catch {
        // Optional JSON body
      }
    }

    if (!clearAll && !UUID_RE.test(collegeId)) {
      return NextResponse.json(
        { error: 'Invalid college identifier.' },
        { status: 400 }
      );
    }

    const { data: existingRow } = await supabase
      .from('college_comparisons')
      .select('college_ids')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const currentIds = sanitizeUniqueIds(
      Array.isArray(existingRow?.college_ids) ? existingRow.college_ids : []
    ).slice(0, MAX_COMPARE_COLLEGES);

    const nextIds = clearAll ? [] : currentIds.filter((id) => id !== collegeId);

    await ensureStudentProfile(supabase, user);
    await syncComparisonRecord(supabase, user.id, nextIds);

    const colleges = await getCollegesForComparison(nextIds);

    return NextResponse.json({
      collegeIds: nextIds,
      colleges,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update comparison.' },
      { status: 500 }
    );
  }
}

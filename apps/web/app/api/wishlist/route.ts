import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ensureStudentProfile } from '@/lib/student/profile';
import { getCollegesForWishlist } from '@/lib/colleges/queries';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: 'Please log in to view your wishlist.' },
      { status: 401 }
    );
  }

  const { data: rows, error } = await supabase
    .from('saved_colleges')
    .select('college_id, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const collegeIds = (rows ?? []).map((r) => String(r.college_id));
  const includeColleges =
    new URL(request.url).searchParams.get('includeColleges') === '1';

  const colleges = includeColleges ? await getCollegesForWishlist(collegeIds) : undefined;

  return NextResponse.json({
    collegeIds,
    colleges,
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
        { error: 'Please log in or create an account to save colleges.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { college_id?: unknown };
    const collegeId = typeof body.college_id === 'string' ? body.college_id.trim() : '';

    if (!UUID_RE.test(collegeId)) {
      return NextResponse.json({ error: 'Invalid college identifier.' }, { status: 400 });
    }

    const { data: college, error: collegeErr } = await supabase
      .from('colleges')
      .select('id, name')
      .eq('id', collegeId)
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .maybeSingle();

    if (collegeErr || !college) {
      return NextResponse.json(
        { error: 'Selected college is not available.' },
        { status: 404 }
      );
    }

    await ensureStudentProfile(supabase, user);

    const { error: upsertErr } = await supabase
      .from('saved_colleges')
      .upsert(
        {
          user_id: user.id,
          college_id: collegeId,
        },
        { onConflict: 'user_id,college_id', ignoreDuplicates: true }
      );

    if (upsertErr) {
      return NextResponse.json({ error: upsertErr.message }, { status: 500 });
    }

    const { data: rows } = await supabase
      .from('saved_colleges')
      .select('college_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    return NextResponse.json({
      saved: true,
      collegeId,
      collegeName: String(college.name),
      collegeIds: (rows ?? []).map((r) => String(r.college_id)),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to update wishlist.' },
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
        { error: 'Please log in to manage your wishlist.' },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    let collegeId = url.searchParams.get('collegeId')?.trim() ?? '';

    if (!collegeId) {
      try {
        const body = (await request.json()) as { college_id?: unknown };
        if (typeof body.college_id === 'string') {
          collegeId = body.college_id.trim();
        }
      } catch {
        // Optional body when query parameter is used
      }
    }

    if (!UUID_RE.test(collegeId)) {
      return NextResponse.json({ error: 'Invalid college identifier.' }, { status: 400 });
    }

    const { error: deleteErr } = await supabase
      .from('saved_colleges')
      .delete()
      .eq('user_id', user.id)
      .eq('college_id', collegeId);

    if (deleteErr) {
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    const { data: rows } = await supabase
      .from('saved_colleges')
      .select('college_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    return NextResponse.json({
      removed: true,
      collegeId,
      collegeIds: (rows ?? []).map((r) => String(r.college_id)),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to remove college.' },
      { status: 500 }
    );
  }
}

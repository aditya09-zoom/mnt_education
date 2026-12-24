import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  restoreSoftOrPendingRecords,
  UNDO_MODULE_CONFIG,
  type UndoModuleKey,
} from '@/lib/undo';

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    module?: string;
    ids?: string[];
    id?: string;
    deleteToken?: string;
  };

  const mod = body.module as UndoModuleKey | undefined;
  if (!mod || !(mod in UNDO_MODULE_CONFIG)) {
    return NextResponse.json(
      { success: false, error: 'Unsupported module for restore' },
      { status: 400 }
    );
  }

  const cfg = UNDO_MODULE_CONFIG[mod];
  const { session, error } = await requireAdminApi(cfg.permission);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const ids = Array.isArray(body.ids)
    ? body.ids.filter(Boolean)
    : body.id
      ? [body.id]
      : [];

  const supabase = await createServerSupabaseClient();
  const res = await restoreSoftOrPendingRecords({
    supabase,
    module: mod,
    ids,
    deleteToken: body.deleteToken,
    adminId: session.userId,
  });

  if (!res.ok) {
    return NextResponse.json(
      { success: false, error: res.error || 'Restore failed' },
      { status: res.status || 400 }
    );
  }

  return NextResponse.json({
    success: true,
    restoredCount: res.restoredCount ?? ids.length,
  });
}

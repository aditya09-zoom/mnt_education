import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { UNDO_MODULE_CONFIG, type UndoModuleKey } from '@/lib/undo';

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    module?: string;
    deleteToken?: string;
  };

  const mod = body.module as UndoModuleKey | undefined;
  if (!mod || !(mod in UNDO_MODULE_CONFIG) || !body.deleteToken) {
    return NextResponse.json(
      { success: false, error: 'Valid module and deleteToken are required' },
      { status: 400 }
    );
  }

  const cfg = UNDO_MODULE_CONFIG[mod];
  const { error } = await requireAdminApi(cfg.permission);
  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }

  const supabase = await createServerSupabaseClient();
  const { data: logRow } = await supabase
    .from('activity_logs')
    .select('id, action, module, entity_id, metadata')
    .eq('id', body.deleteToken)
    .eq('module', mod)
    .maybeSingle();

  if (!logRow || logRow.action !== 'pending_delete') {
    return NextResponse.json({ success: true, skipped: true });
  }

  const targetId = String(logRow.entity_id || '');
  if (targetId) {
    const { error: delErr } = await supabase.from(cfg.table).delete().eq('id', targetId);
    if (delErr) {
      return NextResponse.json({ success: false, error: delErr.message }, { status: 400 });
    }
  }

  await supabase
    .from('activity_logs')
    .update({ action: 'deleted' })
    .eq('id', body.deleteToken);

  return NextResponse.json({ success: true });
}

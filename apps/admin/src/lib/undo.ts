import type { SupabaseClient } from '@supabase/supabase-js';
import { logActivity } from '@/lib/auth/session';

export const UNDO_SERVER_WINDOW_MS = 15_000;

export type UndoModuleKey =
  | 'colleges'
  | 'courses'
  | 'exams'
  | 'blogs'
  | 'enquiries'
  | 'admissions'
  | 'faqs'
  | 'scholarships'
  | 'reviews'
  | 'predictors';

export interface UndoModuleConfig {
  table: string;
  permission: string | string[];
  labelField: string;
  hasNativeSoftDelete: boolean;
}

export const UNDO_MODULE_CONFIG: Record<UndoModuleKey, UndoModuleConfig> = {
  colleges: {
    table: 'colleges',
    permission: 'colleges:write',
    labelField: 'name',
    hasNativeSoftDelete: true,
  },
  courses: {
    table: 'courses',
    permission: 'courses:write',
    labelField: 'name',
    hasNativeSoftDelete: true,
  },
  exams: {
    table: 'exams',
    permission: 'exams:write',
    labelField: 'name',
    hasNativeSoftDelete: true,
  },
  blogs: {
    table: 'blogs',
    permission: 'blogs:write',
    labelField: 'title',
    hasNativeSoftDelete: true,
  },
  enquiries: {
    table: 'enquiries',
    permission: 'enquiries:write',
    labelField: 'student_name',
    hasNativeSoftDelete: false,
  },
  admissions: {
    table: 'college_admissions',
    permission: 'admissions:write',
    labelField: 'notification_title',
    hasNativeSoftDelete: false,
  },
  faqs: {
    table: 'faqs',
    permission: 'faqs:write',
    labelField: 'question',
    hasNativeSoftDelete: false,
  },
  scholarships: {
    table: 'college_scholarships',
    permission: ['scholarships:write', 'colleges:write'],
    labelField: 'name',
    hasNativeSoftDelete: false,
  },
  reviews: {
    table: 'college_reviews',
    permission: ['reviews:write', 'colleges:write'],
    labelField: 'review_title',
    hasNativeSoftDelete: false,
  },
  predictors: {
    table: 'cutoff_data',
    permission: 'predictors:write',
    labelField: 'category_name',
    hasNativeSoftDelete: false,
  },
};

export function isMissingColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  if (err.code === '42703' || err.code === 'PGRST204') return true;
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('column') && (msg.includes('does not exist') || msg.includes('could not find'));
}

export async function safeSoftOrPendingDelete({
  supabase,
  module,
  id,
  adminId,
}: {
  supabase: SupabaseClient;
  module: UndoModuleKey;
  id: string;
  adminId: string;
}): Promise<{
  ok: boolean;
  mode?: 'soft' | 'pending';
  deleteToken?: string;
  label?: string;
  error?: string;
  status?: number;
}> {
  const cfg = UNDO_MODULE_CONFIG[module];
  const nowIso = new Date().toISOString();

  // Attempt soft delete (`deleted_at = NOW()`) first
  const softRes = await supabase
    .from(cfg.table)
    .update({ deleted_at: nowIso })
    .eq('id', id)
    .select(`id, ${cfg.labelField}`)
    .maybeSingle();

  if (!softRes.error) {
    if (!softRes.data) {
      return { ok: false, error: 'Record not found', status: 404 };
    }
    const label = String((softRes.data as unknown as Record<string, unknown>)[cfg.labelField] || id);
    await logActivity({
      adminId,
      action: 'deleted',
      module,
      entityId: id,
      entityLabel: label,
      metadata: { mode: 'soft', expiresAt: new Date(Date.now() + UNDO_SERVER_WINDOW_MS).toISOString() },
    });
    return { ok: true, mode: 'soft', label };
  }

  if (!isMissingColumnError(softRes.error)) {
    return { ok: false, error: softRes.error.message, status: 400 };
  }

  // Fallback for tables where `deleted_at` migration has not yet been applied:
  // Preserve record intact during the Undo window and store a server-side pending_delete token.
  const rowRes = await supabase
    .from(cfg.table)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (rowRes.error || !rowRes.data) {
    return { ok: false, error: rowRes.error?.message || 'Record not found', status: 404 };
  }

  const label = String((rowRes.data as Record<string, unknown>)[cfg.labelField] || id);
  const expiresAt = new Date(Date.now() + UNDO_SERVER_WINDOW_MS).toISOString();

  const { data: logRow, error: logErr } = await supabase
    .from('activity_logs')
    .insert({
      admin_id: adminId,
      action: 'pending_delete',
      module,
      entity_id: id,
      entity_label: label,
      metadata: { table: cfg.table, snapshot: rowRes.data, expiresAt },
    })
    .select('id')
    .single();

  if (logErr || !logRow) {
    return { ok: false, error: logErr?.message || 'Failed to queue deletion', status: 500 };
  }

  return { ok: true, mode: 'pending', deleteToken: logRow.id, label };
}

export async function restoreSoftOrPendingRecords({
  supabase,
  module,
  ids,
  deleteToken,
  adminId,
}: {
  supabase: SupabaseClient;
  module: UndoModuleKey;
  ids: string[];
  deleteToken?: string;
  adminId: string;
}): Promise<{ ok: boolean; restoredCount?: number; error?: string; status?: number }> {
  const cfg = UNDO_MODULE_CONFIG[module];
  const nowMs = Date.now();

  if (deleteToken) {
    const { data: logRow, error: logErr } = await supabase
      .from('activity_logs')
      .select('id, action, module, entity_id, entity_label, metadata, created_at')
      .eq('id', deleteToken)
      .eq('module', module)
      .maybeSingle();

    if (logErr || !logRow) {
      return { ok: false, error: 'Deletion record not found', status: 404 };
    }

    if (logRow.action !== 'pending_delete') {
      return { ok: false, error: 'Record was already restored or finalized', status: 409 };
    }

    const meta = (logRow.metadata ?? {}) as Record<string, unknown>;
    const expiresAtMs = meta.expiresAt ? new Date(String(meta.expiresAt)).getTime() : 0;
    if (expiresAtMs > 0 && nowMs > expiresAtMs) {
      return { ok: false, error: 'Undo window expired. Record can no longer be restored.', status: 410 };
    }

    const targetId = String(logRow.entity_id || ids[0] || '');
    const existingRes = await supabase
      .from(cfg.table)
      .select('id')
      .eq('id', targetId)
      .maybeSingle();

    if (!existingRes.data && meta.snapshot) {
      // Re-insert exact original row with original ID (prevents duplicates)
      const { error: insErr } = await supabase.from(cfg.table).insert(meta.snapshot);
      if (insErr) {
        return { ok: false, error: insErr.message, status: 400 };
      }
    }

    await supabase
      .from('activity_logs')
      .update({ action: 'restored' })
      .eq('id', deleteToken);

    await logActivity({
      adminId,
      action: 'restored',
      module,
      entityId: targetId,
      entityLabel: logRow.entity_label ?? undefined,
    });

    return { ok: true, restoredCount: 1 };
  }

  // Native soft-delete restore (`deleted_at = null`)
  if (!Array.isArray(ids) || ids.length === 0) {
    return { ok: false, error: 'No record IDs provided for restore', status: 400 };
  }

  const { data: rows, error: fetchErr } = await supabase
    .from(cfg.table)
    .select(`id, deleted_at, ${cfg.labelField}`)
    .in('id', ids);

  if (fetchErr) {
    return { ok: false, error: fetchErr.message, status: 400 };
  }

  const deletedRows = (rows ?? []).filter(
    (r) => (r as unknown as Record<string, unknown>).deleted_at != null
  );
  if (deletedRows.length === 0) {
    return {
      ok: false,
      error: 'Record is already active or permanently removed.',
      status: 409,
    };
  }

  const expired = deletedRows.some((r) => {
    const delAt = new Date(
      String((r as unknown as Record<string, unknown>).deleted_at)
    ).getTime();
    return Number.isFinite(delAt) && nowMs - delAt > UNDO_SERVER_WINDOW_MS;
  });

  if (expired) {
    return {
      ok: false,
      error: 'Undo window expired. Record can no longer be restored.',
      status: 410,
    };
  }

  const targetIds = deletedRows.map((r) => String((r as unknown as Record<string, unknown>).id));
  const { error: restoreErr } = await supabase
    .from(cfg.table)
    .update({ deleted_at: null })
    .in('id', targetIds);

  if (restoreErr) {
    return { ok: false, error: restoreErr.message, status: 400 };
  }

  for (const r of deletedRows) {
    const rec = r as unknown as Record<string, unknown>;
    await logActivity({
      adminId,
      action: 'restored',
      module,
      entityId: String(rec.id),
      entityLabel: rec[cfg.labelField] ? String(rec[cfg.labelField]) : undefined,
    });
  }

  return { ok: true, restoredCount: targetIds.length };
}

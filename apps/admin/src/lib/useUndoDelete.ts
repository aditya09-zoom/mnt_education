'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@/components/ui/ToastNotification';
import type { UndoModuleKey } from '@/lib/undo';

export const UNDO_WINDOW_MS = 10_000;

export function useUndoDelete({
  module,
  onAfterMutation,
  onPendingHide,
  onPendingUnhide,
}: {
  module: UndoModuleKey;
  onAfterMutation: () => Promise<void> | void;
  onPendingHide?: (id: string) => void;
  onPendingUnhide?: (id: string) => void;
}) {
  const { toast } = useToast();
  const commitTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timers = commitTimersRef.current;
    return () => {
      for (const t of timers.values()) clearTimeout(t);
      timers.clear();
    };
  }, []);

  const executeDelete = useCallback(
    async ({
      ids,
      endpoint,
      method = 'DELETE',
      body,
      successTitle,
      undoDescription,
    }: {
      ids: string[];
      endpoint: string;
      method?: 'DELETE' | 'POST';
      body?: Record<string, unknown>;
      successTitle: string;
      undoDescription?: string;
    }) => {
      setDeleting(true);
      try {
        const res = await fetch(endpoint, {
          method,
          ...(body
            ? {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
              }
            : {}),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || 'Delete failed');
        }

        const isPendingMode = json.mode === 'pending' && Boolean(json.deleteToken);
        const deleteToken = json.deleteToken as string | undefined;

        if (isPendingMode && deleteToken && ids[0]) {
          onPendingHide?.(ids[0]);
          const commitTimer = setTimeout(async () => {
            commitTimersRef.current.delete(deleteToken);
            try {
              await fetch('/api/delete-commit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ module, deleteToken }),
              });
            } finally {
              await onAfterMutation();
            }
          }, UNDO_WINDOW_MS);
          commitTimersRef.current.set(deleteToken, commitTimer);
        } else {
          await onAfterMutation();
        }

        toast({
          title: successTitle,
          description: undoDescription || 'Click Undo within 10 seconds to restore.',
          variant: 'success',
          durationMs: UNDO_WINDOW_MS,
          actionLabel: 'Undo',
          onAction: async () => {
            if (deleteToken) {
              const t = commitTimersRef.current.get(deleteToken);
              if (t) {
                clearTimeout(t);
                commitTimersRef.current.delete(deleteToken);
              }
            }
            const rRes = await fetch('/api/restore', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ module, ids, deleteToken }),
            });
            const rJson = await rRes.json();
            if (!rRes.ok || !rJson.success) {
              toast({
                title: 'Unable to restore record',
                description: rJson.error || 'Undo window may have expired.',
                variant: 'error',
              });
              return;
            }
            if (isPendingMode && ids[0]) {
              onPendingUnhide?.(ids[0]);
            }
            await onAfterMutation();
            toast({
              title: 'Record restored successfully',
              variant: 'info',
            });
          },
        });
        return true;
      } catch (err) {
        toast({
          title: err instanceof Error ? err.message : 'Delete failed',
          variant: 'error',
        });
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [module, onAfterMutation, onPendingHide, onPendingUnhide, toast]
  );

  return { executeDelete, deleting };
}

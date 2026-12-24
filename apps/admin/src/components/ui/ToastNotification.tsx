'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, RotateCcw, X } from 'lucide-react';
import { cn } from '@/utils/cn';

type ToastVariant = 'success' | 'error' | 'info';

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  actionLabel?: string;
  onAction?: () => Promise<void> | void;
  durationMs?: number;
}

interface ToastItem extends ToastOptions {
  id: string;
  createdAt: number;
  durationMs: number;
  actionBusy?: boolean;
}

interface ToastContextValue {
  toast: (opts: ToastOptions) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastCard({
  item,
  onDismiss,
  onRunAction,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
  onRunAction: (item: ToastItem) => void;
}) {
  const [remainingPct, setRemainingPct] = useState(100);

  useEffect(() => {
    if (!item.actionLabel || item.durationMs <= 0) return;
    const interval = setInterval(() => {
      const elapsed = Date.now() - item.createdAt;
      const pct = Math.max(0, 100 - (elapsed / item.durationMs) * 100);
      setRemainingPct(pct);
    }, 100);
    return () => clearInterval(interval);
  }, [item.actionLabel, item.createdAt, item.durationMs]);

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto relative overflow-hidden rounded-xl border bg-white p-4 shadow-lg transition-all',
        item.variant === 'success' && 'border-green-200',
        item.variant === 'error' && 'border-red-200',
        item.variant === 'info' && 'border-brand-border'
      )}
    >
      <div className="flex items-start gap-3">
        {item.variant === 'success' && (
          <CheckCircle2 className="h-5 w-5 text-brand-success shrink-0 mt-0.5" />
        )}
        {item.variant === 'error' && (
          <AlertCircle className="h-5 w-5 text-brand-danger shrink-0 mt-0.5" />
        )}
        {item.variant === 'info' && (
          <Info className="h-5 w-5 text-brand-blue shrink-0 mt-0.5" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-brand-navy">{item.title}</p>
          {item.description && (
            <p className="text-xs text-brand-secondary mt-0.5">{item.description}</p>
          )}
          {item.actionLabel && item.onAction && (
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                disabled={item.actionBusy}
                onClick={() => onRunAction(item)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue transition-colors disabled:opacity-50"
              >
                <RotateCcw className={cn('h-3.5 w-3.5', item.actionBusy && 'animate-spin')} />
                {item.actionBusy ? 'Restoring...' : item.actionLabel}
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          className="text-brand-secondary hover:text-brand-navy rounded p-0.5"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {item.actionLabel && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 bg-brand-blue/80 transition-[width] duration-100"
          style={{ width: `${remainingPct}%` }}
        />
      )}
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      variant = 'info',
      actionLabel,
      onAction,
      durationMs,
    }: ToastOptions) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const resolvedDuration = durationMs ?? (actionLabel ? 10000 : 4500);
      setToasts((prev) => [
        ...prev,
        {
          id,
          title,
          description,
          variant,
          actionLabel,
          onAction,
          createdAt: Date.now(),
          durationMs: resolvedDuration,
        },
      ]);
      const timer = setTimeout(() => dismissToast(id), resolvedDuration);
      timersRef.current.set(id, timer);
      return id;
    },
    [dismissToast]
  );

  const handleRunAction = useCallback(
    async (item: ToastItem) => {
      if (!item.onAction || item.actionBusy) return;
      const timer = timersRef.current.get(item.id);
      if (timer) {
        clearTimeout(timer);
        timersRef.current.delete(item.id);
      }
      setToasts((prev) =>
        prev.map((t) => (t.id === item.id ? { ...t, actionBusy: true } : t))
      );
      try {
        await item.onAction();
      } finally {
        dismissToast(item.id);
      }
    },
    [dismissToast]
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      for (const timer of map.values()) {
        clearTimeout(timer);
      }
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-5 right-0 sm:right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            onDismiss={dismissToast}
            onRunAction={handleRunAction}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

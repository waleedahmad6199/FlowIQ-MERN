/**
 * -------------------------------------------------------
 * File: use-confirm.tsx
 *
 * Purpose:
 * Custom React hook for imperative confirmation dialogs.
 *
 * Responsibilities:
 * - Return an asynchronous `confirm` function that yields a boolean
 * - Manage the open/close state of the internal `ConfirmDialog` component
 * - Expose the rendered dialog node for the calling component to mount
 * -------------------------------------------------------
 */
'use client';

import { useState, useCallback } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
}

export function useConfirm() {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [resolve, setResolve] = useState<((value: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    return new Promise((res) => {
      setOptions(opts);
      setOpen(true);
      setResolve(() => res);
    });
  }, []);

  const handleConfirm = useCallback(() => {
    setOpen(false);
    resolve?.(true);
  }, [resolve]);

  const handleCancel = useCallback(() => {
    setOpen(false);
    resolve?.(false);
  }, [resolve]);

  const dialog = options ? (
    <ConfirmDialog
      open={open}
      title={options.title}
      message={options.message}
      confirmLabel={options.confirmLabel}
      cancelLabel={options.cancelLabel}
      variant={options.variant}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  ) : null;

  return { confirm, dialog };
}

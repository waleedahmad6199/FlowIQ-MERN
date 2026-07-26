/**
 * -------------------------------------------------------
 * File: modal-dialog.tsx
 *
 * Purpose:
 * Specialized generic wrapper around the Shadcn Dialog component.
 *
 * Responsibilities:
 * - Reduce boilerplate when defining simple content modals
 * - Apply consistent title headers and content layouts globally
 * -------------------------------------------------------
 */
'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

interface ModalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
}

export function ModalDialog({ open, onOpenChange, title = '', children }: ModalDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {title && <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>}
        <div className="space-y-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default ModalDialog;

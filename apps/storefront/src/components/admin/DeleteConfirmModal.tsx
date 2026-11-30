'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, AlertTriangle, Loader2, X } from 'lucide-react';

export interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  message?: string;
  description?: string;
  itemName?: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: 'danger' | 'warning';
}

export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete Confirmation',
  message,
  description,
  itemName,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  isLoading = false,
  variant = 'danger',
}: DeleteConfirmModalProps) {
  const [mounted, setMounted] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll and listen for Escape key
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading && !internalLoading) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isLoading, internalLoading, onClose]);

  if (!mounted || !isOpen) return null;

  const handleConfirm = async () => {
    try {
      setInternalLoading(true);
      await onConfirm();
    } finally {
      setInternalLoading(false);
    }
  };

  const isBusy = isLoading || internalLoading;
  const displayMessage =
    description ||
    message ||
    'Are you sure you want to proceed? This action cannot be undone and will permanently remove this item.';

  const isDanger = variant === 'danger';

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={() => {
          if (!isBusy) onClose();
        }}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-100 overflow-hidden z-10 transition-all transform animate-in zoom-in-95 fade-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isBusy}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-1.5 rounded-full text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-7">
          {/* Micro Icon Badge */}
          <div className="flex items-center gap-3.5 mb-4">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isDanger
                  ? 'bg-rose-50 text-rose-600 border border-rose-100'
                  : 'bg-amber-50 text-amber-600 border border-amber-100'
              }`}
            >
              {isDanger ? (
                <Trash2 className="w-5 h-5 stroke-[1.8]" />
              ) : (
                <AlertTriangle className="w-5 h-5 stroke-[1.8]" />
              )}
            </div>
            <div>
              <h3
                id="delete-dialog-title"
                className="text-base sm:text-lg font-serif font-semibold text-stone-900 leading-snug"
              >
                {title}
              </h3>
              <p className="text-[11px] font-medium tracking-wide uppercase text-stone-400">
                Action Required
              </p>
            </div>
          </div>

          {/* Item Name highlight if present */}
          {itemName && (
            <div className="mb-3 px-3.5 py-2.5 rounded-lg bg-stone-50 border border-stone-200/70 text-xs font-medium text-stone-800 break-words line-clamp-2">
              <span className="text-stone-400 font-normal mr-1.5">Target:</span>
              <span className="font-semibold text-stone-900">“{itemName}”</span>
            </div>
          )}

          {/* Explanatory Message */}
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {displayMessage}
          </p>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isBusy}
              className={`px-5 py-2.5 rounded-xl text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-sm active:scale-[0.98] flex items-center gap-2 disabled:opacity-60 ${
                isDanger
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-200'
              }`}
            >
              {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isBusy ? 'Deleting...' : confirmText}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default DeleteConfirmModal;

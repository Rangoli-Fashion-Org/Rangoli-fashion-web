'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextValue {
  toast: {
    (options: { message: string; title?: string; type?: ToastType; duration?: number }): void;
    success: (message: string, title?: string, duration?: number) => void;
    error: (message: string, title?: string, duration?: number) => void;
    info: (message: string, title?: string, duration?: number) => void;
    warning: (message: string, title?: string, duration?: number) => void;
  };
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({
      message,
      title,
      type = 'success',
      duration = 3200,
    }: {
      message: string;
      title?: string;
      type?: ToastType;
      duration?: number;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newToast: ToastItem = { id, type, title, message, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast],
  );

  const toastMethods = useMemo(
    () =>
      Object.assign(
        (opts: { message: string; title?: string; type?: ToastType; duration?: number }) => addToast(opts),
        {
          success: (message: string, title?: string, duration = 3200) =>
            addToast({ message, title, type: 'success', duration }),
          error: (message: string, title?: string, duration = 4000) =>
            addToast({ message, title, type: 'error', duration }),
          info: (message: string, title?: string, duration = 3200) =>
            addToast({ message, title, type: 'info', duration }),
          warning: (message: string, title?: string, duration = 3500) =>
            addToast({ message, title, type: 'warning', duration }),
        },
      ),
    [addToast],
  );

  return (
    <ToastContext.Provider value={{ toast: toastMethods, removeToast }}>
      {children}

      {/* Senior UI/UX Minimal Floating Toasts Container (Fixed strictly to TOP-RIGHT) */}
      {mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="pointer-events-none flex flex-col gap-2.5 items-end"
            style={{
              position: 'fixed',
              top: '20px',
              right: '24px',
              left: 'auto',
              bottom: 'auto',
              zIndex: 99999999,
              maxWidth: '400px',
              width: 'max-content',
            }}
            aria-live="polite"
          >
            {toasts.map((item) => (
              <div
                key={item.id}
                className="pointer-events-auto flex items-center gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-white text-gray-900 rounded-xl shadow-[0_12px_32px_-4px_rgba(0,0,0,0.12),0_4px_12px_-2px_rgba(0,0,0,0.06)] border border-gray-100 ring-1 ring-black/[0.05] transition-all duration-300 transform animate-slideInRight"
                style={{
                  minWidth: '260px',
                  maxWidth: '380px',
                }}
              >
                {/* Minimal Micro-Badge Icon */}
                <div className="shrink-0 flex items-center justify-center">
                  {item.type === 'success' && (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                  {item.type === 'error' && (
                    <div className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs">
                      <X size={12} strokeWidth={3} />
                    </div>
                  )}
                  {item.type === 'warning' && (
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                      <AlertTriangle size={12} strokeWidth={2.5} />
                    </div>
                  )}
                  {item.type === 'info' && (
                    <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-xs">
                      <Info size={12} strokeWidth={2.5} />
                    </div>
                  )}
                </div>

                {/* Toast Message Body */}
                <div className="flex-1 min-w-0">
                  {item.title && (
                    <p className="text-xs font-semibold text-gray-900 leading-tight">
                      {item.title}
                    </p>
                  )}
                  <p className="text-[13px] font-medium text-gray-800 leading-snug">
                    {item.message}
                  </p>
                </div>

                {/* Subtle Close Button */}
                <button
                  onClick={() => removeToast(item.id)}
                  className="shrink-0 p-1 -mr-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                  aria-label="Dismiss"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

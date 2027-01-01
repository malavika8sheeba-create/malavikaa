import React from 'react';
import {Check, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const {toasts, dismissToast} = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-full max-w-xs flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-start justify-between gap-3 border border-[#E7E5E4] bg-[#1C1917] px-4 py-3 text-[#FAF9F6] shadow-lg"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B08D57]" />
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-[0.02em] text-[#FAF9F6]">
                {toast.message}
              </p>
              {toast.detail && (
                <p className="mt-0.5 truncate text-[11px] text-[#D6D3D1]">
                  {toast.detail}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#D6D3D1] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

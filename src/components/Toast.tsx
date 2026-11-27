import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RefreshCw } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastMessage | null;
  hasCartBar?: boolean;
}

export const Toast: React.FC<ToastProps> = ({ toast, hasCartBar = false }) => {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4 ${
            hasCartBar
              ? 'bottom-[calc(140px+env(safe-area-inset-bottom,0px))] md:bottom-24'
              : 'bottom-[calc(76px+env(safe-area-inset-bottom,0px))] md:bottom-6'
          }`}
        >
          <div className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-[#2b1a12]/95 px-4 py-2.5 text-[13.5px] font-medium text-[#fbf6ef] shadow-[0_12px_30px_rgba(0,0,0,0.32)] backdrop-blur-md dark:border-[var(--line)] dark:bg-[#3a261d]/95">
            <span>{toast.text}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={toast.onAction}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[var(--brand2)] px-2.5 py-1 text-xs font-bold text-[#2b140c] transition active:scale-95 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>{toast.actionLabel}</span>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

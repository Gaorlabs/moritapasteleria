import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Share, Smartphone, X } from 'lucide-react';
import { BRAND_LOGO_IMAGE } from '../data/menu';

interface InstallSheetProps {
  isOpen: boolean;
  isIOS: boolean;
  onClose: () => void;
}

export const InstallSheet: React.FC<InstallSheetProps> = ({
  isOpen,
  isIOS,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-sheet-title"
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="w-full max-w-md rounded-t-[26px] sm:rounded-[26px] bg-[var(--bg)] p-5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] sm:pb-6 shadow-2xl border border-[var(--line)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={BRAND_LOGO_IMAGE}
                  alt="Morita Pastelería"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-2xl object-cover shadow-xs"
                />
                <div>
                  <h3
                    id="install-sheet-title"
                    className="font-display text-lg font-extrabold text-[var(--ink)]"
                  >
                    Instalar Morita Pastelería
                  </h3>
                  <p className="text-xs text-[var(--mute)]">
                    Accede más rápido desde tu pantalla de inicio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm text-[var(--ink)] space-y-2.5">
              {isIOS ? (
                <>
                  <div className="flex items-start gap-2.5">
                    <Share className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    <p className="m-0 leading-relaxed">
                      1. Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    <p className="m-0 leading-relaxed">
                      2. Desliza y elige <strong>Agregar a inicio</strong>.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-2.5">
                    <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    <p className="m-0 leading-relaxed">
                      Abre el menú de tu navegador (<strong>⋮</strong> o barra de direcciones) y selecciona <strong>Instalar app</strong> o <strong>Agregar a la pantalla principal</strong>.
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-h-[48px] w-full rounded-2xl bg-[var(--brand)] py-3 text-sm font-bold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98] cursor-pointer"
            >
              Entendido
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

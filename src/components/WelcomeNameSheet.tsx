import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { BRAND_LOGO_IMAGE } from '../data/menu';
import { triggerHaptic } from '../utils/haptics';

interface WelcomeNameSheetProps {
  isOpen: boolean;
  currentName: string;
  isEditing: boolean;
  onSave: (name: string) => void;
  onDismiss: () => void;
  onClear?: () => void;
}

export const WelcomeNameSheet: React.FC<WelcomeNameSheetProps> = ({
  isOpen,
  currentName,
  isEditing,
  onSave,
  onDismiss,
  onClear,
}) => {
  const [value, setValue] = useState(currentName);
  const [logoFailed, setLogoFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setValue(currentName);
    }
  }, [isOpen, currentName]);

  // Lock background scroll & handle Escape while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onDismiss]);

  const trimmed = value.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    triggerHaptic(15);
    onSave(trimmed);
  };

  const handleSkip = () => {
    triggerHaptic(8);
    onDismiss();
  };

  const handleClear = () => {
    triggerHaptic(8);
    onClear?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleSkip();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-name-title"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] border border-[var(--line)] bg-[var(--bg)] px-5 pt-3 pb-[calc(22px+env(safe-area-inset-bottom,0px))] sm:p-6 shadow-2xl"
          >
            {/* Mobile drag handle */}
            <div className="mb-3 flex justify-center sm:hidden">
              <div className="h-1.5 w-10 rounded-full bg-[var(--line)]" />
            </div>

            {/* Header with logo & close button */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)] bg-[#b4532a] shadow-xs">
                  {!logoFailed ? (
                    <img
                      src={BRAND_LOGO_IMAGE}
                      alt="Morita Pastelería"
                      referrerPolicy="no-referrer"
                      onError={() => setLogoFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-xl font-extrabold text-[#fbf6ef]">
                      M
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand)]">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Morita Pastelería Casera</span>
                  </div>
                  <h2
                    id="welcome-name-title"
                    className="font-display text-[21px] sm:text-[22px] font-extrabold leading-tight tracking-tight text-[var(--ink)]"
                  >
                    {isEditing
                      ? '¿Cómo quieres que te llamemos?'
                      : '¡Qué gusto tenerte aquí!'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSkip}
                aria-label="Cerrar"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] transition hover:opacity-85 active:scale-95 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-[14px] leading-relaxed text-[var(--mute)]">
              {isEditing
                ? 'Usaremos tu nombre para saludarte en la tienda y agilizar tu pedido por WhatsApp.'
                : 'Cuéntanos tu nombre para hacer tu recorrido más cercano y tenerlo listo cuando armes tu pedido.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-4">
              <label
                htmlFor="welcome-customer-name"
                className="mb-1.5 block text-[13px] font-bold text-[var(--ink)]"
              >
                Tu nombre
              </label>
              <input
                ref={inputRef}
                id="welcome-customer-name"
                type="text"
                autoComplete="given-name"
                maxLength={40}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Ej. Luis, Camila, Andrea..."
                className="w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3.5 text-base font-medium text-[var(--ink)] placeholder:text-[var(--mute)]/70 transition focus:border-[var(--brand)] focus:outline-none"
              />

              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="submit"
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-5 py-3 text-[15px] font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-[0.98] cursor-pointer disabled:opacity-55"
                  disabled={!trimmed}
                >
                  <span>{isEditing ? 'Guardar nombre' : 'Empezar'}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                {isEditing && currentName && onClear ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="min-h-[44px] w-full rounded-2xl px-4 py-2.5 text-[14px] font-semibold text-[var(--mute)] transition hover:bg-[var(--chip)]/70 hover:text-[var(--ink)] active:scale-[0.98] cursor-pointer"
                  >
                    Quitar mi nombre
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="min-h-[44px] w-full rounded-2xl px-4 py-2.5 text-[14px] font-semibold text-[var(--mute)] transition hover:bg-[var(--chip)]/70 hover:text-[var(--ink)] active:scale-[0.98] cursor-pointer"
                  >
                    Ahora no
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import {Download, Share, PlusSquare, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-transform duration-150 hover:bg-black/70 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
        aria-label="Instalar app"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Instalar app</span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
          >
            <motion.div
              initial={{y: 48, opacity: 0}}
              animate={{y: 0, opacity: 1}}
              exit={{y: 48, opacity: 0}}
              transition={{type: 'spring', damping: 28, stiffness: 360}}
              className="w-full max-w-md rounded-t-3xl bg-[var(--bg)] p-6 pb-safe text-[var(--ink)] shadow-2xl sm:rounded-3xl"
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[var(--line)] sm:hidden" />

              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/icon.svg"
                    alt="Morita Pastelería"
                    className="h-12 w-12 rounded-2xl shadow-sm shrink-0"
                  />
                  <div>
                    <h3
                      id="install-guide-title"
                      className="font-display text-lg font-extrabold leading-tight"
                    >
                      Instalar Morita Pastelería
                    </h3>
                    <p className="mt-0.5 text-sm text-[var(--mute)]">
                      Accede rápido desde tu pantalla de inicio
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] transition-colors hover:opacity-85 cursor-pointer"
                  aria-label="Cerrar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {isIOS ? (
                <ol className="mt-5 space-y-3 text-sm text-[var(--ink)]">
                  <li className="flex items-start gap-3 rounded-2xl bg-[var(--card)] p-3.5 border border-[var(--line)]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white">
                      1
                    </span>
                    <span className="pt-0.5">
                      Toca el botón{' '}
                      <strong className="inline-flex items-center gap-1 font-semibold">
                        Compartir <Share className="inline h-3.5 w-3.5" />
                      </strong>{' '}
                      en la barra de Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 rounded-2xl bg-[var(--card)] p-3.5 border border-[var(--line)]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white">
                      2
                    </span>
                    <span className="pt-0.5">
                      Desliza y selecciona{' '}
                      <strong className="inline-flex items-center gap-1 font-semibold">
                        Agregar a inicio{' '}
                        <PlusSquare className="inline h-3.5 w-3.5" />
                      </strong>
                      .
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="mt-5 space-y-3 text-sm text-[var(--ink)]">
                  <li className="flex items-start gap-3 rounded-2xl bg-[var(--card)] p-3.5 border border-[var(--line)]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white">
                      1
                    </span>
                    <span className="pt-0.5">
                      Abre el menú de tu navegador (<strong>⋮</strong>) o el
                      ícono de instalación en la barra de direcciones.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 rounded-2xl bg-[var(--card)] p-3.5 border border-[var(--line)]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white">
                      2
                    </span>
                    <span className="pt-0.5">
                      Toca <strong>Instalar aplicación</strong> o{' '}
                      <strong>Agregar a la pantalla principal</strong>.
                    </span>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[48px] rounded-2xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-95 active:scale-[0.98] cursor-pointer"
              >
                Entendido
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

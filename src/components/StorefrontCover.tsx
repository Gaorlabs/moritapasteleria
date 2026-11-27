import {Moon, Sun} from 'lucide-react';
import {useState} from 'react';
import {STORE_COVER_IMAGE} from '../data/catalog';
import {PWAInstallButton} from './PWAInstallButton';

interface StorefrontCoverProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function StorefrontCover({
  isDark,
  onToggleTheme,
}: StorefrontCoverProps) {
  const [coverError, setCoverError] = useState(false);

  return (
    <header className="relative w-full">
      {/* Full-bleed PedidosYa / Rappi-style cover photograph */}
      <div className="relative h-52 w-full overflow-hidden bg-[#3b2418] sm:h-64 md:h-72">
        {!coverError ? (
          <img
            src={STORE_COVER_IMAGE}
            alt="Morita Pastelería Casera"
            referrerPolicy="no-referrer"
            onError={() => setCoverError(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#6b3a22] via-[#4a2818] to-[#2a170e]" />
        )}

        {/* Measured scrim for crisp contrast on top floating controls */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/45"
          aria-hidden="true"
        />

        {/* Top floating controls bar over hero cover */}
        <div className="pt-safe absolute inset-x-0 top-0 z-10 mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <PWAInstallButton />

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full bg-black/55 px-3.5 text-sm font-medium text-white backdrop-blur-md transition-transform duration-150 hover:bg-black/70 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={
              isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
            }
            title={isDark ? 'Modo claro' : 'Modo oscuro'}
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-[#f2a93b]" aria-hidden="true" />
                <span className="hidden sm:inline">Claro</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#fbf6ef]" aria-hidden="true" />
                <span className="hidden sm:inline">Oscuro</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Rising rounded merchant portal sheet (Rappi / PedidosYa signature card overlap) */}
      <div className="relative z-10 -mt-7 rounded-t-[28px] bg-[var(--bg)] transition-colors duration-200">
        <div className="mx-auto max-w-4xl px-4 pt-0 pb-4 sm:px-6">
          <div className="flex items-end gap-4">
            {/* Overlapping store emblem avatar */}
            <div className="-mt-9 h-[74px] w-[74px] shrink-0 overflow-hidden rounded-[22px] bg-[#b4532a] shadow-lg ring-4 ring-[var(--bg)] transition-colors duration-200 sm:h-20 sm:w-20">
              <img
                src="/icon.svg"
                alt="Logo Morita Pastelería"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 pt-3">
              <h1 className="font-display text-[26px] leading-[1.06] font-extrabold tracking-tight text-[var(--ink)] text-balance sm:text-[32px]">
                Morita
                <br />
                Pastelería Casera
              </h1>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-[var(--mute)] sm:text-[15px]">
            Hecho en casa, a pedido. Elige, arma tu pedido y lo enviamos por
            WhatsApp.
          </p>

          {/* Clean unboxed store info bar (no pill clusters, hairline separation) */}
          <div className="mt-4 border-y border-[var(--line)] py-3 text-[13px] font-medium text-[var(--ink)]">
            <span>🥡 Sin delivery · coordinamos entrega por WhatsApp</span>
          </div>
        </div>
      </div>
    </header>
  );
}

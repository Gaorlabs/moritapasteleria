import React, { useState } from 'react';
import { ArrowLeft, Download, Moon, Sun } from 'lucide-react';
import { BRAND_LOGO_IMAGE, HERO_COVER_IMAGE } from '../data/menu';
import type { Theme } from '../hooks/useTheme';

interface StorefrontHeroProps {
  theme: Theme;
  onToggleTheme: () => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
  onBackToCover?: () => void;
}

export const StorefrontHero: React.FC<StorefrontHeroProps> = ({
  theme,
  onToggleTheme,
  showInstallButton,
  onInstallClick,
  onBackToCover,
}) => {
  const [coverFailed, setCoverFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="relative w-full">
      {/* Full-bleed storefront cover banner (PedidosYa / Rappi portal entrance style) */}
      <div className="relative h-48 sm:h-60 md:h-68 w-full overflow-hidden bg-gradient-to-br from-[#6b3a22] via-[#8c4324] to-[#3b2418]">
        {!coverFailed && (
          <img
            src={HERO_COVER_IMAGE}
            alt="Mesa artesanal de Morita Pastelería Casera"
            referrerPolicy="no-referrer"
            onError={() => setCoverFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        )}
        {/* Measured scrim for crisp button contrast on any luminance */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/45"
        />

        {/* Floating minimal top action buttons over cover */}
        <div className="absolute inset-x-0 top-0 z-10 pt-safe">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
            {onBackToCover ? (
              <button
                type="button"
                onClick={onBackToCover}
                aria-label="Volver a la portada"
                title="Volver a la portada"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              {showInstallButton && (
                <button
                  type="button"
                  onClick={onInstallClick}
                  className="flex min-h-[44px] items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Instalar app</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95 shrink-0 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Moon className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Curved storefront identity sheet overlapping the cover image */}
      <div className="relative z-10 -mt-7 rounded-t-[28px] bg-[var(--bg)] transition-colors duration-200">
        <div className="mx-auto max-w-5xl px-4 pb-4 pt-3 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:gap-5">
            {/* Overlapping circular brand emblem (PedidosYa / Rappi signature) */}
            <div className="-mt-13 sm:-mt-16 h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-full border-4 border-[var(--bg)] bg-[#b4532a] shadow-md transition-colors duration-200">
              {!logoFailed ? (
                <img
                  src={BRAND_LOGO_IMAGE}
                  alt="Logo de Morita Pastelería"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-3xl font-extrabold text-[#fbf6ef]">
                  M
                </div>
              )}
            </div>

            <div className="mt-3 sm:mt-0 flex-1 min-w-0">
              <h1 className="font-display text-[28px] sm:text-[34px] font-extrabold leading-[1.06] tracking-[-0.02em] text-[var(--ink)] text-balance">
                Morita Pastelería Casera
              </h1>
              <p className="mt-1.5 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[var(--mute)]">
                Hecho en casa, a pedido. Elige, arma tu pedido y lo enviamos por WhatsApp.
              </p>
            </div>
          </div>

          {/* Clean unboxed storefront metadata row */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[var(--line)] pt-3 text-[13px] font-medium text-[var(--mute)]">
            <span className="text-[var(--ink)]">🧁 Horneado a pedido · coordinamos tu entrega por WhatsApp</span>
          </div>
        </div>
      </div>
    </header>
  );
};

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Download, Heart, Moon, Store, Sun, User } from 'lucide-react';
import { BRAND_LOGO_IMAGE } from '../data/menu';
import type { Theme } from '../hooks/useTheme';
import type { AppTab } from './BottomNav';
import { triggerHaptic } from '../utils/haptics';

interface AppTopBarProps {
  theme: Theme;
  activeTab: AppTab;
  favoritesCount: number;
  showInstallButton: boolean;
  businessName?: string;
  logoUrl?: string;
  onToggleTheme: () => void;
  onInstallClick: () => void;
  onSelectTab: (tab: AppTab) => void;
}

export const AppTopBar: React.FC<AppTopBarProps> = ({
  theme,
  activeTab,
  favoritesCount,
  showInstallButton,
  businessName = 'Morita Pastelería',
  logoUrl = BRAND_LOGO_IMAGE,
  onToggleTheme,
  onInstallClick,
  onSelectTab,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  const handleLogoTap = () => {
    triggerHaptic(8);
    onSelectTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-30 w-full border-b border-[var(--line)]/80 bg-[var(--bg)]/90 backdrop-blur-xl pt-safe transition-colors duration-200">
      <div className="mx-auto flex h-[60px] max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand Home Button */}
        <button
          type="button"
          onClick={handleLogoTap}
          className="flex items-center gap-2.5 min-w-0 text-left transition active:scale-[0.98] cursor-pointer"
        >
          <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)] bg-[#b4532a] shadow-xs">
            {!logoFailed && logoUrl ? (
              <img
                src={logoUrl}
                alt={`Logo de ${businessName}`}
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-base font-extrabold text-[#fbf6ef]">
                {businessName.charAt(0).toUpperCase() || 'M'}
              </div>
            )}
          </div>
          <span className="font-display text-[17px] sm:text-[19px] font-extrabold tracking-tight text-[var(--ink)] whitespace-nowrap truncate">
            {businessName}
          </span>
        </button>

        {/* Desktop App Tabs (mirrors mobile BottomNav) */}
        <nav
          aria-label="Secciones de la app"
          className="hidden md:flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--card)] p-1"
        >
          {(
            [
              { id: 'home', label: 'Menú', icon: Store },
              { id: 'favorites', label: 'Favoritos', icon: Heart },
              { id: 'profile', label: 'Perfil', icon: User },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onSelectTab(id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-[var(--mute)] hover:text-[var(--ink)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktopNavPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[var(--brand)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{label}</span>
                {id === 'favorites' && favoritesCount > 0 && (
                  <span
                    className={`relative z-10 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold tabular-nums ${
                      isActive
                        ? 'bg-white/25 text-white'
                        : 'bg-[var(--brand)] text-white'
                    }`}
                  >
                    {favoritesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {showInstallButton && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                onInstallClick();
              }}
              className="flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--card)] px-3.5 text-[13px] font-bold text-[var(--ink)] shadow-xs transition hover:border-[var(--brand)] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
              <span>Instalar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              onToggleTheme();
            }}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] shadow-xs transition hover:border-[var(--brand)] active:scale-95 shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px] text-[var(--brand2)]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px] text-[var(--brand)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

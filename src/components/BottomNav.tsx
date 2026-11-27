import React from 'react';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, Store, User } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

export type AppTab = 'home' | 'favorites' | 'profile';

interface BottomNavProps {
  activeTab: AppTab;
  favoritesCount: number;
  cartCount: number;
  onSelectTab: (tab: AppTab) => void;
  onOpenCart: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  favoritesCount,
  cartCount,
  onSelectTab,
  onOpenCart,
}) => {
  const handleTabClick = (tab: AppTab) => {
    triggerHaptic(10);
    onSelectTab(tab);
  };

  const handleCartClick = () => {
    triggerHaptic(12);
    onOpenCart();
  };

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--bg)]/92 backdrop-blur-xl pb-safe md:hidden"
    >
      <div className="mx-auto grid h-[64px] max-w-lg grid-cols-4 px-2">
        {/* Menú / Inicio */}
        <button
          type="button"
          onClick={() => handleTabClick('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors active:scale-95 cursor-pointer ${
            activeTab === 'home' ? 'text-[var(--brand)]' : 'text-[var(--mute)]'
          }`}
        >
          {activeTab === 'home' && (
            <motion.span
              layoutId="bottomNavPill"
              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
              className="absolute top-1.5 h-8 w-14 rounded-full bg-[var(--brand)]/12"
            />
          )}
          <Store
            className={`relative z-10 h-[22px] w-[22px] transition-transform ${
              activeTab === 'home' ? 'stroke-[2.3]' : 'stroke-[1.85]'
            }`}
            aria-hidden="true"
          />
          <span className="relative z-10 text-[11px] font-bold tracking-tight">
            Menú
          </span>
        </button>

        {/* Favoritos */}
        <button
          type="button"
          onClick={() => handleTabClick('favorites')}
          aria-current={activeTab === 'favorites' ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors active:scale-95 cursor-pointer ${
            activeTab === 'favorites' ? 'text-[var(--brand)]' : 'text-[var(--mute)]'
          }`}
        >
          {activeTab === 'favorites' && (
            <motion.span
              layoutId="bottomNavPill"
              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
              className="absolute top-1.5 h-8 w-14 rounded-full bg-[var(--brand)]/12"
            />
          )}
          <span className="relative z-10">
            <Heart
              className={`h-[22px] w-[22px] transition-transform ${
                activeTab === 'favorites'
                  ? 'fill-[var(--brand)] stroke-[var(--brand)] stroke-[2.2]'
                  : 'stroke-[1.85]'
              }`}
              aria-hidden="true"
            />
            {favoritesCount > 0 && (
              <span className="absolute -right-2.5 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-extrabold tabular-nums text-white shadow-xs">
                {favoritesCount}
              </span>
            )}
          </span>
          <span className="relative z-10 text-[11px] font-bold tracking-tight">
            Favoritos
          </span>
        </button>

        {/* Pedido (opens cart sheet) */}
        <button
          type="button"
          onClick={handleCartClick}
          className="relative flex flex-col items-center justify-center gap-0.5 rounded-2xl text-[var(--mute)] transition-colors hover:text-[var(--ink)] active:scale-95 cursor-pointer"
        >
          <span className="relative z-10">
            <ShoppingBag
              className={`h-[22px] w-[22px] ${
                cartCount > 0 ? 'text-[var(--brand)] stroke-[2.2]' : 'stroke-[1.85]'
              }`}
              aria-hidden="true"
            />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                className="absolute -right-2.5 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-extrabold tabular-nums text-white shadow-xs"
              >
                {cartCount}
              </motion.span>
            )}
          </span>
          <span
            className={`relative z-10 text-[11px] font-bold tracking-tight ${
              cartCount > 0 ? 'text-[var(--brand)]' : ''
            }`}
          >
            Pedido
          </span>
        </button>

        {/* Perfil */}
        <button
          type="button"
          onClick={() => handleTabClick('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors active:scale-95 cursor-pointer ${
            activeTab === 'profile' ? 'text-[var(--brand)]' : 'text-[var(--mute)]'
          }`}
        >
          {activeTab === 'profile' && (
            <motion.span
              layoutId="bottomNavPill"
              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
              className="absolute top-1.5 h-8 w-14 rounded-full bg-[var(--brand)]/12"
            />
          )}
          <User
            className={`relative z-10 h-[22px] w-[22px] transition-transform ${
              activeTab === 'profile' ? 'stroke-[2.3]' : 'stroke-[1.85]'
            }`}
            aria-hidden="true"
          />
          <span className="relative z-10 text-[11px] font-bold tracking-tight">
            Perfil
          </span>
        </button>
      </div>
    </nav>
  );
};

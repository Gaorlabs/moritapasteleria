import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Heart } from 'lucide-react';
import { PRODUCTS, type Product } from '../data/menu';
import { ProductCard } from './ProductCard';
import { triggerHaptic } from '../utils/haptics';

interface FavoritesViewProps {
  products?: Product[];
  favoriteIds: number[];
  cart: Record<number, number>;
  onChangeQuantity: (id: number, delta: number) => void;
  onToggleFavorite: (id: number) => void;
  onSelectProduct: (product: Product) => void;
  onExploreMenu: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  products = PRODUCTS,
  favoriteIds,
  cart,
  onChangeQuantity,
  onToggleFavorite,
  onSelectProduct,
  onExploreMenu,
}) => {
  const favoriteProducts = products.filter((p) => favoriteIds.includes(p.id));

  return (
    <motion.section
      key="favorites-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-5xl px-4 sm:px-6 pt-5"
    >
      <div className="mb-5">
        <p className="text-[12.5px] font-semibold text-[var(--brand)]">
          Tus guardados en Morita
        </p>
        <h1 className="mt-0.5 font-display text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[var(--ink)]">
          Mis favoritos
        </h1>
      </div>

      {favoriteProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {favoriteProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={cart[product.id] || 0}
              isFavorite={true}
              onChangeQuantity={onChangeQuantity}
              onToggleFavorite={onToggleFavorite}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[26px] border border-[var(--line)] bg-[var(--card)] px-6 py-12 text-center shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--brand)]">
            <Heart className="h-8 w-8 stroke-[2]" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-[20px] font-extrabold text-[var(--ink)]">
            Aún no guardas favoritos
          </h2>
          <p className="mt-1.5 max-w-xs text-[14px] leading-relaxed text-[var(--mute)]">
            Toca el corazón en tus postres o saladitos preferidos para tenerlos siempre a un toque.
          </p>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              onExploreMenu();
            }}
            className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--brand)] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-95 cursor-pointer"
          >
            <span>Explorar el menú</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </motion.section>
  );
};

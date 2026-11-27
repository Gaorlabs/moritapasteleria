import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { Heart, Minus, Plus, Share2, ShoppingBag, X } from 'lucide-react';
import { formatMoney, type Product } from '../data/menu';
import { triggerHaptic } from '../utils/haptics';

interface ProductDetailSheetProps {
  product: Product | null;
  cartQuantity: number;
  isFavorite: boolean;
  onClose: () => void;
  onSetQuantity: (id: number, quantity: number) => void;
  onToggleFavorite: (id: number) => void;
  onShareProduct: (product: Product) => void;
}

export const ProductDetailSheet: React.FC<ProductDetailSheetProps> = ({
  product,
  cartQuantity,
  isFavorite,
  onClose,
  onSetQuantity,
  onToggleFavorite,
  onShareProduct,
}) => {
  const [draftQty, setDraftQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const dragControls = useDragControls();

  useEffect(() => {
    if (!product) return;
    setDraftQty(cartQuantity > 0 ? cartQuantity : 1);
    setImgFailed(false);
  }, [product, cartQuantity]);

  // Close on Escape
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      triggerHaptic(8);
      onClose();
    }
  };

  const handleConfirm = () => {
    if (!product) return;
    triggerHaptic(18);
    onSetQuantity(product.id, draftQty);
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[3px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-detail-title"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            className="relative flex max-h-[90dvh] w-full max-w-[520px] flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg)] shadow-2xl border border-[var(--line)]"
          >
            {/* Full-bleed Photo Hero (swipe-down handle area) */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="relative aspect-[16/11] w-full shrink-0 overflow-hidden bg-[#2b140c] touch-none cursor-grab active:cursor-grabbing"
            >
              {!imgFailed ? (
                <img
                  src={product.image}
                  alt={product.n}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#6b3a22] to-[#3b2418] text-7xl">
                  {product.fallbackEmoji}
                </div>
              )}

              {/* Subtle top scrim + floating drag pill */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent"
              />
              <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center sm:hidden">
                <div className="h-1.5 w-10 rounded-full bg-white/65 shadow-xs" />
              </div>

              {/* Floating Top Actions */}
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-x-3 top-3 flex items-center justify-between"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onClose();
                  }}
                  aria-label="Cerrar detalle"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65 active:scale-90 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      onShareProduct(product);
                    }}
                    aria-label={`Compartir ${product.n}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65 active:scale-90 cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.85 }}
                    onClick={() => {
                      triggerHaptic(12);
                      onToggleFavorite(product.id);
                    }}
                    aria-label={
                      isFavorite
                        ? `Quitar ${product.n} de favoritos`
                        : `Guardar ${product.n} en favoritos`
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65 cursor-pointer"
                  >
                    <Heart
                      className={`h-5 w-5 transition-colors ${
                        isFavorite
                          ? 'fill-[#ff5a5f] stroke-[#ff5a5f]'
                          : 'stroke-white'
                      }`}
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-3">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--brand)]">
                {product.c}
              </p>
              <div className="mt-1 flex items-start justify-between gap-3">
                <h2
                  id="product-detail-title"
                  className="font-display text-[24px] font-extrabold leading-tight tracking-tight text-[var(--ink)]"
                >
                  {product.n}
                </h2>
                <span className="shrink-0 font-display text-[22px] font-extrabold tabular-nums text-[var(--brand)]">
                  {formatMoney(product.p)}
                </span>
              </div>

              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--mute)]">
                {product.d}
              </p>

              <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-[13px] text-[var(--mute)]">
                🧁 <strong className="text-[var(--ink)]">Horneado a pedido:</strong>{' '}
                preparamos todo fresco en casa y coordinamos la entrega contigo por WhatsApp.
              </div>
            </div>

            {/* Native Sticky Action Footer */}
            <div className="border-t border-[var(--line)] bg-[var(--bg)] px-5 pt-3 pb-[calc(18px+env(safe-area-inset-bottom,0px))] sm:pb-5">
              <div className="flex items-center gap-3">
                {/* Stepper */}
                <div className="flex h-[52px] items-center gap-1.5 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-1.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      triggerHaptic(8);
                      setDraftQty((q) => Math.max(cartQuantity > 0 ? 0 : 1, q - 1));
                    }}
                    aria-label="Reducir cantidad"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--ink)] transition hover:opacity-85 cursor-pointer"
                  >
                    <Minus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </motion.button>

                  <span className="min-w-[28px] text-center font-display text-base font-extrabold tabular-nums text-[var(--ink)]">
                    {draftQty}
                  </span>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      triggerHaptic(12);
                      setDraftQty((q) => q + 1);
                    }}
                    aria-label="Aumentar cantidad"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--ink)] transition hover:opacity-85 cursor-pointer"
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </motion.button>
                </div>

                {/* Primary Add/Update CTA */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirm}
                  className="flex h-[52px] flex-1 items-center justify-between gap-2 rounded-2xl bg-[var(--brand)] px-4 text-[15px] font-bold text-white shadow-md transition-colors hover:bg-[var(--brand-hover)] cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {draftQty === 0
                        ? 'Quitar del pedido'
                        : cartQuantity > 0
                          ? 'Actualizar'
                          : 'Agregar'}
                    </span>
                  </span>
                  {draftQty > 0 && (
                    <span className="shrink-0 font-display font-extrabold tabular-nums">
                      {formatMoney(product.p * draftQty)}
                    </span>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

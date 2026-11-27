import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { formatMoney, type Product } from '../data/menu';
import { triggerHaptic } from '../utils/haptics';

interface ProductCardProps {
  product: Product;
  quantity: number;
  onChangeQuantity: (id: number, delta: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantity,
  onChangeQuantity,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const [popId, setPopId] = useState(0);
  const [firstAddBounce, setFirstAddBounce] = useState(false);
  const prevQuantityRef = useRef(quantity);

  // Trigger a crisp scale pulse only when added to cart for the first time (0 -> >0)
  useEffect(() => {
    if (prevQuantityRef.current === 0 && quantity > 0) {
      setFirstAddBounce(true);
      const timer = window.setTimeout(() => setFirstAddBounce(false), 380);
      prevQuantityRef.current = quantity;
      return () => window.clearTimeout(timer);
    }
    prevQuantityRef.current = quantity;
  }, [quantity]);

  const handleAdd = () => {
    triggerHaptic(15);
    setPopId((n) => n + 1);
    onChangeQuantity(product.id, 1);
  };

  const handleRemove = () => {
    triggerHaptic(8);
    onChangeQuantity(product.id, -1);
  };

  return (
    <motion.article
      layout="position"
      animate={
        firstAddBounce
          ? { scale: [1, 1.038, 0.992, 1] }
          : { scale: 1 }
      }
      transition={{
        layout: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
        scale: { duration: 0.36, times: [0, 0.38, 0.72, 1], ease: [0.16, 1, 0.3, 1] },
      }}
      className={`group relative flex gap-3.5 rounded-2xl border bg-[var(--card)] p-3.5 sm:p-4 transition-colors duration-200 will-change-transform ${
        quantity > 0
          ? 'border-[var(--brand)]/55 shadow-[0_2px_12px_rgba(180,83,42,0.08)]'
          : 'border-[var(--line)] hover:border-[var(--brand)]/30'
      }`}
    >
      {/* Left column: Title, Description, Price */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <h3 className="text-[16px] font-bold leading-snug text-[var(--ink)]">
            {product.n}
          </h3>
          <p className="mt-1 text-[13px] leading-[1.45] text-[var(--mute)]">
            {product.d}
          </p>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[15px] font-bold tabular-nums text-[var(--brand)]">
            {formatMoney(product.p)}
          </span>
          {quantity > 0 && (
            <span className="text-xs font-medium tabular-nums text-[var(--mute)]">
              · {quantity} en pedido
            </span>
          )}
        </div>
      </div>

      {/* Right column: Square food photo + floating Rappi/PedidosYa quick-add control */}
      <div className="relative shrink-0 self-center">
        <div className="h-[104px] w-[104px] sm:h-[112px] sm:w-[112px] overflow-hidden rounded-xl bg-gradient-to-br from-[#6b3a22] to-[#3b2418]">
          {!imageFailed ? (
            <img
              src={product.image}
              alt={product.n}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
          ) : (
            <div
              role="img"
              aria-label={product.n}
              className="flex h-full w-full items-center justify-center text-4xl"
            >
              {product.fallbackEmoji}
            </div>
          )}
        </div>

        {/* Floating +1 micro-feedback */}
        <AnimatePresence>
          {popId > 0 && (
            <motion.span
              key={popId}
              initial={{ opacity: 0, y: 6, scale: 0.7 }}
              animate={{ opacity: [0, 1, 0], y: -26, scale: 1.05 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 right-2 z-20 rounded-full bg-[var(--brand)] px-2 py-0.5 text-xs font-bold text-white shadow-sm"
            >
              +1
            </motion.span>
          )}
        </AnimatePresence>

        {/* Quick-add button or Quantity stepper anchored to bottom-right of thumbnail */}
        <div className="absolute -bottom-2 -right-2 z-10">
          <AnimatePresence mode="wait" initial={false}>
            {quantity === 0 ? (
              <motion.button
                key="add"
                type="button"
                onClick={handleAdd}
                aria-label={`Agregar ${product.n}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                whileTap={{ scale: 0.88 }}
                transition={{ duration: 0.15 }}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-md transition-colors hover:bg-[var(--brand-hover)] cursor-pointer"
              >
                <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
              </motion.button>
            ) : (
              <motion.div
                key="qty"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 480, damping: 30 }}
                className="flex h-11 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--card)] p-1 shadow-md"
              >
                <motion.button
                  type="button"
                  onClick={handleRemove}
                  aria-label={`Quitar ${product.n}`}
                  whileTap={{ scale: 0.86 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] transition-colors hover:opacity-85 cursor-pointer"
                >
                  <Minus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                </motion.button>

                <motion.span
                  key={quantity}
                  initial={{ scale: 0.75, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  className="min-w-[22px] text-center text-sm font-bold tabular-nums text-[var(--ink)]"
                >
                  {quantity}
                </motion.span>

                <motion.button
                  type="button"
                  onClick={handleAdd}
                  aria-label={`Agregar más ${product.n}`}
                  whileTap={{ scale: 0.86 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand)] text-white transition-colors hover:bg-[var(--brand-hover)] cursor-pointer"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};

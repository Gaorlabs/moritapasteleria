import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { formatMoney } from '../data/menu';
import { triggerHaptic } from '../utils/haptics';

interface CartBarProps {
  count: number;
  total: number;
  onOpen: () => void;
}

export const CartBar: React.FC<CartBarProps> = ({ count, total, onOpen }) => {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="pointer-events-none fixed inset-x-0 bottom-[calc(70px+env(safe-area-inset-bottom,0px))] md:bottom-5 z-30 px-4"
        >
          <motion.button
            key={count}
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onOpen();
            }}
            initial={{ scale: 0.97 }}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            className="pointer-events-auto mx-auto flex min-h-[56px] w-full max-w-[560px] items-center justify-between gap-4 rounded-2xl bg-[var(--brand)] px-5 py-3.5 text-base font-bold text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-colors hover:bg-[var(--brand-hover)] cursor-pointer"
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {count} {count === 1 ? 'producto' : 'productos'}
              </span>
            </span>

            <span className="font-display text-lg font-extrabold tabular-nums whitespace-nowrap">
              {formatMoney(total)}
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { Check, Copy, Minus, Plus, Send, X } from 'lucide-react';
import {
  buildWhatsAppOrderUrl,
  formatMoney,
  PRODUCTS,
  YAPE_NUMBER,
} from '../data/menu';
import { triggerHaptic } from '../utils/haptics';

interface CartSheetProps {
  isOpen: boolean;
  cart: Record<number, number>;
  total: number;
  count: number;
  initialName?: string;
  initialPhone?: string;
  initialAddress?: string;
  onClose: () => void;
  onChangeQuantity: (id: number, delta: number) => void;
  onSaveCustomerName?: (name: string) => void;
  onOrderSubmitted?: (details: { name: string; phone: string; address: string }) => void;
}

export const CartSheet: React.FC<CartSheetProps> = ({
  isOpen,
  cart,
  total,
  count,
  initialName = '',
  initialPhone = '',
  initialAddress = '',
  onClose,
  onChangeQuantity,
  onSaveCustomerName,
  onOrderSubmitted,
}) => {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const dragControls = useDragControls();

  // Sync saved customer profile into checkout form
  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  useEffect(() => {
    if (initialPhone) setPhone(initialPhone);
  }, [initialPhone]);

  useEffect(() => {
    if (initialAddress) setAddress(initialAddress);
  }, [initialAddress]);

  // Close sheet automatically if cart becomes empty while open
  useEffect(() => {
    if (isOpen && count === 0) {
      onClose();
    }
  }, [isOpen, count, onClose]);

  // Close on Escape & lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleCopyYape = async () => {
    triggerHaptic(12);
    const digits = YAPE_NUMBER.replace(/ /g, '');
    try {
      await navigator.clipboard.writeText(digits);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = digits;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const t = phone.trim();
    const a = address.trim();
    const nt = note.trim();

    if (!count) {
      setError('Agrega al menos un producto.');
      return;
    }
    if (!n || !t || !a) {
      setError('Completa nombre, teléfono y dirección.');
      return;
    }

    setError('');
    triggerHaptic(20);
    onSaveCustomerName?.(n);
    onOrderSubmitted?.({ name: n, phone: t, address: a });
    const url = buildWhatsAppOrderUrl({
      cart,
      name: n,
      phone: t,
      address: a,
      note: nt,
      total,
    });

    // Use a real anchor click with rel="noopener noreferrer" for reliable mobile/PWA WhatsApp handoff
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const cartItems = PRODUCTS.filter((x) => cart[x.id]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-sheet-title"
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
            onDragEnd={(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                triggerHaptic(8);
                onClose();
              }
            }}
            className="flex max-h-[92dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[26px] bg-[var(--bg)] shadow-2xl"
          >
            {/* Swipe-down Handle + Header */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="touch-none shrink-0 cursor-grab active:cursor-grabbing"
            >
              <div className="flex justify-center pt-3 pb-1">
                <div className="h-1.5 w-10 rounded-full bg-[var(--line)]" />
              </div>

              <div className="flex items-center justify-between border-b border-[var(--line)] px-5 pt-1 pb-3">
                <h3
                  id="cart-sheet-title"
                  className="font-display text-[22px] font-extrabold text-[var(--ink)] truncate pr-2"
                >
                  {initialName.trim()
                    ? `Tu pedido, ${initialName.trim().split(/\s+/)[0]}`
                    : 'Tu pedido'}
                </h3>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                  aria-label="Cerrar"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] transition hover:opacity-85 active:scale-95 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <form
              onSubmit={handleSendOrder}
              className="flex-1 overflow-y-auto px-5 pt-3 pb-[calc(24px+env(safe-area-inset-bottom,0px))]"
            >
              {/* Cart lines */}
              <div>
                {cartItems.length > 0 ? (
                  cartItems.map((item) => {
                    const qty = cart[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border-b border-[var(--line)] py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-[var(--ink)]">
                            {item.n}
                          </div>
                          <small className="text-[13px] tabular-nums text-[var(--mute)]">
                            {formatMoney(item.p)}
                          </small>
                        </div>

                        <div className="flex items-center gap-2 rounded-full bg-[var(--chip)] p-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(8);
                              onChangeQuantity(item.id, -1);
                            }}
                            aria-label={`Quitar ${item.n}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--card)] text-[var(--ink)] shadow-xs transition active:scale-90 cursor-pointer"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <b className="min-w-[20px] text-center text-sm tabular-nums text-[var(--ink)]">
                            {qty}
                          </b>
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(15);
                              onChangeQuantity(item.id, 1);
                            }}
                            aria-label={`Agregar ${item.n}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--card)] text-[var(--ink)] shadow-xs transition active:scale-90 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="py-4 text-sm text-[var(--mute)]">
                    Tu pedido está vacío. Agrega productos del catálogo.
                  </p>
                )}
              </div>

              {/* Total */}
              <div className="flex items-center justify-between py-3.5 font-display text-[20px] font-extrabold text-[var(--ink)]">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(total)}</span>
              </div>

              {/* Yape payment info */}
              <div className="my-2 rounded-2xl border border-dashed border-[var(--brand)] bg-[var(--card)] p-4 text-sm text-[var(--ink)]">
                <b className="block text-[15px]">Paga con Yape</b>
                <div className="mt-0.5 font-display text-[22px] font-extrabold tabular-nums text-[var(--brand)]">
                  {YAPE_NUMBER}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--mute)]">
                  A nombre de Morita Pastelería. Yapea el total y envía la captura por WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={handleCopyYape}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--brand)] bg-transparent px-4 py-2 text-sm font-bold text-[var(--brand)] transition hover:bg-[var(--brand)]/10 active:scale-95 cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copied ? '¡Número copiado!' : 'Copiar número Yape'}</span>
                </button>
              </div>

              {/* Customer Details Form */}
              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="nm"
                    className="mb-1 block text-[13px] font-bold text-[var(--ink)]"
                  >
                    Nombre
                  </label>
                  <input
                    id="nm"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-3 text-base text-[var(--ink)] placeholder:text-[var(--mute)]/70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tl"
                    className="mb-1 block text-[13px] font-bold text-[var(--ink)]"
                  >
                    Teléfono
                  </label>
                  <input
                    id="tl"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="999 999 999"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-3 text-base text-[var(--ink)] placeholder:text-[var(--mute)]/70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ad"
                    className="mb-1 block text-[13px] font-bold text-[var(--ink)]"
                  >
                    Dirección
                  </label>
                  <textarea
                    id="ad"
                    rows={2}
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Calle, número, referencia"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-3 text-base text-[var(--ink)] placeholder:text-[var(--mute)]/70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="nt"
                    className="mb-1 block text-[13px] font-bold text-[var(--ink)]"
                  >
                    Nota (opcional)
                  </label>
                  <input
                    id="nt"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Hora de entrega, dedicatoria..."
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-3 text-base text-[var(--ink)] placeholder:text-[var(--mute)]/70"
                  />
                </div>
              </div>

              <div
                role="alert"
                aria-live="polite"
                className="mt-2 min-h-[20px] text-[13px] font-medium text-[#d33] dark:text-[#ff7b7b]"
              >
                {error}
              </div>

              <button
                type="submit"
                className="mt-2 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#1f9d55] px-5 py-3.5 text-[17px] font-bold text-white shadow-md transition hover:bg-[#198748] active:scale-[0.98] cursor-pointer"
              >
                <Send className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Enviar pedido por WhatsApp</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

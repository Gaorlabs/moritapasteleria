import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Copy,
  Home,
  MessageCircle,
  Minus,
  Plus,
  Send,
  X,
} from 'lucide-react';
import {
  buildWhatsAppOrderUrl,
  DEFAULT_STORE_SETTINGS,
  formatMoney,
  PRODUCTS,
  type Product,
  type StoreSettings,
} from '../data/menu';
import { triggerHaptic } from '../utils/haptics';

export interface CompletedOrderSummary {
  customerName: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  whatsappUrl: string;
  createdAt: number;
}

interface CartSheetProps {
  isOpen: boolean;
  cart: Record<number, number>;
  products?: Product[];
  settings?: StoreSettings;
  total: number;
  count: number;
  initialName?: string;
  initialPhone?: string;
  initialAddress?: string;
  completedOrder?: CompletedOrderSummary | null;
  onClose: () => void;
  onReturnToCatalog?: () => void;
  onChangeQuantity: (id: number, delta: number) => void;
  onSaveCustomerName?: (name: string) => void;
  onOrderSubmitted?: (details: {
    name: string;
    phone: string;
    address: string;
    summary: CompletedOrderSummary;
  }) => void;
}

export const CartSheet: React.FC<CartSheetProps> = ({
  isOpen,
  cart,
  products = PRODUCTS,
  settings = DEFAULT_STORE_SETTINGS,
  total,
  count,
  initialName = '',
  initialPhone = '',
  initialAddress = '',
  completedOrder = null,
  onClose,
  onReturnToCatalog,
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

  // Close sheet automatically if cart becomes empty while open (unless showing confirmation)
  useEffect(() => {
    if (isOpen && count === 0 && !completedOrder) {
      onClose();
    }
  }, [isOpen, count, completedOrder, onClose]);

  // Close on Escape while open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (completedOrder && onReturnToCatalog) {
          onReturnToCatalog();
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, completedOrder, onClose, onReturnToCatalog]);

  const handleDismiss = () => {
    if (completedOrder && onReturnToCatalog) {
      onReturnToCatalog();
    } else {
      onClose();
    }
  };

  const handleCopyYape = async () => {
    triggerHaptic(12);
    const digits = settings.yapeNumber.replace(/ /g, '');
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

  const cartItems = products.filter((x) => cart[x.id]);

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

    const url = buildWhatsAppOrderUrl({
      cart,
      products,
      name: n,
      phone: t,
      address: a,
      note: nt,
      total,
      whatsappNumber: settings.whatsappNumber,
      yapeNumber: settings.yapeNumber,
      businessName: settings.businessName,
    });

    const summary: CompletedOrderSummary = {
      customerName: n,
      items: cartItems.map((item) => ({
        name: item.n,
        qty: cart[item.id] || 0,
        price: item.p,
      })),
      total,
      whatsappUrl: url,
      createdAt: Date.now(),
    };

    onSaveCustomerName?.(n);
    onOrderSubmitted?.({ name: n, phone: t, address: a, summary });
    setNote('');

    // Use a real anchor click with rel="noopener noreferrer" for reliable mobile/PWA WhatsApp handoff
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const firstCompletedName = completedOrder?.customerName.trim().split(/\s+/)[0] || '';
  const safeWhatsAppUrl =
    completedOrder && completedOrder.whatsappUrl.startsWith('https://wa.me/')
      ? completedOrder.whatsappUrl
      : '';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleDismiss();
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
                handleDismiss();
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
                  {completedOrder
                    ? 'Pedido realizado'
                    : initialName.trim()
                    ? `Tu pedido, ${initialName.trim().split(/\s+/)[0]}`
                    : 'Tu pedido'}
                </h3>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleDismiss}
                  aria-label="Cerrar"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] transition hover:opacity-85 active:scale-95 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {completedOrder ? (
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-6 pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
                <div className="flex flex-col items-center text-center">
                  <motion.div
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1f9d55]/15 text-[#1f9d55]"
                  >
                    <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
                  </motion.div>

                  <h4 className="mt-4 font-display text-[25px] font-extrabold tracking-tight text-[var(--ink)]">
                    ¡Pedido realizado!
                  </h4>
                  <p className="mt-1.5 max-w-[34ch] text-[14.5px] leading-relaxed text-[var(--mute)]">
                    {firstCompletedName
                      ? `¡Gracias, ${firstCompletedName}! Tu pedido fue enviado a WhatsApp. Coordinaremos tu entrega por ahí.`
                      : '¡Gracias! Tu pedido fue enviado a WhatsApp. Coordinaremos tu entrega por ahí.'}
                  </p>
                </div>

                {/* Order Summary Card */}
                {completedOrder.items.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--mute)]">
                      Resumen de tu pedido
                    </p>
                    <div className="mt-2.5 divide-y divide-[var(--line)]/70">
                      {completedOrder.items.map((item, idx) => (
                        <div
                          key={`${item.name}-${idx}`}
                          className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0 text-sm"
                        >
                          <span className="text-[var(--ink)]">
                            <strong className="font-bold text-[var(--brand)]">
                              {item.qty}x
                            </strong>{' '}
                            {item.name}
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-[var(--ink)]">
                            {formatMoney(item.qty * item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--line)] pt-3 font-display text-[17px] font-extrabold text-[var(--ink)]">
                      <span>Total</span>
                      <span className="tabular-nums text-[var(--brand)]">
                        {formatMoney(completedOrder.total)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Quick Yape Reminder */}
                <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--brand)]/70 bg-[var(--card)] px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[var(--mute)]">
                      Yape · {settings.yapeHolder}
                    </p>
                    <p className="font-display text-[18px] font-extrabold tabular-nums text-[var(--brand)]">
                      {settings.yapeNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyYape}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--chip)] px-3 py-2 text-xs font-bold text-[var(--ink)] transition hover:opacity-85 active:scale-95 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#1f9d55]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                    )}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>

                {/* Primary CTA: Return to home & explore catalog */}
                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(14);
                      handleDismiss();
                    }}
                    className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--brand)] px-5 py-3.5 text-[16.5px] font-bold text-white shadow-md transition hover:bg-[var(--brand-hover)] active:scale-[0.98] cursor-pointer"
                  >
                    <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Ir al inicio y ver catálogo</span>
                  </button>

                  {safeWhatsAppUrl && (
                    <a
                      href={safeWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2.5 text-[14px] font-bold text-[var(--ink)] transition hover:border-[#1f9d55] hover:text-[#1f9d55] active:scale-[0.98]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#1f9d55]" aria-hidden="true" />
                      <span>¿No se abrió WhatsApp? Abrir de nuevo</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
            /* Scrollable Checkout Form Body */
            <form
              onSubmit={handleSendOrder}
              className="flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-[calc(24px+env(safe-area-inset-bottom,0px))]"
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
                  {settings.yapeNumber}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--mute)]">
                  A nombre de {settings.yapeHolder}. Yapea el total y envía la captura por WhatsApp.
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
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

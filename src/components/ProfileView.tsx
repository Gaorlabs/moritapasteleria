import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  MessageCircle,
  Moon,
  Pencil,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  formatMoney,
  PRODUCTS,
  type Product,
  type StoreSettings,
} from '../data/menu';
import type { Theme } from '../hooks/useTheme';
import { triggerHaptic } from '../utils/haptics';

export interface SavedOrder {
  id: string;
  dateISO: string;
  items: { id: number; qty: number }[];
  total: number;
}

interface ProfileViewProps {
  products?: Product[];
  settings?: StoreSettings;
  customerName: string;
  savedPhone: string;
  savedAddress: string;
  recentOrders: SavedOrder[];
  theme: Theme;
  isInstalled: boolean;
  onToggleTheme: () => void;
  onEditName: () => void;
  onSaveDeliveryDetails: (phone: string, address: string) => void;
  onReorder: (order: SavedOrder) => void;
  onInstallClick: () => void;
  onShareApp: () => void;
  onCopyYape: () => void;
  onOpenAdmin: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  products = PRODUCTS,
  settings = DEFAULT_STORE_SETTINGS,
  customerName,
  savedPhone,
  savedAddress,
  recentOrders,
  theme,
  isInstalled,
  onToggleTheme,
  onEditName,
  onSaveDeliveryDetails,
  onReorder,
  onInstallClick,
  onShareApp,
  onCopyYape,
  onOpenAdmin,
}) => {
  const [phone, setPhone] = useState(savedPhone);
  const [address, setAddress] = useState(savedAddress);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setPhone(savedPhone);
    setAddress(savedAddress);
  }, [savedPhone, savedAddress]);

  const initialLetter = customerName.trim()
    ? customerName.trim().charAt(0).toUpperCase()
    : 'M';

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(14);
    onSaveDeliveryDetails(phone.trim(), address.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const formatOrderDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('es-PE', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <motion.section
      key="profile-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-2xl px-4 sm:px-6 pt-5 space-y-5"
    >
      {/* Profile Header Card */}
      <div className="flex items-center justify-between gap-3 rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 shadow-xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] font-display text-2xl font-extrabold text-white shadow-xs">
            {initialLetter}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-[var(--brand)]">
              Mi cuenta Morita
            </p>
            <h1 className="truncate font-display text-[22px] font-extrabold tracking-tight text-[var(--ink)]">
              {customerName || 'Invitado'}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onEditName();
          }}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--chip)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] transition hover:opacity-85 active:scale-95 cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
          <span>{customerName ? 'Editar' : 'Poner nombre'}</span>
        </button>
      </div>

      {/* Saved Delivery Details (auto-fills CartSheet) */}
      <form
        onSubmit={handleSaveDetails}
        className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 shadow-xs"
      >
        <div className="mb-3">
          <h2 className="font-display text-[17px] font-extrabold text-[var(--ink)]">
            Mis datos de entrega
          </h2>
          <p className="text-[12.5px] text-[var(--mute)]">
            Se completan solos cada vez que envías un pedido por WhatsApp.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1 block text-[12.5px] font-bold text-[var(--ink)]"
            >
              Teléfono
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="999 999 999"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--mute)]/70"
            />
          </div>

          <div>
            <label
              htmlFor="profile-address"
              className="mb-1 block text-[12.5px] font-bold text-[var(--ink)]"
            >
              Dirección habitual
            </label>
            <textarea
              id="profile-address"
              rows={2}
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Calle, número, referencia"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--mute)]/70"
            />
          </div>

          <button
            type="submit"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[var(--brand-hover)] active:scale-[0.98] cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>¡Datos guardados!</span>
              </>
            ) : (
              <span>Guardar mis datos</span>
            )}
          </button>
        </div>
      </form>

      {/* Recent Orders with 1-tap Reorder */}
      {recentOrders.length > 0 && (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5 shadow-xs">
          <h2 className="mb-3 font-display text-[17px] font-extrabold text-[var(--ink)]">
            Tus últimos pedidos
          </h2>
          <div className="divide-y divide-[var(--line)]">
            {recentOrders.map((order) => {
              const summary = order.items
                .map((entry) => {
                  const p = products.find((item) => item.id === entry.id);
                  return p ? `${entry.qty}x ${p.n}` : null;
                })
                .filter(Boolean)
                .join(', ');

              return (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[var(--ink)]">
                      {summary || 'Pedido Morita'}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--mute)] tabular-nums">
                      {formatOrderDate(order.dateISO)} ·{' '}
                      <strong className="text-[var(--brand)]">
                        {formatMoney(order.total)}
                      </strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(14);
                      onReorder(order);
                    }}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--chip)] px-3 py-2 text-xs font-bold text-[var(--ink)] transition hover:bg-[var(--brand)] hover:text-white active:scale-95 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Repetir</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Native-style Settings & Quick Actions List */}
      <div className="overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--card)] shadow-xs divide-y divide-[var(--line)]">
        {/* Appearance */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onToggleTheme();
          }}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--chip)]/45 active:bg-[var(--chip)]/70 cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--brand)]">
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <span>
              <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                Apariencia
              </span>
              <span className="block text-[12px] text-[var(--mute)]">
                {theme === 'dark' ? 'Modo oscuro activo' : 'Modo claro activo'}
              </span>
            </span>
          </span>
          <span className="rounded-full bg-[var(--chip)] px-3 py-1 text-xs font-bold text-[var(--ink)]">
            Cambiar
          </span>
        </button>

        {/* Install PWA */}
        {!isInstalled ? (
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              onInstallClick();
            }}
            className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--chip)]/45 active:bg-[var(--chip)]/70 cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)]/15 text-[var(--brand)]">
                <Download className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                  Instalar app Morita
                </span>
                <span className="block text-[12px] text-[var(--mute)]">
                  Agrégala a tu inicio para abrirla en un toque
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-[var(--mute)]" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3">
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f9d55]/15 text-[#1f9d55]">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                  App instalada
                </span>
                <span className="block text-[12px] text-[var(--mute)]">
                  Usando Morita en modo app nativa
                </span>
              </span>
            </span>
            <Check className="h-5 w-5 text-[#1f9d55]" aria-hidden="true" />
          </div>
        )}

        {/* Share App */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onShareApp();
          }}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--chip)]/45 active:bg-[var(--chip)]/70 cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--brand)]">
              <Share2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                Compartir Morita
              </span>
              <span className="block text-[12px] text-[var(--mute)]">
                Recomienda nuestros postres a tus amigos
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--mute)]" aria-hidden="true" />
        </button>

        {/* Copy Yape */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onCopyYape();
          }}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--chip)]/45 active:bg-[var(--chip)]/70 cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--brand)]">
              <Copy className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                Copiar Yape · {settings.yapeNumber}
              </span>
              <span className="block text-[12px] text-[var(--mute)]">
                A nombre de {settings.yapeHolder}
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--mute)]" aria-hidden="true" />
        </button>

        {/* Direct WhatsApp */}
        <a
          href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
            customerName
              ? `Hola ${settings.businessName}, soy ${customerName}. Quiero hacer una consulta sobre el menú.`
              : `Hola ${settings.businessName}, quiero hacer una consulta sobre el menú.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--chip)]/45 active:bg-[var(--chip)]/70"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f9d55]/15 text-[#1f9d55]">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                Escríbenos por WhatsApp
              </span>
              <span className="block text-[12px] text-[var(--mute)]">
                Coordinamos tu pedido o consulta · {settings.yapeNumber}
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--mute)]" aria-hidden="true" />
        </a>

        {/* Admin Panel Entry */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onOpenAdmin();
          }}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--chip)]/45 active:bg-[var(--chip)]/70 cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--brand)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[14.5px] font-bold text-[var(--ink)]">
                Administrar tienda
              </span>
              <span className="block text-[12px] text-[var(--mute)]">
                Panel en tiempo real · productos, fotos y Yape
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--mute)]" aria-hidden="true" />
        </button>
      </div>
    </motion.section>
  );
};

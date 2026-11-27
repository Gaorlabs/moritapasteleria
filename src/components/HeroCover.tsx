import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, ChevronLeft, ChevronRight, Download, Moon, Pencil, Sun } from 'lucide-react';
import { BRAND_LOGO_IMAGE, formatMoney, PRODUCTS } from '../data/menu';
import type { Theme } from '../hooks/useTheme';
import { triggerHaptic } from '../utils/haptics';

interface HeroCoverProps {
  theme: Theme;
  onToggleTheme: () => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
  onJumpToCategory: (category: string) => void;
  isReady?: boolean;
  customerName?: string;
  isReturningCustomer?: boolean;
  onEditName?: () => void;
}

const SLIDE_DURATION_MS = 5200;

const MARQUEE_ITEMS = [
  'Cheesecake saludable',
  'Cuchareable de chocoalmendra',
  'Torta de chocolate',
  'Queque artesanal de plátano',
  '6 mini rolls de canela',
  '5 empanadas caseras',
  'Hecho en casa, a pedido',
];

export const HeroCover: React.FC<HeroCoverProps> = ({
  theme,
  onToggleTheme,
  showInstallButton,
  onInstallClick,
  onJumpToCategory,
  isReady = true,
  customerName = '',
  isReturningCustomer = false,
  onEditName,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [logoFailed, setLogoFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  // Auto-advance the appetizing dessert showcase once LoadingScreen clears
  useEffect(() => {
    if (!isReady) return;
    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % PRODUCTS.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(interval);
  }, [isReady]);

  const currentProduct = PRODUCTS[activeSlide];

  const handleNextSlide = () => {
    triggerHaptic(8);
    setActiveSlide((prev) => (prev + 1) % PRODUCTS.length);
  };

  const handlePrevSlide = () => {
    triggerHaptic(8);
    setActiveSlide((prev) => (prev - 1 + PRODUCTS.length) % PRODUCTS.length);
  };

  const handleJump = (category: string) => {
    triggerHaptic(14);
    onJumpToCategory(category);
  };

  return (
    <header
      aria-label="Morita Pastelería Casera"
      className="relative w-full overflow-hidden bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200"
    >

      {/* Subtle warm ambient oven glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(180,83,42,0.13)_0%,transparent_70%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(224,121,74,0.16)_0%,transparent_70%)] sm:h-[440px] sm:w-[440px]"
      />

      {/* Top Storefront Bar */}
      <div className="relative z-10 w-full pt-safe">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)] bg-[#b4532a] shadow-sm">
              {!logoFailed ? (
                <img
                  src={BRAND_LOGO_IMAGE}
                  alt="Logo de Morita Pastelería"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-lg font-extrabold text-[#fbf6ef]">
                  M
                </div>
              )}
            </div>
            <span className="font-display text-[18px] sm:text-[20px] font-extrabold tracking-tight text-[var(--ink)] whitespace-nowrap truncate">
              Morita Pastelería
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showInstallButton && (
              <button
                type="button"
                onClick={onInstallClick}
                className="flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--ink)] shadow-xs transition hover:border-[var(--brand)] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>Instalar app</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] shadow-xs transition hover:border-[var(--brand)] active:scale-95 shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-[var(--brand2)]" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Integrated Storefront Hero Stage right above the catalog */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-4 pt-1 sm:px-6 lg:pb-6 lg:pt-2">
        <div className="grid w-full grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-10">
          {/* LIVE APPETIZING DISH SHOWCASE (Top on mobile, Right on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="relative overflow-hidden rounded-[24px] border border-[var(--line)] bg-[#2b140c] shadow-[0_14px_38px_rgba(59,36,24,0.14)] dark:shadow-[0_18px_44px_rgba(0,0,0,0.45)]">
              {/* Story-style animated progress indicators */}
              <div className="absolute inset-x-0 top-0 z-20 flex gap-1.5 p-3">
                {PRODUCTS.map((item, idx) => {
                  const isCompleted = idx < activeSlide;
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(6);
                        setActiveSlide(idx);
                      }}
                      aria-label={`Ver ${item.n}`}
                      className="flex h-5 flex-1 items-center cursor-pointer"
                    >
                      <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-white/30">
                        {isCompleted && <span className="absolute inset-0 bg-white" />}
                        {isActive && isReady && (
                          <motion.span
                            key={`progress-${activeSlide}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: SLIDE_DURATION_MS / 1000,
                              ease: 'linear',
                            }}
                            className="absolute inset-0 origin-left bg-[#f2a93b]"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Full-Bleed Dessert Frame */}
              <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/11] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentProduct.id}
                    initial={{ opacity: 0, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    {!failedImages[currentProduct.id] ? (
                      <img
                        src={currentProduct.image}
                        alt={currentProduct.n}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [currentProduct.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#6b3a22] to-[#3b2418] text-7xl">
                        {currentProduct.fallbackEmoji}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Measured gradient scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-black/35"
                />

                {/* Prev / Next controls */}
                <div className="absolute inset-y-0 left-2.5 z-20 flex items-center">
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    aria-label="Postre anterior"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-90 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                <div className="absolute inset-y-0 right-2.5 z-20 flex items-center">
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    aria-label="Siguiente postre"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-90 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Live Dish Spotlight Footer inside Frame */}
                <div className="absolute inset-x-0 bottom-0 z-20 p-3.5 sm:p-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`caption-${currentProduct.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="flex items-end justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-semibold text-[#f2a93b]">
                          {currentProduct.c}
                        </p>
                        <p className="font-display text-[18px] sm:text-[22px] font-extrabold leading-snug text-white line-clamp-2">
                          {currentProduct.n}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[12px] sm:text-[13px] text-white/80">
                          {currentProduct.d}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleJump(currentProduct.c)}
                        className="flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/25 active:scale-95 whitespace-nowrap cursor-pointer"
                      >
                        <span className="tabular-nums">{formatMoney(currentProduct.p)}</span>
                        <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* EDITORIAL COPY + PROMINENT PERSONALIZED GREETING */}
          <div className="order-2 lg:order-1 lg:col-span-6">
            {customerName ? (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-r-2xl border-l-[4px] border-[var(--brand)] bg-[var(--chip)]/80 px-3.5 py-2.5">
                <p className="min-w-0 truncate font-display text-[19px] sm:text-[22px] font-extrabold tracking-tight text-[var(--ink)]">
                  {isReturningCustomer ? '¡Qué gusto verte, ' : '¡Hola, '}
                  <span className="text-[var(--brand)]">{customerName}</span>!
                </p>
                {onEditName && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      onEditName();
                    }}
                    aria-label="Cambiar tu nombre"
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl px-2 text-[12px] font-semibold text-[var(--mute)] transition hover:bg-[var(--card)] hover:text-[var(--brand)] active:scale-95 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Cambiar</span>
                  </button>
                )}
              </div>
            ) : (
              <p className="mb-1.5 text-[13px] font-semibold text-[var(--brand)]">
                Morita Pastelería Casera
              </p>
            )}

            <h1 className="font-display text-[34px] sm:text-[44px] lg:text-[48px] font-extrabold leading-[1.03] tracking-[-0.03em] text-[var(--ink)] text-balance">
              Tu antojo casero,{' '}
              <span className="text-[var(--brand)]">recién horneado.</span>
            </h1>

            <p className="mt-3 text-[13.5px] sm:text-[14.5px] font-medium text-[var(--mute)]">
              <span className="text-[var(--ink)]">
                🧁 Horneado a pedido · coordinamos tu entrega por WhatsApp
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Continuous Living Flavor Marquee Ribbon leading directly into the menu */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full overflow-hidden border-t border-[var(--line)] bg-[var(--chip)]/65 py-2"
      >
        <div className="animate-morita-marquee flex w-max items-center gap-6 whitespace-nowrap text-[12.5px] font-semibold text-[var(--mute)]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, i) => (
            <span key={`${label}-${i}`} className="flex items-center gap-6">
              <span>{label}</span>
              <span className="text-[var(--brand)]">·</span>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
};

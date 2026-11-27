import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { formatMoney, type Product } from './data/menu';
import { useAppBadge } from './hooks/useAppBadge';
import { useLiveStore } from './hooks/useLiveStore';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';
import { AdminPanel } from './components/AdminPanel';
import { AppTopBar } from './components/AppTopBar';
import { BottomNav, type AppTab } from './components/BottomNav';
import { HeroCover } from './components/HeroCover';
import { LoadingScreen } from './components/LoadingScreen';
import { CategoryTabs } from './components/CategoryTabs';
import { ProductCard } from './components/ProductCard';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { FavoritesView } from './components/FavoritesView';
import { ProfileView, type SavedOrder } from './components/ProfileView';
import { CartBar } from './components/CartBar';
import { CartSheet, type CompletedOrderSummary } from './components/CartSheet';
import { InstallSheet } from './components/InstallSheet';
import { OfflineBanner } from './components/OfflineBanner';
import { WelcomeNameSheet } from './components/WelcomeNameSheet';
import { Toast, type ToastMessage } from './components/Toast';

const CART_STORAGE_KEY = 'morita-cart-v1';
const CUSTOMER_NAME_STORAGE_KEY = 'morita-customer-name-v1';
const CUSTOMER_PHONE_STORAGE_KEY = 'morita-customer-phone-v1';
const CUSTOMER_ADDRESS_STORAGE_KEY = 'morita-customer-address-v1';
const NAME_DISMISSED_STORAGE_KEY = 'morita-name-dismissed-v1';
const FAVORITES_STORAGE_KEY = 'morita-favorites-v1';
const ORDERS_STORAGE_KEY = 'morita-orders-v1';
const COMPLETED_ORDER_SESSION_KEY = 'morita-completed-order-v1';
const COMPLETED_ORDER_TTL_MS = 30 * 60 * 1000;

function loadSavedString(key: string): string {
  try {
    return (localStorage.getItem(key) || '').trim();
  } catch {
    return '';
  }
}

function loadNameDismissed(): boolean {
  try {
    return localStorage.getItem(NAME_DISMISSED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function loadSavedCart(): Record<number, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const cleaned: Record<number, number> = {};
    for (const [key, val] of Object.entries(parsed)) {
      const id = Number(key);
      const qty = typeof val === 'number' ? Math.floor(val) : 0;
      if (Number.isFinite(id) && id > 0 && qty > 0) {
        cleaned[id] = qty;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function loadSavedFavorites(): number[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown[];
    return Array.isArray(parsed)
      ? parsed.map(Number).filter((id) => Number.isFinite(id) && id > 0)
      : [];
  } catch {
    return [];
  }
}

function loadSavedOrders(): SavedOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedOrder[];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function getInitialTabFromUrl(): AppTab {
  try {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'favorites' || tab === 'profile') return tab;
  } catch {
    // ignore
  }
  return 'home';
}

function loadCompletedOrder(): CompletedOrderSummary | null {
  try {
    const raw = sessionStorage.getItem(COMPLETED_ORDER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CompletedOrderSummary>;
    if (
      typeof parsed?.createdAt !== 'number' ||
      Date.now() - parsed.createdAt > COMPLETED_ORDER_TTL_MS ||
      !Array.isArray(parsed.items) ||
      typeof parsed.total !== 'number'
    ) {
      sessionStorage.removeItem(COMPLETED_ORDER_SESSION_KEY);
      return null;
    }
    return {
      customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
      items: parsed.items,
      total: parsed.total,
      whatsappUrl: typeof parsed.whatsappUrl === 'string' ? parsed.whatsappUrl : '',
      createdAt: parsed.createdAt,
    };
  } catch {
    return null;
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const liveStore = useLiveStore();
  const { settings, categories: rawCategories, products: allProducts } = liveStore;

  const [completedOrder, setCompletedOrder] = useState<CompletedOrderSummary | null>(
    loadCompletedOrder
  );
  const [isLoading, setIsLoading] = useState(() => !loadCompletedOrder());
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTabFromUrl);
  const [activeCategory, setActiveCategory] = useState<string>('Todo');
  const [cart, setCart] = useState<Record<number, number>>(loadSavedCart);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(loadSavedFavorites);
  const [recentOrders, setRecentOrders] = useState<SavedOrder[]>(loadSavedOrders);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(() => Boolean(loadCompletedOrder()));
  const [isInstallSheetOpen, setIsInstallSheetOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [customerName, setCustomerName] = useState<string>(() =>
    loadSavedString(CUSTOMER_NAME_STORAGE_KEY)
  );
  const [savedPhone, setSavedPhone] = useState<string>(() =>
    loadSavedString(CUSTOMER_PHONE_STORAGE_KEY)
  );
  const [savedAddress, setSavedAddress] = useState<string>(() =>
    loadSavedString(CUSTOMER_ADDRESS_STORAGE_KEY)
  );
  const [isReturningCustomer] = useState<boolean>(() =>
    Boolean(loadSavedString(CUSTOMER_NAME_STORAGE_KEY))
  );
  const [isWelcomeNameOpen, setIsWelcomeNameOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const hasPromptedNameRef = useRef(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const catalogAnchorRef = useRef<HTMLDivElement>(null);

  // Only show available products to customers in the storefront
  const availableProducts = useMemo(
    () => allProducts.filter((p) => p.isAvailable !== false),
    [allProducts]
  );

  // Dynamic category tab list derived from active categories + available products
  const categoryTabNames = useMemo(() => {
    const orderedActiveNames = rawCategories
      .filter((c) => c.isActive)
      .map((c) => c.name);
    const productCategorySet = new Set(availableProducts.map((p) => p.c));
    const visibleOrdered = orderedActiveNames.filter((name) =>
      productCategorySet.has(name)
    );
    // Include any product category not yet in orderedActiveNames
    for (const p of availableProducts) {
      if (!visibleOrdered.includes(p.c)) {
        visibleOrdered.push(p.c);
      }
    }
    return ['Todo', ...visibleOrdered];
  }, [rawCategories, availableProducts]);

  // Reset activeCategory if an admin deleted or renamed the selected category in real time
  useEffect(() => {
    if (!categoryTabNames.includes(activeCategory)) {
      setActiveCategory('Todo');
    }
  }, [categoryTabNames, activeCategory]);

  // Sync selectedProduct details live if admin edits it while modal is open
  useEffect(() => {
    if (!selectedProduct) return;
    const fresh = availableProducts.find((p) => p.id === selectedProduct.id);
    if (!fresh) {
      setSelectedProduct(null);
    } else if (fresh !== selectedProduct) {
      setSelectedProduct(fresh);
    }
  }, [availableProducts, selectedProduct]);

  const showToast = useCallback(
    (
      text: string,
      options?: { actionLabel?: string; onAction?: () => void; durationMs?: number }
    ) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        text,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      const duration = options?.durationMs ?? (options?.actionLabel ? 6500 : 2600);
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, duration);
    },
    []
  );

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Handle PWA shortcut ?open=cart or ?admin=1 once LoadingScreen clears
  useEffect(() => {
    if (isLoading) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1') {
        setIsAdminOpen(true);
        window.history.replaceState({}, '', window.location.pathname);
        return;
      }
      if (params.get('open') === 'cart') {
        const hasItems = Object.values(cart).some((q) => q > 0);
        if (hasItems) {
          setIsCartOpen(true);
        } else {
          showToast('Tu pedido está vacío · elige un antojo');
        }
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // ignore
    }
  }, [isLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Listen to Service Worker offline-ready & update-available native events
  useEffect(() => {
    const onOfflineReady = () => {
      showToast('Morita lista para usar sin conexión');
    };
    const onNeedRefresh = (event: Event) => {
      const detail = (event as CustomEvent<{ update?: () => void }>).detail;
      showToast('Hay una actualización disponible', {
        actionLabel: 'Actualizar',
        onAction: () => detail?.update?.(),
        durationMs: 10000,
      });
    };

    window.addEventListener('morita-pwa-offline-ready', onOfflineReady);
    window.addEventListener('morita-pwa-need-refresh', onNeedRefresh);
    return () => {
      window.removeEventListener('morita-pwa-offline-ready', onOfflineReady);
      window.removeEventListener('morita-pwa-need-refresh', onNeedRefresh);
    };
  }, [showToast]);

  // Show warm, non-blocking welcome name sheet once right after LoadingScreen clears
  useEffect(() => {
    if (isLoading || isAdminOpen || hasPromptedNameRef.current) return;
    if (customerName || loadNameDismissed()) return;

    const timer = window.setTimeout(() => {
      hasPromptedNameRef.current = true;
      setIsEditingName(false);
      setIsWelcomeNameOpen(true);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isLoading, isAdminOpen, customerName]);

  // Single centralized scroll lock across all overlays to guarantee mobile scroll never freezes
  const hasBlockingOverlay =
    isLoading ||
    isCartOpen ||
    isWelcomeNameOpen ||
    isInstallSheetOpen ||
    isAdminOpen ||
    Boolean(selectedProduct);

  useEffect(() => {
    document.body.style.overflow = hasBlockingOverlay ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [hasBlockingOverlay]);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  const total = useMemo(
    () =>
      availableProducts.reduce(
        (sum, item) => sum + (cart[item.id] || 0) * item.p,
        0
      ),
    [availableProducts, cart]
  );

  const count = useMemo(
    () =>
      availableProducts.reduce((sum, item) => sum + (cart[item.id] || 0), 0),
    [availableProducts, cart]
  );

  const validFavoriteCount = useMemo(
    () => availableProducts.filter((p) => favoriteIds.includes(p.id)).length,
    [availableProducts, favoriteIds]
  );

  // Sync OS native app icon badge with active cart count
  useAppBadge(count);

  const visibleCategories = useMemo(
    () =>
      activeCategory === 'Todo' ? categoryTabNames.slice(1) : [activeCategory],
    [activeCategory, categoryTabNames]
  );

  const handleSaveCustomerName = useCallback((nextName: string) => {
    const cleaned = nextName.trim();
    if (!cleaned) return;
    setCustomerName(cleaned);
    setIsWelcomeNameOpen(false);
    setIsEditingName(false);
    try {
      localStorage.setItem(CUSTOMER_NAME_STORAGE_KEY, cleaned);
      localStorage.removeItem(NAME_DISMISSED_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleDismissWelcomeName = useCallback(() => {
    setIsWelcomeNameOpen(false);
    setIsEditingName(false);
    try {
      localStorage.setItem(NAME_DISMISSED_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleClearCustomerName = useCallback(() => {
    setCustomerName('');
    setIsWelcomeNameOpen(false);
    setIsEditingName(false);
    try {
      localStorage.removeItem(CUSTOMER_NAME_STORAGE_KEY);
      localStorage.setItem(NAME_DISMISSED_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleOpenEditName = useCallback(() => {
    setIsEditingName(true);
    setIsWelcomeNameOpen(true);
  }, []);

  const handleSaveDeliveryDetails = useCallback(
    (phone: string, address: string) => {
      setSavedPhone(phone);
      setSavedAddress(address);
      try {
        localStorage.setItem(CUSTOMER_PHONE_STORAGE_KEY, phone);
        localStorage.setItem(CUSTOMER_ADDRESS_STORAGE_KEY, address);
      } catch {
        // ignore
      }
      showToast('Datos de entrega guardados');
    },
    [showToast]
  );

  const clearCompletedOrder = useCallback(() => {
    setCompletedOrder(null);
    try {
      sessionStorage.removeItem(COMPLETED_ORDER_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const handleReturnToCatalog = useCallback(() => {
    clearCompletedOrder();
    setIsCartOpen(false);
    setActiveTab('home');
    setActiveCategory('Todo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearCompletedOrder]);

  const handleOrderSubmitted = useCallback(
    (details: {
      name: string;
      phone: string;
      address: string;
      summary: CompletedOrderSummary;
    }) => {
      setSavedPhone(details.phone);
      setSavedAddress(details.address);
      try {
        localStorage.setItem(CUSTOMER_PHONE_STORAGE_KEY, details.phone);
        localStorage.setItem(CUSTOMER_ADDRESS_STORAGE_KEY, details.address);
      } catch {
        // ignore
      }

      const items = availableProducts
        .filter((p) => (cart[p.id] || 0) > 0)
        .map((p) => ({ id: p.id, qty: cart[p.id] }));

      if (items.length > 0) {
        const nextOrder: SavedOrder = {
          id: String(Date.now()),
          dateISO: new Date().toISOString(),
          items,
          total,
        };
        setRecentOrders((prev) => {
          const updated = [nextOrder, ...prev].slice(0, 5);
          try {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      }

      // Clear active cart immediately and persist confirmation so returning from WhatsApp
      // shows "¡Pedido realizado!" instead of the checkout form again.
      setCart({});
      try {
        localStorage.setItem(CART_STORAGE_KEY, '{}');
        sessionStorage.setItem(
          COMPLETED_ORDER_SESSION_KEY,
          JSON.stringify(details.summary)
        );
      } catch {
        // ignore
      }
      setCompletedOrder(details.summary);
    },
    [availableProducts, cart, total]
  );

  const handleReorder = useCallback(
    (order: SavedOrder) => {
      clearCompletedOrder();
      const nextCart: Record<number, number> = {};
      const validIds = new Set(availableProducts.map((p) => p.id));
      for (const item of order.items) {
        if (validIds.has(item.id) && item.qty > 0) {
          nextCart[item.id] = item.qty;
        }
      }
      setCart(nextCart);
      setIsCartOpen(true);
      showToast('Pedido cargado al carrito');
    },
    [availableProducts, clearCompletedOrder, showToast]
  );

  const handleChangeQuantity = useCallback((id: number, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[id] || 0) + delta);
      if (nextQty === 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: nextQty };
    });
  }, []);

  const handleSetQuantity = useCallback((id: number, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: quantity };
    });
  }, []);

  const handleToggleFavorite = useCallback(
    (id: number) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(id);
        const product = availableProducts.find((p) => p.id === id);
        if (exists) {
          if (product) showToast('Quitado de favoritos');
          return prev.filter((item) => item !== id);
        }
        if (product) showToast('Guardado en favoritos');
        return [...prev, id];
      });
    },
    [availableProducts, showToast]
  );

  const handleSelectTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCartFromNav = useCallback(() => {
    if (count === 0) {
      showToast('Tu pedido está vacío · elige un antojo del menú');
      if (activeTab !== 'home') {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    setIsCartOpen(true);
  }, [count, activeTab, showToast]);

  const handleInstallClick = useCallback(async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        showToast('¡Morita instalada en tu pantalla de inicio!');
      }
      return;
    }
    setIsInstallSheetOpen(true);
  }, [isInstallable, install, showToast]);

  const handleShare = useCallback(
    async (shareData: { title: string; text: string; url: string }) => {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        showToast('Enlace copiado para compartir');
      } catch {
        showToast('Comparte este enlace desde tu navegador');
      }
    },
    [showToast]
  );

  const handleShareApp = useCallback(() => {
    void handleShare({
      title: settings.businessName,
      text: `Mira el catálogo de ${settings.businessName} — postres y saladitos horneados a pedido:`,
      url: window.location.origin,
    });
  }, [handleShare, settings.businessName]);

  const handleShareProduct = useCallback(
    (product: Product) => {
      void handleShare({
        title: `${product.n} · ${settings.businessName}`,
        text: `Mira este antojo en ${settings.businessName}: ${product.n} (${formatMoney(product.p)}) — ${product.d}`,
        url: window.location.origin,
      });
    },
    [handleShare, settings.businessName]
  );

  const handleCopyYape = useCallback(async () => {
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
    showToast(`Yape ${settings.yapeNumber} copiado`);
  }, [settings.yapeNumber, showToast]);

  const handleJumpToCategory = useCallback(
    (category: string) => {
      setActiveTab('home');
      if (categoryTabNames.includes(category)) {
        setActiveCategory(category);
      }
      window.setTimeout(() => {
        catalogAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    },
    [categoryTabNames]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-dvh bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200 ${
          count > 0
            ? 'pb-[calc(140px+env(safe-area-inset-bottom,0px))] md:pb-24'
            : 'pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-8'
        }`}
      >
        <LoadingScreen
          isVisible={isLoading}
          onComplete={handleLoadingComplete}
        />

        <OfflineBanner />

        <AppTopBar
          theme={theme}
          activeTab={activeTab}
          favoritesCount={validFavoriteCount}
          showInstallButton={!isInstalled}
          businessName={settings.businessName}
          logoUrl={settings.logoUrl}
          onToggleTheme={toggleTheme}
          onInstallClick={handleInstallClick}
          onSelectTab={handleSelectTab}
        />

        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <HeroCover
                products={availableProducts}
                settings={settings}
                onJumpToCategory={handleJumpToCategory}
                onSelectProduct={setSelectedProduct}
                isReady={!isLoading}
                customerName={customerName}
                isReturningCustomer={isReturningCustomer}
                onEditName={handleOpenEditName}
              />

              <div
                ref={catalogAnchorRef}
                className="scroll-mt-[calc(60px+env(safe-area-inset-top,0px))]"
              >
                <CategoryTabs
                  categories={categoryTabNames}
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                />
              </div>

              <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-2">
                {visibleCategories.map((category) => {
                  const items = availableProducts.filter((p) => p.c === category);
                  if (items.length === 0) return null;
                  return (
                    <section key={category} className="mt-6 first:mt-4">
                      <h2 className="mb-3 font-display text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[var(--ink)]">
                        {category}
                      </h2>
                      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                        {items.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            quantity={cart[product.id] || 0}
                            isFavorite={favoriteIds.includes(product.id)}
                            onChangeQuantity={handleChangeQuantity}
                            onToggleFavorite={handleToggleFavorite}
                            onSelectProduct={setSelectedProduct}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </main>

              <footer className="mx-auto mt-8 max-w-5xl border-t border-[var(--line)]/70 px-4 pt-5 pb-3 text-center">
                {(settings.instagramUrl || settings.tiktokUrl) && (
                  <>
                    <p className="text-[12.5px] font-semibold text-[var(--mute)]">
                      Síguenos en redes
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5">
                      {settings.instagramUrl && (
                        <a
                          href={settings.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Seguir a ${settings.businessName} en Instagram`}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-[13.5px] font-bold text-[var(--ink)] shadow-xs transition hover:border-[var(--brand)] hover:text-[var(--brand)] active:scale-95"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4 shrink-0 text-[var(--brand)]"
                            aria-hidden="true"
                          >
                            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                          </svg>
                          <span>Instagram</span>
                        </a>
                      )}

                      {settings.tiktokUrl && (
                        <a
                          href={settings.tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Seguir a ${settings.businessName} en TikTok`}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-[13.5px] font-bold text-[var(--ink)] shadow-xs transition hover:border-[var(--brand)] hover:text-[var(--brand)] active:scale-95"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-4 w-4 shrink-0 text-[var(--brand)]"
                            aria-hidden="true"
                          >
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .595.042.88.125V9.4a6.33 6.33 0 0 0-.88-.06A6.34 6.34 0 0 0 3.14 15.7a6.34 6.34 0 0 0 10.86 4.43 6.3 6.3 0 0 0 1.86-4.46V8.7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.13Z" />
                          </svg>
                          <span>TikTok</span>
                        </a>
                      )}
                    </div>
                  </>
                )}

                <p className="mt-3 text-[13px] text-[var(--mute)]">
                  Pedidos: {settings.yapeNumber} · {settings.socialHandle}
                </p>
              </footer>
            </motion.div>
          )}

          {activeTab === 'favorites' && (
            <FavoritesView
              products={availableProducts}
              favoriteIds={favoriteIds}
              cart={cart}
              onChangeQuantity={handleChangeQuantity}
              onToggleFavorite={handleToggleFavorite}
              onSelectProduct={setSelectedProduct}
              onExploreMenu={() => handleSelectTab('home')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              products={availableProducts}
              settings={settings}
              customerName={customerName}
              savedPhone={savedPhone}
              savedAddress={savedAddress}
              recentOrders={recentOrders}
              theme={theme}
              isInstalled={isInstalled}
              onToggleTheme={toggleTheme}
              onEditName={handleOpenEditName}
              onSaveDeliveryDetails={handleSaveDeliveryDetails}
              onReorder={handleReorder}
              onInstallClick={handleInstallClick}
              onShareApp={handleShareApp}
              onCopyYape={handleCopyYape}
              onOpenAdmin={() => setIsAdminOpen(true)}
            />
          )}
        </AnimatePresence>

        <CartBar
          count={count}
          total={total}
          onOpen={() => setIsCartOpen(true)}
        />

        <BottomNav
          activeTab={activeTab}
          favoritesCount={validFavoriteCount}
          cartCount={count}
          onSelectTab={handleSelectTab}
          onOpenCart={handleOpenCartFromNav}
        />

        <ProductDetailSheet
          product={selectedProduct}
          cartQuantity={selectedProduct ? cart[selectedProduct.id] || 0 : 0}
          isFavorite={selectedProduct ? favoriteIds.includes(selectedProduct.id) : false}
          onClose={() => setSelectedProduct(null)}
          onSetQuantity={handleSetQuantity}
          onToggleFavorite={handleToggleFavorite}
          onShareProduct={handleShareProduct}
        />

        <CartSheet
          isOpen={isCartOpen}
          cart={cart}
          products={availableProducts}
          settings={settings}
          total={total}
          count={count}
          initialName={customerName}
          initialPhone={savedPhone}
          initialAddress={savedAddress}
          completedOrder={completedOrder}
          onClose={() => setIsCartOpen(false)}
          onReturnToCatalog={handleReturnToCatalog}
          onChangeQuantity={handleChangeQuantity}
          onSaveCustomerName={handleSaveCustomerName}
          onOrderSubmitted={handleOrderSubmitted}
        />

        <WelcomeNameSheet
          isOpen={isWelcomeNameOpen}
          currentName={customerName}
          isEditing={isEditingName}
          onSave={handleSaveCustomerName}
          onDismiss={handleDismissWelcomeName}
          onClear={handleClearCustomerName}
        />

        <AdminPanel
          isOpen={isAdminOpen}
          isSupabaseConfigured={liveStore.isSupabaseConfigured}
          user={liveStore.user}
          isAdmin={liveStore.isAdmin}
          hasAnyAdmin={liveStore.hasAnyAdmin}
          authLoading={liveStore.authLoading}
          settings={settings}
          categories={rawCategories}
          products={allProducts}
          onClose={() => setIsAdminOpen(false)}
          onSignIn={liveStore.signIn}
          onSignUp={liveStore.signUp}
          onSignOut={liveStore.signOut}
          onClaimInitialAdmin={liveStore.claimInitialAdmin}
          onCreateProduct={liveStore.createProduct}
          onUpdateProduct={liveStore.updateProduct}
          onDeleteProduct={liveStore.deleteProduct}
          onCreateCategory={liveStore.createCategory}
          onUpdateCategory={liveStore.updateCategory}
          onDeleteCategory={liveStore.deleteCategory}
          onUpdateStoreSettings={liveStore.updateStoreSettings}
          onUploadImage={liveStore.uploadImage}
          onNotify={(msg) => showToast(msg)}
        />

        <InstallSheet
          isOpen={isInstallSheetOpen}
          isIOS={isIOS}
          onClose={() => setIsInstallSheetOpen(false)}
        />

        <Toast toast={toast} hasCartBar={count > 0} />
      </div>
    </MotionConfig>
  );
}

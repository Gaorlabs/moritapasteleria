import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CATEGORIES, formatMoney, PRODUCTS, YAPE_NUMBER, type Product } from './data/menu';
import { useAppBadge } from './hooks/useAppBadge';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';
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
import { CartSheet } from './components/CartSheet';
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
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    const cleaned: Record<number, number> = {};
    for (const [key, val] of Object.entries(parsed)) {
      const id = Number(key);
      const qty = typeof val === 'number' ? Math.floor(val) : 0;
      if (validIds.has(id) && qty > 0) {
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
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    return Array.isArray(parsed)
      ? parsed.map(Number).filter((id) => validIds.has(id))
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

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTabFromUrl);
  const [activeCategory, setActiveCategory] = useState<string>('Todo');
  const [cart, setCart] = useState<Record<number, number>>(loadSavedCart);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(loadSavedFavorites);
  const [recentOrders, setRecentOrders] = useState<SavedOrder[]>(loadSavedOrders);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInstallSheetOpen, setIsInstallSheetOpen] = useState(false);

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

  const showToast = useCallback(
    (text: string, options?: { actionLabel?: string; onAction?: () => void; durationMs?: number }) => {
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

  // Handle PWA shortcut ?open=cart once LoadingScreen clears
  useEffect(() => {
    if (isLoading) return;
    try {
      const params = new URLSearchParams(window.location.search);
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
    if (isLoading || hasPromptedNameRef.current) return;
    if (customerName || loadNameDismissed()) return;

    const timer = window.setTimeout(() => {
      hasPromptedNameRef.current = true;
      setIsEditingName(false);
      setIsWelcomeNameOpen(true);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isLoading, customerName]);

  // Single centralized scroll lock across all overlays to guarantee mobile scroll never freezes
  const hasBlockingOverlay =
    isLoading ||
    isCartOpen ||
    isWelcomeNameOpen ||
    isInstallSheetOpen ||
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
    () => PRODUCTS.reduce((sum, item) => sum + (cart[item.id] || 0) * item.p, 0),
    [cart]
  );

  const count = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  // Sync OS native app icon badge with active cart count
  useAppBadge(count);

  const visibleCategories = useMemo(
    () => (activeCategory === 'Todo' ? CATEGORIES.slice(1) : [activeCategory]),
    [activeCategory]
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

  const handleOrderSubmitted = useCallback(
    (details: { name: string; phone: string; address: string }) => {
      setSavedPhone(details.phone);
      setSavedAddress(details.address);
      try {
        localStorage.setItem(CUSTOMER_PHONE_STORAGE_KEY, details.phone);
        localStorage.setItem(CUSTOMER_ADDRESS_STORAGE_KEY, details.address);
      } catch {
        // ignore
      }

      const items = Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ id: Number(id), qty }));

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
    },
    [cart, total]
  );

  const handleReorder = useCallback(
    (order: SavedOrder) => {
      const nextCart: Record<number, number> = {};
      const validIds = new Set(PRODUCTS.map((p) => p.id));
      for (const item of order.items) {
        if (validIds.has(item.id) && item.qty > 0) {
          nextCart[item.id] = item.qty;
        }
      }
      setCart(nextCart);
      setIsCartOpen(true);
      showToast('Pedido cargado al carrito');
    },
    [showToast]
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
        const product = PRODUCTS.find((p) => p.id === id);
        if (exists) {
          if (product) showToast(`Quitado de favoritos`);
          return prev.filter((item) => item !== id);
        }
        if (product) showToast(`Guardado en favoritos`);
        return [...prev, id];
      });
    },
    [showToast]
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
      title: 'Morita Pastelería Casera',
      text: 'Mira el catálogo de Morita Pastelería Casera — postres y saladitos horneados a pedido:',
      url: window.location.origin,
    });
  }, [handleShare]);

  const handleShareProduct = useCallback(
    (product: Product) => {
      void handleShare({
        title: `${product.n} · Morita Pastelería`,
        text: `Mira este antojo en Morita Pastelería: ${product.n} (${formatMoney(product.p)}) — ${product.d}`,
        url: window.location.origin,
      });
    },
    [handleShare]
  );

  const handleCopyYape = useCallback(async () => {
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
    showToast(`Yape ${YAPE_NUMBER} copiado`);
  }, [showToast]);

  const handleJumpToCategory = useCallback((category: string) => {
    setActiveTab('home');
    if (CATEGORIES.includes(category)) {
      setActiveCategory(category);
    }
    window.setTimeout(() => {
      catalogAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] pb-[calc(152px+env(safe-area-inset-bottom,0px))] md:pb-28 transition-colors duration-200">
        <LoadingScreen
          isVisible={isLoading}
          onComplete={handleLoadingComplete}
        />

        <OfflineBanner />

        <AppTopBar
          theme={theme}
          activeTab={activeTab}
          favoritesCount={favoriteIds.length}
          showInstallButton={!isInstalled}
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
                  categories={CATEGORIES}
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                />
              </div>

              <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-2">
                {visibleCategories.map((category) => {
                  const items = PRODUCTS.filter((p) => p.c === category);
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

              <footer className="mx-auto mt-10 max-w-5xl px-4 py-6 text-center text-[13px] text-[var(--mute)]">
                Pedidos: 975 964 103 · @MoritaPasteleria
              </footer>
            </motion.div>
          )}

          {activeTab === 'favorites' && (
            <FavoritesView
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
          favoritesCount={favoriteIds.length}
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
          total={total}
          count={count}
          initialName={customerName}
          initialPhone={savedPhone}
          initialAddress={savedAddress}
          onClose={() => setIsCartOpen(false)}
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

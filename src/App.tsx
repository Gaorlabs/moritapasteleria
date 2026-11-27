import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CATEGORIES, PRODUCTS } from './data/menu';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';
import { HeroCover } from './components/HeroCover';
import { LoadingScreen } from './components/LoadingScreen';
import { CategoryTabs } from './components/CategoryTabs';
import { ProductCard } from './components/ProductCard';
import { CartBar } from './components/CartBar';
import { CartSheet } from './components/CartSheet';
import { InstallSheet } from './components/InstallSheet';
import { OfflineBanner } from './components/OfflineBanner';
import { WelcomeNameSheet } from './components/WelcomeNameSheet';

const CART_STORAGE_KEY = 'morita-cart-v1';
const CUSTOMER_NAME_STORAGE_KEY = 'morita-customer-name-v1';
const NAME_DISMISSED_STORAGE_KEY = 'morita-name-dismissed-v1';

function loadSavedCustomerName(): string {
  try {
    return (localStorage.getItem(CUSTOMER_NAME_STORAGE_KEY) || '').trim();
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

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('Todo');
  const [cart, setCart] = useState<Record<number, number>>(loadSavedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInstallSheetOpen, setIsInstallSheetOpen] = useState(false);

  const [customerName, setCustomerName] = useState<string>(loadSavedCustomerName);
  const [isReturningCustomer] = useState<boolean>(() => Boolean(loadSavedCustomerName()));
  const [isWelcomeNameOpen, setIsWelcomeNameOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const hasPromptedNameRef = useRef(false);

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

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

  const catalogAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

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

  const total = useMemo(
    () => PRODUCTS.reduce((sum, item) => sum + (cart[item.id] || 0) * item.p, 0),
    [cart]
  );

  const count = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  const visibleCategories = useMemo(
    () => (activeCategory === 'Todo' ? CATEGORIES.slice(1) : [activeCategory]),
    [activeCategory]
  );

  const handleInstallClick = useCallback(async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setIsInstallSheetOpen(true);
  }, [isInstallable, install]);

  const handleJumpToCategory = useCallback((category: string) => {
    if (CATEGORIES.includes(category)) {
      setActiveCategory(category);
    }
    catalogAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[var(--bg)] text-[var(--ink)] pb-28 transition-colors duration-200">
        <LoadingScreen
          isVisible={isLoading}
          onComplete={handleLoadingComplete}
        />

        <OfflineBanner />

        <HeroCover
          theme={theme}
          onToggleTheme={toggleTheme}
          showInstallButton={!isInstalled}
          onInstallClick={handleInstallClick}
          onJumpToCategory={handleJumpToCategory}
          isReady={!isLoading}
          customerName={customerName}
          isReturningCustomer={isReturningCustomer}
          onEditName={handleOpenEditName}
        />

        <div ref={catalogAnchorRef} className="scroll-mt-0">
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
                      onChangeQuantity={handleChangeQuantity}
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

        <CartBar
          count={count}
          total={total}
          onOpen={() => setIsCartOpen(true)}
        />

        <CartSheet
          isOpen={isCartOpen}
          cart={cart}
          total={total}
          count={count}
          initialName={customerName}
          onClose={() => setIsCartOpen(false)}
          onChangeQuantity={handleChangeQuantity}
          onSaveCustomerName={handleSaveCustomerName}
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
      </div>
    </MotionConfig>
  );
}

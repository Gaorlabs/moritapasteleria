import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Store,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import schemaSqlRaw from '../../supabase/schema.sql?raw';
import {
  formatMoney,
  type Product,
  type StoreCategory,
  type StoreSettings,
} from '../data/menu';
import type { ProductMutationInput } from '../hooks/useLiveStore';
import { triggerHaptic } from '../utils/haptics';

type AdminSection = 'products' | 'categories' | 'business';

interface AdminPanelProps {
  isOpen: boolean;
  isSupabaseConfigured: boolean;
  user: User | null;
  isAdmin: boolean;
  hasAnyAdmin: boolean;
  authLoading: boolean;
  settings: StoreSettings;
  categories: StoreCategory[];
  products: Product[];
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  onSignOut: () => Promise<void>;
  onClaimInitialAdmin: () => Promise<boolean>;
  onCreateProduct: (input: ProductMutationInput) => Promise<void>;
  onUpdateProduct: (id: number, input: Partial<ProductMutationInput>) => Promise<void>;
  onDeleteProduct: (id: number) => Promise<void>;
  onCreateCategory: (name: string) => Promise<void>;
  onUpdateCategory: (
    id: number,
    updates: { name?: string; isActive?: boolean; sortOrder?: number }
  ) => Promise<void>;
  onDeleteCategory: (id: number) => Promise<void>;
  onUpdateStoreSettings: (next: StoreSettings) => Promise<void>;
  onUploadImage: (file: File, folder: 'products' | 'brand') => Promise<string>;
  onNotify: (message: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  isSupabaseConfigured,
  user,
  isAdmin,
  hasAnyAdmin,
  authLoading,
  settings,
  categories,
  products,
  onClose,
  onSignIn,
  onSignUp,
  onSignOut,
  onClaimInitialAdmin,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateStoreSettings,
  onUploadImage,
  onNotify,
}) => {
  const [section, setSection] = useState<AdminSection>('products');
  const [sqlCopied, setSqlCopied] = useState(false);

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | 'new' | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCatId, setProdCatId] = useState<number | ''>('');
  const [prodImage, setProdImage] = useState('');
  const [prodEmoji, setProdEmoji] = useState('🧁');
  const [prodAvailable, setProdAvailable] = useState(true);
  const [prodUploading, setProdUploading] = useState(false);
  const [prodSaving, setProdSaving] = useState(false);
  const [prodError, setProdError] = useState('');
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<number | null>(null);

  // Category editor state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [catBusy, setCatBusy] = useState(false);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<number | null>(null);

  // Store settings form state
  const [bizForm, setBizForm] = useState<StoreSettings>(settings);
  const [bizSaving, setBizSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);

  useEffect(() => {
    setBizForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingProduct) {
          setEditingProduct(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingProduct, onClose]);

  const handleCopySql = async () => {
    triggerHaptic(12);
    try {
      await navigator.clipboard.writeText(schemaSqlRaw);
      setSqlCopied(true);
      onNotify('Script SQL copiado · pégalo en Supabase SQL Editor');
      window.setTimeout(() => setSqlCopied(false), 2500);
    } catch {
      onNotify('Abre el archivo supabase/schema.sql para copiarlo');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await onSignIn(email, password);
        onNotify('Sesión iniciada');
      } else {
        const res = await onSignUp(email, password);
        if (res.needsEmailConfirmation) {
          setAuthNotice('Revisa tu correo para confirmar tu cuenta y luego inicia sesión.');
          setAuthMode('login');
        } else {
          onNotify('Cuenta creada');
        }
      }
    } catch (err) {
      setAuthError((err as Error).message || 'No se pudo iniciar sesión.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleClaimAdmin = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      const ok = await onClaimInitialAdmin();
      if (ok) {
        onNotify('¡Listo! Ya eres el administrador principal');
      } else {
        setAuthError('Ya existe un administrador registrado en este proyecto.');
      }
    } catch (err) {
      setAuthError((err as Error).message || 'No se pudo activar la cuenta de administrador.');
    } finally {
      setAuthBusy(false);
    }
  };

  const openNewProduct = () => {
    triggerHaptic(10);
    setEditingProduct('new');
    setProdName('');
    setProdDesc('');
    setProdPrice('');
    setProdCatId(categories[0]?.id ?? '');
    setProdImage('');
    setProdEmoji('🧁');
    setProdAvailable(true);
    setProdError('');
  };

  const openEditProduct = (product: Product) => {
    triggerHaptic(10);
    setEditingProduct(product);
    setProdName(product.n);
    setProdDesc(product.d);
    setProdPrice(String(product.p));
    const matchedCat =
      categories.find((c) => c.id === product.categoryId) ||
      categories.find((c) => c.name.toLowerCase() === product.c.toLowerCase());
    setProdCatId(matchedCat?.id ?? '');
    setProdImage(product.image);
    setProdEmoji(product.fallbackEmoji || '🧁');
    setProdAvailable(product.isAvailable !== false);
    setProdError('');
  };

  const handleProductPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProdUploading(true);
    setProdError('');
    try {
      const publicUrl = await onUploadImage(file, 'products');
      setProdImage(publicUrl);
      onNotify('Foto subida correctamente');
    } catch (err) {
      setProdError((err as Error).message || 'Error al subir la foto.');
    } finally {
      setProdUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = prodName.trim();
    const numericPrice = Number(prodPrice);
    const chosenCat = categories.find((c) => c.id === Number(prodCatId));

    if (!trimmedName) {
      setProdError('Ingresa el nombre del producto.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setProdError('Ingresa un precio válido.');
      return;
    }
    if (!chosenCat) {
      setProdError('Selecciona una categoría.');
      return;
    }

    setProdSaving(true);
    setProdError('');
    try {
      const payload: ProductMutationInput = {
        categoryId: chosenCat.id,
        categoryName: chosenCat.name,
        name: trimmedName,
        description: prodDesc.trim(),
        price: numericPrice,
        imageUrl: prodImage.trim(),
        fallbackEmoji: prodEmoji.trim() || '🧁',
        isAvailable: prodAvailable,
      };

      if (editingProduct === 'new') {
        await onCreateProduct(payload);
        onNotify('Producto creado · visible en tiempo real');
      } else if (editingProduct) {
        await onUpdateProduct(editingProduct.id, payload);
        onNotify('Producto actualizado en tiempo real');
      }
      setEditingProduct(null);
    } catch (err) {
      setProdError((err as Error).message || 'No se pudo guardar el producto.');
    } finally {
      setProdSaving(false);
    }
  };

  const handleToggleProductAvailability = async (product: Product) => {
    triggerHaptic(10);
    try {
      const nextState = product.isAvailable === false;
      await onUpdateProduct(product.id, { isAvailable: nextState });
      onNotify(nextState ? 'Producto activado en catálogo' : 'Producto ocultado del catálogo');
    } catch (err) {
      onNotify((err as Error).message || 'No se pudo actualizar.');
    }
  };

  const handleConfirmDeleteProduct = async (id: number) => {
    triggerHaptic(15);
    try {
      await onDeleteProduct(id);
      setConfirmDeleteProdId(null);
      onNotify('Producto eliminado');
    } catch (err) {
      onNotify((err as Error).message || 'No se pudo eliminar el producto.');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setCatBusy(true);
    try {
      await onCreateCategory(newCategoryName.trim());
      setNewCategoryName('');
      onNotify('Categoría creada en tiempo real');
    } catch (err) {
      onNotify((err as Error).message || 'No se pudo crear la categoría.');
    } finally {
      setCatBusy(false);
    }
  };

  const handleSaveCategoryName = async (id: number) => {
    if (!editingCatName.trim()) return;
    setCatBusy(true);
    try {
      await onUpdateCategory(id, { name: editingCatName.trim() });
      setEditingCatId(null);
      onNotify('Categoría actualizada');
    } catch (err) {
      onNotify((err as Error).message || 'No se pudo actualizar la categoría.');
    } finally {
      setCatBusy(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLogoUploading(true);
    try {
      const publicUrl = await onUploadImage(file, 'brand');
      setBizForm((prev) => ({ ...prev, logoUrl: publicUrl }));
      onNotify('Logo subido · guarda para aplicar');
    } catch (err) {
      onNotify((err as Error).message || 'No se pudo subir el logo.');
    } finally {
      setLogoUploading(false);
    }
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setBizSaving(true);
    try {
      await onUpdateStoreSettings(bizForm);
      onNotify('Datos de Morita actualizados en todos los dispositivos');
    } catch (err) {
      onNotify((err as Error).message || 'No se pudieron guardar los datos.');
    } finally {
      setBizSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] text-[var(--ink)]"
          role="dialog"
          aria-modal="true"
          aria-label="Panel de Administración de Morita Pastelería"
        >
          {/* Sticky Admin Top Bar */}
          <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-xl pt-safe">
            <div className="mx-auto flex h-[60px] max-w-4xl items-center justify-between gap-3 px-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onClose();
                  }}
                  aria-label="Volver a la tienda"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] transition active:scale-95 cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate font-display text-[18px] font-extrabold leading-tight text-[var(--ink)]">
                    Panel Admin
                  </h1>
                  <p className="truncate text-[11.5px] font-medium text-[var(--mute)]">
                    Gestión en tiempo real · Supabase
                  </p>
                </div>
              </div>

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    void onSignOut();
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--brand)] active:scale-95 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                  <span>Salir</span>
                </button>
              )}
            </div>
          </header>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 pb-[calc(32px+env(safe-area-inset-bottom,0px))]">
            <div className="mx-auto max-w-4xl">
              {/* STATE 1: Supabase env vars not configured yet */}
              {!isSupabaseConfigured ? (
                <div className="mx-auto max-w-xl rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand)]/15 text-[var(--brand)]">
                      <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-display text-[20px] font-extrabold text-[var(--ink)]">
                        Conecta tu proyecto Supabase
                      </h2>
                      <p className="text-[13px] text-[var(--mute)]">
                        Solo faltan 2 pasos para activar el panel y la sincronización en tiempo real.
                      </p>
                    </div>
                  </div>

                  <ol className="space-y-3 text-[13.5px] leading-relaxed text-[var(--ink)]">
                    <li className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
                      <strong className="block text-[var(--brand)]">
                        1. Crea las tablas, permisos y Storage
                      </strong>
                      Abre tu proyecto en Supabase → <strong>SQL Editor</strong>, pega el script completo y presiona <strong>Run</strong>.
                      <div className="mt-2.5">
                        <button
                          type="button"
                          onClick={handleCopySql}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[var(--brand-hover)] active:scale-95 cursor-pointer"
                        >
                          {sqlCopied ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{sqlCopied ? '¡SQL copiado!' : 'Copiar script SQL completo'}</span>
                        </button>
                      </div>
                    </li>

                    <li className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
                      <strong className="block text-[var(--brand)]">
                        2. Agrega tus credenciales en Secrets
                      </strong>
                      En la configuración de secretos/variables de entorno del proyecto, agrega:
                      <div className="mt-2 rounded-xl bg-[var(--card)] px-3 py-2 font-mono text-[12px] text-[var(--ink)] border border-[var(--line)] space-y-1">
                        <div>VITE_SUPABASE_URL</div>
                        <div>VITE_SUPABASE_ANON_KEY</div>
                      </div>
                      <p className="mt-2 text-[12px] text-[var(--mute)]">
                        Los encuentras en Supabase → <strong>Project Settings → API</strong> (Project URL y <code>anon public</code> key).
                      </p>
                    </li>
                  </ol>
                </div>
              ) : authLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-[var(--mute)]">
                  <Loader2 className="h-8 w-8 animate-spin text-[var(--brand)]" />
                  <p className="mt-3 text-sm font-medium">Verificando acceso…</p>
                </div>
              ) : !user ? (
                /* STATE 2: Supabase configured -> Admin Login / Sign Up */
                <div className="mx-auto max-w-md rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 shadow-xs">
                  <h2 className="font-display text-[22px] font-extrabold text-[var(--ink)]">
                    {authMode === 'login'
                      ? 'Ingresa como administrador'
                      : 'Crear cuenta de administrador'}
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[var(--mute)]">
                    {authMode === 'login'
                      ? 'Usa tu correo y contraseña de Supabase Auth para editar la tienda en vivo.'
                      : 'Crea tu cuenta y luego actívala como el administrador principal de Morita.'}
                  </p>

                  <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="admin-email" className="mb-1 block text-xs font-bold text-[var(--ink)]">
                        Correo electrónico
                      </label>
                      <input
                        id="admin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu-correo@ejemplo.com"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-3 text-base text-[var(--ink)]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-pass" className="mb-1 block text-xs font-bold text-[var(--ink)]">
                        Contraseña
                      </label>
                      <input
                        id="admin-pass"
                        type="password"
                        required
                        minLength={6}
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-3 text-base text-[var(--ink)]"
                      />
                    </div>

                    {authError && (
                      <p role="alert" className="text-xs font-semibold text-[#d33] dark:text-[#ff7b7b]">
                        {authError}
                      </p>
                    )}

                    {authNotice && (
                      <p className="rounded-xl bg-[var(--chip)] px-3 py-2 text-xs font-medium text-[var(--ink)]">
                        {authNotice}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                    >
                      {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{authMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</span>
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((m) => (m === 'login' ? 'signup' : 'login'));
                      setAuthError('');
                      setAuthNotice('');
                    }}
                    className="mt-3 w-full py-2 text-center text-xs font-semibold text-[var(--brand)] underline underline-offset-2 cursor-pointer"
                  >
                    {authMode === 'login'
                      ? '¿Primera vez? Crear cuenta de administrador'
                      : 'Ya tengo cuenta · Iniciar sesión'}
                  </button>
                </div>
              ) : !isAdmin ? (
                /* STATE 3: Signed in, check if first-time admin claim is open */
                <div className="mx-auto max-w-md rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-6 text-center shadow-xs space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
                    <ShieldCheck className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-[20px] font-extrabold text-[var(--ink)]">
                      {!hasAnyAdmin
                        ? 'Activar administrador principal'
                        : 'Cuenta sin permisos de administrador'}
                    </h2>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--mute)]">
                      {!hasAnyAdmin
                        ? `Sesión iniciada como ${user.email}. Aún no hay un administrador registrado; puedes activar tu cuenta ahora.`
                        : `La cuenta ${user.email} no figura en la tabla admin_users de Supabase.`}
                    </p>
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs font-semibold text-[#d33] dark:text-[#ff7b7b]">
                      {authError}
                    </p>
                  )}

                  {!hasAnyAdmin && (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleClaimAdmin}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                    >
                      {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Activar mi cuenta como Admin</span>
                    </button>
                  )}
                </div>
              ) : (
                /* STATE 4: Verified Admin Dashboard */
                <div className="space-y-5">
                  {/* Section Switcher */}
                  <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-1.5">
                    {(
                      [
                        { id: 'products', label: 'Productos', icon: Package },
                        { id: 'categories', label: 'Categorías', icon: Tags },
                        { id: 'business', label: 'Empresa y Yape', icon: Store },
                      ] as const
                    ).map(({ id, label, icon: Icon }) => {
                      const active = section === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setSection(id);
                          }}
                          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                            active
                              ? 'bg-[var(--brand)] text-white shadow-xs'
                              : 'text-[var(--mute)] hover:text-[var(--ink)]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB 1: PRODUCTS CRUD */}
                  {section === 'products' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-[20px] font-extrabold text-[var(--ink)]">
                            Catálogo ({products.length})
                          </h2>
                          <p className="text-xs text-[var(--mute)]">
                            Cada cambio se refleja al instante en todos los celulares.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={openNewProduct}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-[var(--brand)] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-95 cursor-pointer"
                        >
                          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                          <span>Nuevo</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {products.map((product) => {
                          const hidden = product.isAvailable === false;
                          return (
                            <div
                              key={product.id}
                              className={`flex items-center gap-3 rounded-2xl border bg-[var(--card)] p-3 shadow-xs transition ${
                                hidden
                                  ? 'border-[var(--line)] opacity-65'
                                  : 'border-[var(--line)]'
                              }`}
                            >
                              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--chip)]">
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={product.n}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-2xl">
                                    {product.fallbackEmoji}
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-bold text-[var(--brand)]">
                                    {product.c}
                                  </span>
                                  {hidden && (
                                    <span className="rounded-md bg-[var(--chip)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--mute)]">
                                      Oculto
                                    </span>
                                  )}
                                </div>
                                <p className="truncate font-bold text-[15px] text-[var(--ink)]">
                                  {product.n}
                                </p>
                                <p className="font-display text-[14px] font-extrabold tabular-nums text-[var(--brand)]">
                                  {formatMoney(product.p)}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => void handleToggleProductAvailability(product)}
                                  aria-label={hidden ? 'Mostrar producto' : 'Ocultar producto'}
                                  title={hidden ? 'Mostrar en tienda' : 'Ocultar en tienda'}
                                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--ink)] transition active:scale-90 cursor-pointer"
                                >
                                  {hidden ? (
                                    <EyeOff className="h-4 w-4 text-[var(--mute)]" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-[var(--brand)]" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openEditProduct(product)}
                                  aria-label={`Editar ${product.n}`}
                                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--ink)] transition active:scale-90 cursor-pointer"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>

                                {confirmDeleteProdId === product.id ? (
                                  <button
                                    type="button"
                                    onClick={() => void handleConfirmDeleteProduct(product.id)}
                                    className="flex h-10 items-center rounded-xl bg-[#d33] px-2.5 text-xs font-bold text-white cursor-pointer"
                                  >
                                    Borrar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteProdId(product.id)}
                                    aria-label={`Eliminar ${product.n}`}
                                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[#d33] dark:text-[#ff7b7b] transition active:scale-90 cursor-pointer"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {products.length === 0 && (
                          <div className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--mute)]">
                            No hay productos todavía. Toca <strong>Nuevo</strong> para crear el primero.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: CATEGORIES CRUD */}
                  {section === 'categories' && (
                    <div className="space-y-4">
                      <form
                        onSubmit={handleCreateCategory}
                        className="flex gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3 shadow-xs"
                      >
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="Nueva categoría (ej. Alfajores, Tortas)"
                          maxLength={50}
                          className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                        />
                        <button
                          type="submit"
                          disabled={catBusy || !newCategoryName.trim()}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 text-sm font-bold text-white transition hover:bg-[var(--brand-hover)] active:scale-95 disabled:opacity-50 cursor-pointer"
                        >
                          <FolderPlus className="h-4 w-4" aria-hidden="true" />
                          <span>Crear</span>
                        </button>
                      </form>

                      <div className="space-y-2.5">
                        {categories.map((cat) => (
                          <div
                            key={cat.id}
                            className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3 shadow-xs"
                          >
                            {editingCatId === cat.id ? (
                              <div className="flex flex-1 items-center gap-2">
                                <input
                                  type="text"
                                  value={editingCatName}
                                  onChange={(e) => setEditingCatName(e.target.value)}
                                  maxLength={50}
                                  className="min-w-0 flex-1 rounded-xl border border-[var(--brand)] bg-[var(--bg)] px-3 py-2 text-base text-[var(--ink)]"
                                />
                                <button
                                  type="button"
                                  onClick={() => void handleSaveCategoryName(cat.id)}
                                  className="flex h-10 items-center rounded-xl bg-[var(--brand)] px-3 text-xs font-bold text-white cursor-pointer"
                                >
                                  Guardar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCatId(null)}
                                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--ink)] cursor-pointer"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-bold text-[15px] text-[var(--ink)]">
                                    {cat.name}
                                  </p>
                                  <p className="text-xs text-[var(--mute)]">
                                    {products.filter((p) => p.categoryId === cat.id || p.c === cat.name).length}{' '}
                                    productos
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCatId(cat.id);
                                      setEditingCatName(cat.name);
                                    }}
                                    aria-label={`Renombrar ${cat.name}`}
                                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--ink)] cursor-pointer"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>

                                  {confirmDeleteCatId === cat.id ? (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await onDeleteCategory(cat.id);
                                        setConfirmDeleteCatId(null);
                                        onNotify('Categoría eliminada');
                                      }}
                                      className="flex h-10 items-center rounded-xl bg-[#d33] px-2.5 text-xs font-bold text-white cursor-pointer"
                                    >
                                      Borrar
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteCatId(cat.id)}
                                      aria-label={`Eliminar ${cat.name}`}
                                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--chip)] text-[#d33] dark:text-[#ff7b7b] cursor-pointer"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: BUSINESS, YAPE & SOCIAL SETTINGS */}
                  {section === 'business' && (
                    <form
                      onSubmit={handleSaveBusiness}
                      className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-6 shadow-xs space-y-4"
                    >
                      {/* Brand Logo Upload */}
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)] bg-[#b4532a]">
                          {bizForm.logoUrl ? (
                            <img
                              src={bizForm.logoUrl}
                              alt="Logo"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-2xl font-extrabold text-white">
                              M
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <label className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--brand)] cursor-pointer">
                            {logoUploading ? (
                              <Loader2 className="h-4 w-4 animate-spin text-[var(--brand)]" />
                            ) : (
                              <Camera className="h-4 w-4 text-[var(--brand)]" />
                            )}
                            <span>{logoUploading ? 'Subiendo logo…' : 'Subir nuevo logo'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleLogoUpload}
                              className="sr-only"
                            />
                          </label>
                          <p className="mt-1 text-[11.5px] text-[var(--mute)]">
                            JPG, PNG o WebP · máx. 5 MB
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Nombre del negocio
                          </label>
                          <input
                            type="text"
                            required
                            value={bizForm.businessName}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, businessName: e.target.value }))
                            }
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Usuario redes (pie de página)
                          </label>
                          <input
                            type="text"
                            value={bizForm.socialHandle}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, socialHandle: e.target.value }))
                            }
                            placeholder="@MoritaPasteleria"
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Título principal de portada
                          </label>
                          <input
                            type="text"
                            value={bizForm.tagline}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, tagline: e.target.value }))
                            }
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Nota de entrega
                          </label>
                          <input
                            type="text"
                            value={bizForm.deliveryNote}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, deliveryNote: e.target.value }))
                            }
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            WhatsApp (con código país)
                          </label>
                          <input
                            type="tel"
                            required
                            value={bizForm.whatsappNumber}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, whatsappNumber: e.target.value }))
                            }
                            placeholder="51975964103"
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Número Yape
                          </label>
                          <input
                            type="text"
                            required
                            value={bizForm.yapeNumber}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, yapeNumber: e.target.value }))
                            }
                            placeholder="975 964 103"
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Titular de la cuenta Yape
                          </label>
                          <input
                            type="text"
                            required
                            value={bizForm.yapeHolder}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, yapeHolder: e.target.value }))
                            }
                            placeholder="Morita Pastelería"
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Enlace de Instagram
                          </label>
                          <input
                            type="url"
                            value={bizForm.instagramUrl}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, instagramUrl: e.target.value }))
                            }
                            placeholder="https://www.instagram.com/..."
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                            Enlace de TikTok
                          </label>
                          <input
                            type="url"
                            value={bizForm.tiktokUrl}
                            onChange={(e) =>
                              setBizForm((p) => ({ ...p, tiktokUrl: e.target.value }))
                            }
                            placeholder="https://www.tiktok.com/@..."
                            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={bizSaving}
                        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                      >
                        {bizSaving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>Guardar y actualizar en tiempo real</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Product Create / Edit Modal */}
          <AnimatePresence>
            {editingProduct && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setEditingProduct(null);
                }}
                className="fixed inset-0 z-60 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
              >
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                  className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[26px] sm:rounded-[26px] border border-[var(--line)] bg-[var(--bg)] shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
                    <h3 className="font-display text-[19px] font-extrabold text-[var(--ink)]">
                      {editingProduct === 'new' ? 'Nuevo producto' : 'Editar producto'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      aria-label="Cerrar"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--chip)] text-[var(--ink)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form
                    onSubmit={handleSaveProduct}
                    className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-[calc(24px+env(safe-area-inset-bottom,0px))] space-y-3.5"
                  >
                    {/* Photo Preview + Direct Upload */}
                    <div className="flex items-center gap-3.5">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--chip)]">
                        {prodImage ? (
                          <img
                            src={prodImage}
                            alt="Vista previa"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-3xl">
                            {prodEmoji || '🧁'}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <label className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--brand)] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[var(--brand-hover)] active:scale-95 cursor-pointer">
                          {prodUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <ImagePlus className="h-4 w-4" />
                          )}
                          <span>{prodUploading ? 'Subiendo foto…' : 'Subir foto desde dispositivo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleProductPhotoUpload}
                            className="sr-only"
                          />
                        </label>
                        <p className="text-[11.5px] text-[var(--mute)]">
                          Se guarda en Supabase Storage (JPG/PNG/WebP · máx 5 MB)
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                        Nombre del producto
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="Ej. Cheesecake de maracuyá"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                          Precio (S/)
                        </label>
                        <input
                          type="number"
                          step="0.50"
                          min="0"
                          required
                          value={prodPrice}
                          onChange={(e) => setProdPrice(e.target.value)}
                          placeholder="12.00"
                          className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2.5 text-base tabular-nums text-[var(--ink)]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                          Categoría
                        </label>
                        <select
                          value={prodCatId}
                          onChange={(e) => setProdCatId(e.target.value ? Number(e.target.value) : '')}
                          className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2.5 text-base text-[var(--ink)]"
                        >
                          <option value="">Elegir…</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                        Descripción
                      </label>
                      <textarea
                        rows={2}
                        maxLength={400}
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Describe los ingredientes o presentación…"
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2.5 text-base text-[var(--ink)]"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                          URL de imagen (opcional)
                        </label>
                        <input
                          type="text"
                          value={prodImage}
                          onChange={(e) => setProdImage(e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[var(--ink)]">
                          Emoji
                        </label>
                        <input
                          type="text"
                          maxLength={4}
                          value={prodEmoji}
                          onChange={(e) => setProdEmoji(e.target.value)}
                          className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-center text-base text-[var(--ink)]"
                        />
                      </div>
                    </div>

                    <label className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-3 cursor-pointer">
                      <span className="text-sm font-bold text-[var(--ink)]">
                        Disponible en el catálogo
                      </span>
                      <input
                        type="checkbox"
                        checked={prodAvailable}
                        onChange={(e) => setProdAvailable(e.target.checked)}
                        className="h-5 w-5 accent-[var(--brand)]"
                      />
                    </label>

                    {prodError && (
                      <p role="alert" className="text-xs font-semibold text-[#d33] dark:text-[#ff7b7b]">
                        {prodError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={prodSaving || prodUploading}
                      className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                    >
                      {prodSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>
                        {editingProduct === 'new' ? 'Crear producto' : 'Guardar cambios'}
                      </span>
                    </button>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

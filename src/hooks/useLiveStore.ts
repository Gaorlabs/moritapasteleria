import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_SETTINGS,
  PRODUCTS,
  type Product,
  type StoreCategory,
  type StoreSettings,
} from '../data/menu';
import {
  isSupabaseConfigured,
  sanitizeSafeUrl,
  supabase,
  uploadStoreImage,
} from '../lib/supabase';

interface DbStoreSettingsRow {
  business_name: string;
  tagline: string;
  delivery_note: string;
  whatsapp_number: string;
  yape_number: string;
  yape_holder: string;
  instagram_url: string;
  tiktok_url: string;
  social_handle: string;
  logo_url: string;
}

interface DbCategoryRow {
  id: number;
  name: string;
  sort_order: number;
  is_active: boolean;
}

interface DbProductRow {
  id: number;
  category_id: number | null;
  category_name: string;
  name: string;
  description: string;
  price: number | string;
  image_url: string;
  fallback_emoji: string;
  is_available: boolean;
  sort_order: number;
}

export interface ProductMutationInput {
  categoryId: number | null;
  categoryName: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  fallbackEmoji: string;
  isAvailable: boolean;
  sortOrder?: number;
}

function mapSettingsRow(row: DbStoreSettingsRow): StoreSettings {
  return {
    businessName: row.business_name || DEFAULT_STORE_SETTINGS.businessName,
    tagline: row.tagline || DEFAULT_STORE_SETTINGS.tagline,
    deliveryNote: row.delivery_note || DEFAULT_STORE_SETTINGS.deliveryNote,
    whatsappNumber: row.whatsapp_number || DEFAULT_STORE_SETTINGS.whatsappNumber,
    yapeNumber: row.yape_number || DEFAULT_STORE_SETTINGS.yapeNumber,
    yapeHolder: row.yape_holder || DEFAULT_STORE_SETTINGS.yapeHolder,
    instagramUrl: sanitizeSafeUrl(row.instagram_url, DEFAULT_STORE_SETTINGS.instagramUrl),
    tiktokUrl: sanitizeSafeUrl(row.tiktok_url, DEFAULT_STORE_SETTINGS.tiktokUrl),
    socialHandle: row.social_handle || DEFAULT_STORE_SETTINGS.socialHandle,
    logoUrl: sanitizeSafeUrl(row.logo_url, DEFAULT_STORE_SETTINGS.logoUrl),
  };
}

function mapCategoryRow(row: DbCategoryRow): StoreCategory {
  return {
    id: Number(row.id),
    name: row.name,
    sortOrder: Number(row.sort_order ?? 0),
    isActive: row.is_active !== false,
  };
}

function mapProductRow(row: DbProductRow): Product {
  return {
    id: Number(row.id),
    categoryId: row.category_id != null ? Number(row.category_id) : null,
    c: row.category_name,
    n: row.name,
    d: row.description || '',
    p: Number(row.price ?? 0),
    image: sanitizeSafeUrl(row.image_url, ''),
    fallbackEmoji: row.fallback_emoji || '🧁',
    isAvailable: row.is_available !== false,
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function useLiveStore() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [categories, setCategories] = useState<StoreCategory[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasAnyAdmin, setHasAnyAdmin] = useState(true);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  const fetchAllStoreData = useCallback(async () => {
    if (!supabase) return;

    const [settingsRes, categoriesRes, productsRes] = await Promise.all([
      supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true }),
      supabase
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true }),
    ]);

    if (!settingsRes.error && settingsRes.data) {
      setSettings(mapSettingsRow(settingsRes.data as DbStoreSettingsRow));
    }

    if (!categoriesRes.error && Array.isArray(categoriesRes.data) && categoriesRes.data.length > 0) {
      setCategories((categoriesRes.data as DbCategoryRow[]).map(mapCategoryRow));
    }

    if (!productsRes.error && Array.isArray(productsRes.data) && productsRes.data.length > 0) {
      setProducts((productsRes.data as DbProductRow[]).map(mapProductRow));
    } else if (!productsRes.error && Array.isArray(productsRes.data) && productsRes.data.length === 0) {
      // Allow empty table once DB is active (if admin deleted all items intentionally)
      if (!settingsRes.error && settingsRes.data) {
        setProducts([]);
      }
    }
  }, []);

  const refreshAdminStatus = useCallback(async (currentUser: User | null) => {
    if (!supabase) {
      setIsAdmin(false);
      setAuthLoading(false);
      return;
    }

    const anyAdminRes = await supabase.rpc('has_any_admin');
    if (!anyAdminRes.error && typeof anyAdminRes.data === 'boolean') {
      setHasAnyAdmin(anyAdminRes.data);
    }

    if (!currentUser) {
      setIsAdmin(false);
      setAuthLoading(false);
      return;
    }

    const adminRes = await supabase.rpc('is_admin');
    setIsAdmin(!adminRes.error && adminRes.data === true);
    setAuthLoading(false);
  }, []);

  // Load initial data + subscribe to Supabase Realtime changes across all devices
  useEffect(() => {
    const client = supabase;
    if (!client) return;

    void fetchAllStoreData();

    const channel = client
      .channel('morita-live-store')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_settings' },
        () => {
          void fetchAllStoreData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => {
          void fetchAllStoreData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          void fetchAllStoreData();
        }
      )
      .subscribe((status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED');
        if (status === 'SUBSCRIBED') {
          void fetchAllStoreData();
        }
      });

    return () => {
      setIsRealtimeConnected(false);
      void client.removeChannel(channel);
    };
  }, [fetchAllStoreData]);

  // Subscribe to Supabase Auth state
  useEffect(() => {
    if (!supabase) return;

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const nextUser = data.session?.user ?? null;
      setUser(nextUser);
      void refreshAdminStatus(nextUser);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      void refreshAdminStatus(nextUser);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [refreshAdminStatus]);

  // Auth actions
  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase no configurado.');
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase no configurado.');
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);
    return { needsEmailConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setIsAdmin(false);
  }, []);

  const claimInitialAdmin = useCallback(async () => {
    if (!supabase) throw new Error('Supabase no configurado.');
    const { data, error } = await supabase.rpc('claim_initial_admin');
    if (error) throw new Error(error.message);
    const granted = data === true;
    setIsAdmin(granted);
    setHasAnyAdmin(true);
    return granted;
  }, []);

  // Admin CRUD: Products
  const createProduct = useCallback(
    async (input: ProductMutationInput) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const { error } = await supabase.from('products').insert({
        category_id: input.categoryId,
        category_name: input.categoryName.trim(),
        name: input.name.trim(),
        description: input.description.trim(),
        price: Number(input.price),
        image_url: sanitizeSafeUrl(input.imageUrl, ''),
        fallback_emoji: input.fallbackEmoji.trim() || '🧁',
        is_available: input.isAvailable,
        sort_order: input.sortOrder ?? products.length + 1,
      });
      if (error) throw new Error(error.message);
      await fetchAllStoreData();
    },
    [products.length, fetchAllStoreData]
  );

  const updateProduct = useCallback(
    async (id: number, input: Partial<ProductMutationInput>) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const payload: Record<string, unknown> = {};
      if (input.categoryId !== undefined) payload.category_id = input.categoryId;
      if (input.categoryName !== undefined) payload.category_name = input.categoryName.trim();
      if (input.name !== undefined) payload.name = input.name.trim();
      if (input.description !== undefined) payload.description = input.description.trim();
      if (input.price !== undefined) payload.price = Number(input.price);
      if (input.imageUrl !== undefined) payload.image_url = sanitizeSafeUrl(input.imageUrl, '');
      if (input.fallbackEmoji !== undefined) payload.fallback_emoji = input.fallbackEmoji.trim() || '🧁';
      if (input.isAvailable !== undefined) payload.is_available = input.isAvailable;
      if (input.sortOrder !== undefined) payload.sort_order = input.sortOrder;

      const { error } = await supabase.from('products').update(payload).eq('id', id);
      if (error) throw new Error(error.message);
      await fetchAllStoreData();
    },
    [fetchAllStoreData]
  );

  const deleteProduct = useCallback(
    async (id: number) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await fetchAllStoreData();
    },
    [fetchAllStoreData]
  );

  // Admin CRUD: Categories
  const createCategory = useCallback(
    async (name: string) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const cleaned = name.trim();
      if (!cleaned) throw new Error('Escribe el nombre de la categoría.');
      const { error } = await supabase.from('categories').insert({
        name: cleaned,
        sort_order: categories.length + 1,
        is_active: true,
      });
      if (error) throw new Error(error.message);
      await fetchAllStoreData();
    },
    [categories.length, fetchAllStoreData]
  );

  const updateCategory = useCallback(
    async (id: number, updates: { name?: string; isActive?: boolean; sortOrder?: number }) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const existing = categories.find((c) => c.id === id);
      const payload: Record<string, unknown> = {};
      if (updates.name !== undefined) payload.name = updates.name.trim();
      if (updates.isActive !== undefined) payload.is_active = updates.isActive;
      if (updates.sortOrder !== undefined) payload.sort_order = updates.sortOrder;

      const { error } = await supabase.from('categories').update(payload).eq('id', id);
      if (error) throw new Error(error.message);

      // Keep product category_name synced if renamed
      if (updates.name && existing && updates.name.trim() !== existing.name) {
        await supabase
          .from('products')
          .update({ category_name: updates.name.trim() })
          .eq('category_id', id);
      }

      await fetchAllStoreData();
    },
    [categories, fetchAllStoreData]
  );

  const deleteCategory = useCallback(
    async (id: number) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await fetchAllStoreData();
    },
    [fetchAllStoreData]
  );

  // Admin CRUD: Store Settings
  const updateStoreSettings = useCallback(
    async (next: StoreSettings) => {
      if (!supabase) throw new Error('Supabase no configurado.');
      const { error } = await supabase
        .from('store_settings')
        .upsert(
          {
            id: 1,
            business_name: next.businessName.trim(),
            tagline: next.tagline.trim(),
            delivery_note: next.deliveryNote.trim(),
            whatsapp_number: next.whatsappNumber.replace(/\D/g, ''),
            yape_number: next.yapeNumber.trim(),
            yape_holder: next.yapeHolder.trim(),
            instagram_url: sanitizeSafeUrl(next.instagramUrl, ''),
            tiktok_url: sanitizeSafeUrl(next.tiktokUrl, ''),
            social_handle: next.socialHandle.trim(),
            logo_url: sanitizeSafeUrl(next.logoUrl, DEFAULT_STORE_SETTINGS.logoUrl),
          },
          { onConflict: 'id' }
        );
      if (error) throw new Error(error.message);
      await fetchAllStoreData();
    },
    [fetchAllStoreData]
  );

  return {
    isSupabaseConfigured,
    isRealtimeConnected,
    settings,
    categories,
    products,
    user,
    isAdmin,
    hasAnyAdmin,
    authLoading,
    signIn,
    signUp,
    signOut,
    claimInitialAdmin,
    createProduct,
    updateProduct,
    deleteProduct,
    createCategory,
    updateCategory,
    deleteCategory,
    updateStoreSettings,
    uploadImage: uploadStoreImage,
  };
}

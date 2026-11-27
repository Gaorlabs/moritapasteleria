export interface Product {
  id: number;
  categoryId?: number | null;
  c: string;
  n: string;
  d: string;
  p: number;
  image: string;
  fallbackEmoji: string;
  isAvailable?: boolean;
  sortOrder?: number;
}

export interface StoreCategory {
  id: number;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreSettings {
  businessName: string;
  tagline: string;
  deliveryNote: string;
  whatsappNumber: string;
  yapeNumber: string;
  yapeHolder: string;
  instagramUrl: string;
  tiktokUrl: string;
  socialHandle: string;
  logoUrl: string;
}

export const WHATSAPP_NUMBER = '51975964103';
export const YAPE_NUMBER = '975 964 103';
export const INSTAGRAM_URL = 'https://www.instagram.com/MoritaPasteleria';
export const TIKTOK_URL = 'https://www.tiktok.com/@MoritaPasteleria';

export const HERO_COVER_IMAGE = '/src/assets/images/hero_bakery_cover_1795783188335.jpg';
export const BRAND_LOGO_IMAGE = '/src/assets/images/morita_logo_1795783266797.jpg';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  businessName: 'Morita Pastelería',
  tagline: 'Tu antojo casero, recién horneado.',
  deliveryNote: '🧁 Horneado a pedido · coordinamos tu entrega por WhatsApp',
  whatsappNumber: WHATSAPP_NUMBER,
  yapeNumber: YAPE_NUMBER,
  yapeHolder: 'Morita Pastelería',
  instagramUrl: INSTAGRAM_URL,
  tiktokUrl: TIKTOK_URL,
  socialHandle: '@MoritaPasteleria',
  logoUrl: BRAND_LOGO_IMAGE,
};

export const DEFAULT_CATEGORIES: StoreCategory[] = [
  { id: 1, name: 'Cheesecakes', sortOrder: 1, isActive: true },
  { id: 2, name: 'Chocolate', sortOrder: 2, isActive: true },
  { id: 3, name: 'Queques', sortOrder: 3, isActive: true },
  { id: 4, name: 'Rollitos', sortOrder: 4, isActive: true },
  { id: 5, name: 'Saladitos', sortOrder: 5, isActive: true },
];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    categoryId: 1,
    c: 'Cheesecakes',
    n: 'Cheesecake saludable',
    d: 'Pack de 3 mini cheesecakes con base de galleta de avena y miel.',
    p: 12,
    image: '/src/assets/images/cheesecake_saludable_1795783189696.jpg',
    fallbackEmoji: '🍰',
    isAvailable: true,
    sortOrder: 1,
  },
  {
    id: 2,
    categoryId: 2,
    c: 'Chocolate',
    n: 'Cuchareable de chocoalmendra',
    d: 'Queque de chocolate húmedo con fudge de chocolate y almendras tostadas.',
    p: 8,
    image: '/src/assets/images/cuchareable_chocoalmendra_1795783191963.jpg',
    fallbackEmoji: '🍫',
    isAvailable: true,
    sortOrder: 2,
  },
  {
    id: 3,
    categoryId: 2,
    c: 'Chocolate',
    n: 'Torta de chocolate',
    d: 'Con relleno de frutos rojos y forrada en fudge.',
    p: 10,
    image: '/src/assets/images/torta_chocolate_1795783191527.jpg',
    fallbackEmoji: '🎂',
    isAvailable: true,
    sortOrder: 3,
  },
  {
    id: 4,
    categoryId: 3,
    c: 'Queques',
    n: 'Queque artesanal de plátano',
    d: 'Esponjoso y húmedo queque de plátano con sésamo negro.',
    p: 22,
    image: '/src/assets/images/queque_platano_1795783193596.jpg',
    fallbackEmoji: '🍞',
    isAvailable: true,
    sortOrder: 4,
  },
  {
    id: 5,
    categoryId: 4,
    c: 'Rollitos',
    n: '6 mini rolls de canela',
    d: 'Deliciosos rollitos suaves con glaseado artesanal.',
    p: 30,
    image: '/src/assets/images/mini_rolls_canela_1795783193162.jpg',
    fallbackEmoji: '🥐',
    isAvailable: true,
    sortOrder: 5,
  },
  {
    id: 6,
    categoryId: 5,
    c: 'Saladitos',
    n: '5 empanadas caseras',
    d: 'Jugosos rellenos variados en masa dorada.',
    p: 5,
    image: '/src/assets/images/empanada_casera_1795783209315.jpg',
    fallbackEmoji: '🥟',
    isAvailable: true,
    sortOrder: 6,
  },
];

export const CATEGORIES: string[] = ['Todo', ...Array.from(new Set(PRODUCTS.map((x) => x.c)))];

export function formatMoney(n: number): string {
  return 'S/ ' + Number(n || 0).toFixed(2);
}

export function buildWhatsAppOrderUrl(params: {
  cart: Record<number, number>;
  products?: Product[];
  name: string;
  phone: string;
  address: string;
  note: string;
  total: number;
  whatsappNumber?: string;
  yapeNumber?: string;
  businessName?: string;
}): string {
  const {
    cart,
    products = PRODUCTS,
    name,
    phone,
    address,
    note,
    total,
    whatsappNumber = WHATSAPP_NUMBER,
    yapeNumber = YAPE_NUMBER,
    businessName = 'Morita Pastelería',
  } = params;

  const cleanWa = whatsappNumber.replace(/\D/g, '') || WHATSAPP_NUMBER;
  const itemLines = products
    .filter((x) => cart[x.id])
    .map((x) => `• ${cart[x.id]} x ${x.n} - ${formatMoney(cart[x.id] * x.p)}`)
    .join('\n');

  const message =
    `*Nuevo pedido - ${businessName}*\n\n` +
    itemLines +
    `\n\n*Total: ${formatMoney(total)}*\n` +
    `Pago: Yape (${yapeNumber})\n\n` +
    `*Nombre:* ${name}\n` +
    `*Teléfono:* ${phone}\n` +
    `*Dirección:* ${address}` +
    (note ? `\n*Nota:* ${note}` : '') +
    `\n\nTe enviaré la captura del pago.`;

  return `https://wa.me/${cleanWa}?text=${encodeURIComponent(message)}`;
}

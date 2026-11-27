export interface Product {
  id: number;
  c: string;
  n: string;
  d: string;
  p: number;
  image: string;
  fallbackEmoji: string;
}

export const WHATSAPP_NUMBER = '51975964103';
export const YAPE_NUMBER = '975 964 103';

export const HERO_COVER_IMAGE = '/src/assets/images/hero_bakery_cover_1795783188335.jpg';
export const BRAND_LOGO_IMAGE = '/src/assets/images/morita_logo_1795783266797.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 1,
    c: 'Cheesecakes',
    n: 'Cheesecake saludable',
    d: 'Pack de 3 mini cheesecakes con base de galleta de avena y miel.',
    p: 12,
    image: '/src/assets/images/cheesecake_saludable_1795783189696.jpg',
    fallbackEmoji: '🍰',
  },
  {
    id: 2,
    c: 'Chocolate',
    n: 'Cuchareable de chocoalmendra',
    d: 'Queque de chocolate húmedo con fudge de chocolate y almendras tostadas.',
    p: 8,
    image: '/src/assets/images/cuchareable_chocoalmendra_1795783191963.jpg',
    fallbackEmoji: '🍫',
  },
  {
    id: 3,
    c: 'Chocolate',
    n: 'Torta de chocolate',
    d: 'Con relleno de frutos rojos y forrada en fudge.',
    p: 10,
    image: '/src/assets/images/torta_chocolate_1795783191527.jpg',
    fallbackEmoji: '🎂',
  },
  {
    id: 4,
    c: 'Queques',
    n: 'Queque artesanal de plátano',
    d: 'Esponjoso y húmedo queque de plátano con sésamo negro.',
    p: 22,
    image: '/src/assets/images/queque_platano_1795783193596.jpg',
    fallbackEmoji: '🍞',
  },
  {
    id: 5,
    c: 'Rollitos',
    n: '6 mini rolls de canela',
    d: 'Deliciosos rollitos suaves con glaseado artesanal.',
    p: 30,
    image: '/src/assets/images/mini_rolls_canela_1795783193162.jpg',
    fallbackEmoji: '🥐',
  },
  {
    id: 6,
    c: 'Saladitos',
    n: '5 empanadas caseras',
    d: 'Jugosos rellenos variados en masa dorada.',
    p: 5,
    image: '/src/assets/images/empanada_casera_1795783209315.jpg',
    fallbackEmoji: '🥟',
  },
];

export const CATEGORIES: string[] = ['Todo', ...Array.from(new Set(PRODUCTS.map((x) => x.c)))];

export function formatMoney(n: number): string {
  return 'S/ ' + n.toFixed(2);
}

export function buildWhatsAppOrderUrl(params: {
  cart: Record<number, number>;
  name: string;
  phone: string;
  address: string;
  note: string;
  total: number;
}): string {
  const { cart, name, phone, address, note, total } = params;
  const itemLines = PRODUCTS.filter((x) => cart[x.id])
    .map((x) => `• ${cart[x.id]} x ${x.n} - ${formatMoney(cart[x.id] * x.p)}`)
    .join('\n');

  const message =
    `*Nuevo pedido - Morita Pastelería*\n\n` +
    itemLines +
    `\n\n*Total: ${formatMoney(total)}*\n` +
    `Pago: Yape (${YAPE_NUMBER})\n\n` +
    `*Nombre:* ${name}\n` +
    `*Teléfono:* ${phone}\n` +
    `*Dirección:* ${address}` +
    (note ? `\n*Nota:* ${note}` : '') +
    `\n\nTe enviaré la captura del pago.`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

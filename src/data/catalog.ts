export interface Product {
  id: number;
  category: string;
  name: string;
  description: string;
  price: number;
  image: string;
  fallbackEmoji: string;
}

export const WA_NUMBER = '51975964103';
export const YAPE_NUMBER = '975 964 103';
export const STORE_COVER_IMAGE =
  '/src/assets/images/morita_cover_hero_1795783163840.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 1,
    category: 'Cheesecakes',
    name: 'Cheesecake saludable',
    description:
      'Pack de 3 mini cheesecakes con base de galleta de avena y miel.',
    price: 12,
    image: '/src/assets/images/morita_cheesecake_1795783162837.jpg',
    fallbackEmoji: '🍰',
  },
  {
    id: 2,
    category: 'Chocolate',
    name: 'Cuchareable de chocoalmendra',
    description:
      'Queque de chocolate húmedo con fudge de chocolate y almendras tostadas.',
    price: 8,
    image: '/src/assets/images/morita_chocoalmendra_1795783163965.jpg',
    fallbackEmoji: '🍫',
  },
  {
    id: 3,
    category: 'Chocolate',
    name: 'Torta de chocolate',
    description: 'Con relleno de frutos rojos y forrada en fudge.',
    price: 10,
    image: '/src/assets/images/morita_torta_chocolate_1795783166021.jpg',
    fallbackEmoji: '🎂',
  },
  {
    id: 4,
    category: 'Queques',
    name: 'Queque artesanal de plátano',
    description: 'Esponjoso y húmedo, con sésamo negro.',
    price: 22,
    image: '/src/assets/images/morita_queque_platano_1795783168327.jpg',
    fallbackEmoji: '🍌',
  },
  {
    id: 5,
    category: 'Rollitos',
    name: '6 mini rolls de canela',
    description: 'Rollitos suaves con glaseado artesanal, en caja.',
    price: 30,
    image: '/src/assets/images/morita_rolls_canela_1795783168575.jpg',
    fallbackEmoji: '🥐',
  },
  {
    id: 6,
    category: 'Saladitos',
    name: 'Empanada casera',
    description: 'Jugoso relleno en masa dorada.',
    price: 5,
    image: '/src/assets/images/morita_empanada_1795783169320.jpg',
    fallbackEmoji: '🥟',
  },
];

export const CATEGORIES: string[] = [
  'Todo',
  ...Array.from(new Set(PRODUCTS.map((item) => item.category))),
];

export function formatPrice(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

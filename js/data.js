'use strict';

const categoryLabels = {
  'russian-rock': 'Русский рок и панк',
  rap: 'Рэп и хип-хоп',
  pop: 'Поп и эстрада',
  accessories: 'Аксессуары'
};

const products = [
  { id: 1, title: 'СХИК2', artist: 'Кишлак', category: 'rap',
    price: 4200, discountPercent: 0, rating: 4.8, isAvailable: true,
    image: 'images/album-1.webp', page: 'product1.html' },
  { id: 2, title: 'Мы убили сон', artist: 'Бесплатный Автобус', category: 'pop',
    price: 3800, discountPercent: 15, rating: 4.5, isAvailable: true,
    image: 'images/album-2.webp', page: 'product2.html' },
  { id: 3, title: 'Байполар', artist: 'Три дня дождя', category: 'russian-rock',
    price: 5400, discountPercent: 0, rating: 4.7, isAvailable: true,
    image: 'images/album-3.webp', page: 'product3.html' },
  { id: 4, title: 'Будь как дома, Путник…', artist: 'Король и Шут', category: 'russian-rock',
    price: 4600, discountPercent: 0, rating: 4.9, isAvailable: true,
    image: 'images/album-4.webp', page: 'product4.html' },
  { id: 5, title: 'Новый альбом', artist: 'Noize MC', category: 'rap',
    price: 3900, discountPercent: 0, rating: 4.6, isAvailable: true,
    image: 'images/album-5.webp', page: 'product5.html' },
  { id: 6, title: 'Детство', artist: 'Юрий Шатунов', category: 'pop',
    price: 4500, discountPercent: 0, rating: 4.6, isAvailable: true,
    image: 'images/album-6.webp', page: 'product6.html' },
  { id: 7, title: 'Антистатическая щётка', category: 'accessories',
    description: 'Карбоновая щётка для сухой чистки пластинок.',
    price: 1190, discountPercent: 0, rating: 4.4, isAvailable: true },
  { id: 8, title: 'Внутренние конверты', category: 'accessories',
    description: 'Комплект из 25 антистатических конвертов для пластинок 12″.',
    price: 890, discountPercent: 0, rating: 4.3, isAvailable: false }
].map((item) => ({ artist: '', description: '', image: '', page: '', ...item }));

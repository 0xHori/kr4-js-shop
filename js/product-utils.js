'use strict';

function getFinalPrice(product) {
  return calculateFinalPrice(product.price, product.discountPercent);
}

function searchProducts(items, query) {
  const term = query.trim().toLocaleLowerCase('ru');
  return items.filter(({ title, artist = '' }) =>
    `${title} ${artist}`.toLocaleLowerCase('ru').includes(term));
}

function filterProductsByCategory(items, category) {
  return items.filter((product) => category === 'all' || product.category === category);
}

function sortProductsByPrice(items, direction = 'asc') {
  const sign = direction === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => sign * (getFinalPrice(a) - getFinalPrice(b)));
}

function sortProductsByTitle(items) {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
}

function calculateCatalogTotal(items) {
  const kopecks = items.reduce((total, item) => total + Math.round(getFinalPrice(item) * 100), 0);
  return kopecks / 100;
}

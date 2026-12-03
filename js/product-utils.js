'use strict';

function getProductTitles(items) {
  return items.map(({ title }) => title);
}

function getAvailableProducts(items) {
  return items.filter(({ isAvailable }) => isAvailable);
}

function countAvailableProducts(items) {
  return getAvailableProducts(items).length;
}

function findProductById(items, id) {
  return items.find((product) => product.id === id);
}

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

function calculateTotalPrice(items) {
  const kopecks = items.reduce((total, item) => total + Math.round(getFinalPrice(item) * 100), 0);
  return kopecks / 100;
}

function calculateAveragePrice(items) {
  if (items.length === 0) return 0;
  return Math.round(calculateTotalPrice(items) * 100 / items.length) / 100;
}

function getPreparedProducts(items, query = '', category = 'all', sortDirection = 'asc') {
  const matches = filterProductsByCategory(searchProducts(items, query), category);
  if (sortDirection === 'title') return sortProductsByTitle(matches);
  if (sortDirection === 'asc' || sortDirection === 'desc') {
    return sortProductsByPrice(matches, sortDirection);
  }
  return matches;
}

'use strict';

const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });

function formatPrice(price) {
  return rubles.format(price);
}

function calculateDiscount(price, discountPercent) {
  return Math.round(price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
  return Math.round((price - calculateDiscount(price, discountPercent)) * 100) / 100;
}

function getProductStatus(product) {
  return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  return `${product.title} — ${formatPrice(finalPrice)}. ${getProductStatus(product)}.`;
}

const messageElement = document.querySelector('.js-message');
const productOutput = document.querySelector('.product-output');

if (messageElement && productOutput) {
  const availableCount = countAvailableProducts(products);
  const averagePrice = formatPrice(calculateAveragePrice(products));
  const prepared = getPreparedProducts(products, 'альбом', 'rap', 'asc');
  const searchResults = searchProducts(products, 'ко');

  console.table(products);
  console.log('Названия товаров', getProductTitles(products));
  console.table(getAvailableProducts(products));
  console.table(searchResults);
  console.table(filterProductsByCategory(products, 'rap'));
  console.table(sortProductsByPrice(products, 'desc'));
  console.log('Поиск товара №3', findProductById(products, 3));
  console.log('Стоимость каталога', formatPrice(calculateTotalPrice(products)));
  console.log('Средняя цена', averagePrice);
  console.table(prepared);

  messageElement.textContent = 'Массив товаров и функции обработки данных подключены.';
  productOutput.textContent = `Всего товаров: ${products.length}. В наличии: ${availableCount}. `
    + `Средняя цена со скидками: ${averagePrice}. По запросу «ко»: ${searchResults.length}.`;
}

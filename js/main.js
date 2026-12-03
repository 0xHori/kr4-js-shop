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
  console.table(products);
  console.log({
    price: formatPrice(product.price),
    discount: calculateDiscount(product.price, product.discountPercent),
    finalPrice: calculateFinalPrice(product.price, product.discountPercent),
    status: getProductStatus(product),
    summary: createProductSummary(product)
  });
  messageElement.textContent = 'JavaScript подключён корректно.';
  productOutput.textContent = createProductSummary(product);
}

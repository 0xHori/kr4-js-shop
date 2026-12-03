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

// ==========================================
// 1. Управление модальным окном быстрого заказа
// ==========================================
const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');

if (orderDialog && orderButtons.length > 0) {
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product || 'Товар';
      if (selectedProductInput) {
        selectedProductInput.value = productName;
      }
      orderDialog.showModal();
    });
  });
}

if (orderDialog && closeDialogButton) {
  closeDialogButton.addEventListener('click', () => {
    orderDialog.close();
  });
}

// ==========================================
// 2. Валидация модальной формы
// ==========================================
const orderForm = document.getElementById('order-form');
const successMessage = document.getElementById('success-message');

if (orderForm) {
  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formElements = Array.from(orderForm.elements);
    formElements.forEach((element) => {
      if (element.willValidate) {
        element.removeAttribute('aria-invalid');
      }
    });

    if (!orderForm.checkValidity()) {
      formElements.forEach((element) => {
        if (element.willValidate && !element.checkValidity()) {
          element.setAttribute('aria-invalid', 'true');
        }
      });
      orderForm.reportValidity();
      return;
    }

    if (successMessage) {
      successMessage.hidden = false;
    }
    orderForm.reset();
    if (orderDialog) {
      orderDialog.close();
    }
  });
}

// ==========================================
// 3. Валидация формы на отдельной странице (order.html)
// ==========================================
const pageOrderForm = document.getElementById('page-order-form');
const pageSuccessMessage = document.getElementById('page-success-message');

if (pageOrderForm) {
  pageOrderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formElements = Array.from(pageOrderForm.elements);
    formElements.forEach((element) => {
      if (element.willValidate) {
        element.removeAttribute('aria-invalid');
      }
    });

    if (!pageOrderForm.checkValidity()) {
      formElements.forEach((element) => {
        if (element.willValidate && !element.checkValidity()) {
          element.setAttribute('aria-invalid', 'true');
        }
      });
      pageOrderForm.reportValidity();
      return;
    }

    if (pageSuccessMessage) {
      pageSuccessMessage.hidden = false;
      pageSuccessMessage.scrollIntoView({ behavior: 'smooth' });
    }
    pageOrderForm.reset();
  });
}

// Закрытие модального окна при клике на backdrop (вне контента формы)
if (orderDialog) {
  orderDialog.addEventListener('click', (event) => {
    const rect = orderDialog.getBoundingClientRect();
    const isInDialog = (
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width
    );
    if (!isInDialog) {
      orderDialog.close();
    }
  });
}
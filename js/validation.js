'use strict';

const orderDialog = document.querySelector('#order-dialog');
const orderForm = document.querySelector('#order-form');
const pageOrderForm = document.querySelector('#page-order-form');
const phonePattern = /^(?:\+7|8)[ -]?(?:\(\d{3}\)|\d{3})[ -]?\d{3}[ -]?\d{2}[ -]?\d{2}$/;

function productLabel(product) {
  return product.artist ? `${product.artist} — ${product.title}` : product.title;
}

function getFieldError(field) {
  const value = field.value.trim();
  switch (field.name) {
    case 'name':
      if (value.length < 2) return 'Введите имя длиной не менее двух символов.';
      break;
    case 'email':
      if (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Введите корректный e-mail.';
      break;
    case 'phone':
      if (!phonePattern.test(value)) return 'Введите номер с +7 или 8 и десятью цифрами после кода.';
      break;
    case 'agreement':
      if (!field.checked) return 'Подтвердите согласие на обработку данных.';
      break;
    case 'product':
      if (!products.some(({ id, isAvailable }) => isAvailable && id === Number(value))) {
        return 'Выберите товар в наличии.';
      }
      break;
    case 'topic':
      if (!value) return 'Выберите тип заказа.';
      break;
  }
  return field.validity.valid ? '' : field.validationMessage;
}

function attachValidation(form, success, onSuccess) {
  const fields = [...form.elements].filter((field) => field.id && field.name && field.type !== 'hidden');
  const errors = new Map();
  for (const field of fields) {
    const error = document.createElement('p');
    error.id = `${field.id}-error`;
    error.classList.add('form-error');
    error.hidden = true;
    field.closest('.order-form__field').append(error);
    const description = field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby', description ? `${description} ${error.id}` : error.id);
    errors.set(field, error);
  }

  function showError(field, message) {
    const error = errors.get(field);
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function clearFieldError(event) {
    if (errors.has(event.target) && event.target.hasAttribute('aria-invalid')) {
      showError(event.target, getFieldError(event.target));
    }
  }

  form.addEventListener('input', clearFieldError);
  form.addEventListener('change', clearFieldError);
  form.addEventListener('reset', () => {
    for (const field of fields) showError(field, '');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    success.hidden = true;
    let firstInvalid;
    for (const field of fields) {
      if (!field.willValidate) continue;
      const message = getFieldError(field);
      showError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    form.reset();
    onSuccess();
    success.hidden = false;
    success.textContent = 'Заявка подготовлена. Это учебная форма, данные никуда не отправлены.';
    success.scrollIntoView({ block: 'nearest' });
  });
}

if (orderForm && orderDialog) {
  const selectedProduct = orderForm.elements.namedItem('selected-product');
  const selectedLabel = orderForm.querySelector('[data-selected-label]');
  const success = document.querySelector('#success-message');
  attachValidation(orderForm, success, () => orderDialog.close());

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.product-card__button');
    if (!button || orderDialog.open) return;
    const product = products.find((item) => item.isAvailable && (
      item.id === Number(button.dataset.productId) || productLabel(item) === button.dataset.product
    ));
    if (!product) return;
    orderForm.reset();
    success.hidden = true;
    selectedProduct.value = String(product.id);
    selectedLabel.textContent = `${productLabel(product)} — ${formatPrice(getFinalPrice(product))}`;
    orderDialog.showModal();
  });

  orderDialog.querySelector('#close-order-dialog').addEventListener('click', () => orderDialog.close());
  orderDialog.addEventListener('click', (event) => {
    if (event.target !== orderDialog) return;
    const bounds = orderDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      orderDialog.close();
    }
  });
}

if (pageOrderForm) {
  const productSelect = pageOrderForm.elements.product;
  const price = pageOrderForm.querySelector('[data-order-price]');
  for (const product of getAvailableProducts(products)) {
    const option = document.createElement('option');
    option.value = String(product.id);
    option.textContent = productLabel(product);
    productSelect.append(option);
  }

  function updateOrderPrice() {
    const product = findProductById(products, Number(productSelect.value));
    price.textContent = product ? `К оплате: ${formatPrice(getFinalPrice(product))}` : '';
  }

  const query = new URLSearchParams(location.search);
  const selected = query.get('product');
  const option = [...productSelect.options].find(({ value }) => value === selected);
  if (option) option.selected = true;
  updateOrderPrice();
  productSelect.addEventListener('change', updateOrderPrice);
  pageOrderForm.addEventListener('reset', () => setTimeout(updateOrderPrice, 0));
  const completeCart = query.get('cart') === '1' ? setupCartCheckout(productSelect) : () => {};
  attachValidation(pageOrderForm, document.querySelector('#page-success-message'), completeCart);
}

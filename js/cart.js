'use strict';

const cartStorageKey = 'vinylshop:cart:v1';
const cartQuantityLimit = 99;
const cartPage = document.querySelector('[data-cart-page]');
const cartStatus = document.querySelector('[data-cart-status]');
let cartItems = loadCartItems();

function loadCartItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartStorageKey));
    const valid = Array.isArray(saved) ? saved.filter((entry) => {
      if (!Array.isArray(entry) || entry.length !== 2) return false;
      const [id, quantity] = entry;
      return findProductById(products, id)?.isAvailable && Number.isInteger(quantity)
        && quantity >= 1 && quantity <= cartQuantityLimit;
    }) : [];
    return new Map(valid);
  } catch {
    return new Map();
  }
}

function persistCartItems() {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify([...cartItems]));
    return true;
  } catch {
    return false;
  }
}

function getCartLines() {
  return [...cartItems].map(([id, quantity]) => ({ product: findProductById(products, id), quantity }));
}

function calculateCartTotal(lines) {
  const kopecks = lines.reduce((sum, { product, quantity }) =>
    sum + Math.round(getFinalPrice(product) * 100) * quantity, 0);
  return kopecks / 100;
}

function updateCartBadge() {
  const count = [...cartItems.values()].reduce((sum, quantity) => sum + quantity, 0);
  document.querySelectorAll('[data-cart-count]').forEach((badge) => {
    badge.textContent = count ? ` (${count})` : '';
  });
}

function cartElement(tag, text, ...classes) {
  const element = document.createElement(tag);
  element.textContent = text;
  element.classList.add(...classes);
  return element;
}

function cartAction(product, action, label, description) {
  const button = cartElement('button', label, 'button', 'button--secondary');
  button.type = 'button';
  button.dataset.cartAction = action;
  button.dataset.cartId = String(product.id);
  button.setAttribute('aria-label', `${description}: ${product.title}`);
  return button;
}

function renderCart() {
  const lines = getCartLines();
  const list = cartPage.querySelector('[data-cart-items]');
  const total = cartPage.querySelector('[data-cart-total]');
  const isEmpty = lines.length === 0;
  cartPage.querySelector('[data-cart-empty]').hidden = !isEmpty;
  cartPage.querySelector('[data-cart-checkout]').hidden = isEmpty;

  list.replaceChildren(...lines.map(({ product, quantity }) => {
    const row = cartElement('li', '', 'cart-line');
    const unitPrice = getFinalPrice(product);
    const actions = cartElement('div', '', 'product-card__actions');
    const decrease = cartAction(product, 'decrease', '−', 'Уменьшить количество');
    decrease.disabled = quantity <= 1;
    const increase = cartAction(product, 'increase', '+', 'Увеличить количество');
    increase.disabled = quantity >= cartQuantityLimit;
    actions.append(decrease, increase, cartAction(product, 'remove', 'Удалить', 'Убрать из корзины'));
    row.append(cartElement('h2', product.title), cartElement('p', `${quantity} шт. × ${formatPrice(unitPrice)}`), actions);
    return row;
  }));

  total.textContent = isEmpty ? '' : `Итого: ${formatPrice(calculateCartTotal(lines))}`;
}

function setupCartCheckout(productSelect) {
  const summary = document.querySelector('[data-cart-order]');
  const message = document.querySelector('[data-cart-order-message]');
  const list = summary.querySelector('[data-cart-order-items]');
  const total = summary.querySelector('[data-cart-order-total]');
  const productField = productSelect.closest('.order-form__field');

  function updateCheckout() {
    const lines = getCartLines();
    const isEmpty = lines.length === 0;
    message.textContent = isEmpty ? 'Корзина пуста. Можно выбрать один товар ниже или вернуться в каталог.' : '';
    message.hidden = !isEmpty;
    summary.hidden = isEmpty;
    productField.hidden = !isEmpty;
    productSelect.disabled = !isEmpty;
    list.replaceChildren(...lines.map(({ product, quantity }) =>
      cartElement('li', `${product.title} · ${quantity} шт.`)));
    total.textContent = `Итого: ${formatPrice(calculateCartTotal(lines))}`;
  }

  updateCheckout();
  window.addEventListener('vinylshop:cart-change', updateCheckout);
  return () => {
    if (!cartItems.size) return;
    cartItems.clear();
    persistCartItems();
    updateCartBadge();
    updateCheckout();
    message.hidden = true;
  };
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-cart-add]');
  if (!button) return;
  const product = findProductById(products, Number(button.dataset.cartAdd));
  if (!product?.isAvailable) return;
  const quantity = cartItems.get(product.id) ?? 0;
  if (quantity >= cartQuantityLimit) {
    cartStatus.textContent = `«${product.title}» уже в корзине в количестве ${cartQuantityLimit} шт.`;
    return;
  }
  cartItems.set(product.id, quantity + 1);
  const saved = persistCartItems();
  updateCartBadge();
  cartStatus.textContent = saved
    ? `«${product.title}» добавлен в корзину. Количество: ${quantity + 1}.`
    : 'Товар добавлен на этой странице. Хранилище браузера недоступно.';
});

if (cartPage) {
  cartPage.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-cart-action]');
    if (!button) return;
    const id = Number(button.dataset.cartId);
    const quantity = cartItems.get(id);
    if (!quantity) return;

    switch (button.dataset.cartAction) {
      case 'increase': cartItems.set(id, Math.min(cartQuantityLimit, quantity + 1)); break;
      case 'decrease': cartItems.set(id, Math.max(1, quantity - 1)); break;
      case 'remove': cartItems.delete(id); break;
    }
    const saved = persistCartItems();
    updateCartBadge();
    renderCart();
    if (!saved) cartPage.querySelector('[data-cart-total]').append(' Хранилище браузера недоступно.');
    const selector = `button[data-cart-id="${id}"][data-cart-action="${button.dataset.cartAction}"]:enabled`;
    const focusTarget = cartPage.querySelector(selector) || cartPage.querySelector('button:enabled')
      || document.querySelector('[data-cart-heading]');
    focusTarget.focus();
  });
  renderCart();
}

window.addEventListener('storage', (event) => {
  if (event.key !== cartStorageKey && event.key !== null) return;
  cartItems = loadCartItems();
  updateCartBadge();
  if (cartPage) renderCart();
  window.dispatchEvent(new Event('vinylshop:cart-change'));
});
updateCartBadge();

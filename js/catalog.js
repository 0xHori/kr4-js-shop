'use strict';

const catalogFilters = document.querySelector('[data-catalog-filters]');
const productGrid = document.querySelector('[data-products-container]');
const catalogCount = document.querySelector('[data-catalog-count]');
const emptyCatalog = document.querySelector('[data-catalog-empty]');
const priceError = document.querySelector('[data-price-error]');
const favoritesStatus = document.querySelector('[data-favorites-status]');
const favoritesKey = 'vinylshop:favorites:v1';
const favorites = loadFavorites();

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey));
    return new Set(Array.isArray(saved)
      ? saved.filter((id) => products.some((product) => product.id === id))
      : []);
  } catch {
    return new Set();
  }
}

function createCatalogElement(tag, className, label) {
  const element = document.createElement(tag);
  if (className) element.classList.add(className);
  if (label !== undefined) element.textContent = label;
  return element;
}

function updateFavoriteButton(button, product) {
  const isFavorite = favorites.has(product.id);
  button.setAttribute('aria-pressed', String(isFavorite));
  button.setAttribute('aria-label', `Избранное: ${product.title}`);
  button.textContent = isFavorite ? '★ В избранном' : '☆ В избранное';
}

function createProductCard(product) {
  const card = createCatalogElement('article', 'product-card');
  if (product.image) {
    const wrapper = createCatalogElement('div', 'product-card__image-wrapper');
    const image = createCatalogElement('img', 'product-card__image');
    image.src = product.image;
    image.alt = `Обложка альбома ${product.artist} — ${product.title}`;
    image.width = 400;
    image.height = 400;
    image.loading = 'lazy';
    wrapper.append(image);
    card.append(wrapper);
  }

  const details = product.description || `${product.artist} · ${categoryLabels[product.category]}`;
  const price = createCatalogElement('p', 'product-card__price');
  if (product.discountPercent) {
    const original = createCatalogElement('del', 'original-price', formatPrice(product.price));
    price.append(original, ' ');
  }
  price.append(formatPrice(getFinalPrice(product)));

  const actions = createCatalogElement('div', 'product-card__actions');
  if (product.page) {
    const link = createCatalogElement('a', 'button', 'Подробнее');
    link.classList.add('button--secondary');
    link.href = product.page;
    link.setAttribute('aria-label', `Подробнее об альбоме «${product.title}»`);
    actions.append(link);
  }

  const order = createCatalogElement('button', 'button', 'Заказать');
  order.classList.add('button--primary', 'product-card__button');
  order.type = 'button';
  order.dataset.productId = String(product.id);
  order.disabled = !product.isAvailable;
  const addToCart = createCatalogElement('button', 'button', 'В корзину');
  addToCart.classList.add('button--secondary');
  addToCart.type = 'button';
  addToCart.disabled = !product.isAvailable;
  addToCart.dataset.cartAdd = String(product.id);
  addToCart.setAttribute('aria-label', `В корзину: ${product.title}`);
  actions.append(order, addToCart);

  const favorite = createCatalogElement('button', 'button');
  favorite.classList.add('button--secondary');
  favorite.type = 'button';
  favorite.dataset.favoriteId = String(product.id);
  updateFavoriteButton(favorite, product);
  actions.append(favorite);

  card.append(
    createCatalogElement('h3', 'product-card__title', product.title),
    createCatalogElement('p', 'product-card__description', details),
    price,
    createCatalogElement('p', 'product-card__description', getProductStatus(product)),
    actions
  );
  return card;
}

function renderProducts() {
  const controls = catalogFilters.elements;
  const min = controls.min.valueAsNumber;
  const max = controls.max.valueAsNumber;
  const invalidRange = !controls.min.validity.valid || !controls.max.validity.valid || min > max;
  priceError.hidden = !invalidRange;
  priceError.textContent = invalidRange ? 'Введите допустимые цены. Цена «От» не может превышать цену «До».' : '';

  const sortDirection = controls.sort.value.replace('price-', '');
  let items = getPreparedProducts(products, controls.query.value, controls.category.value, sortDirection);
  if (controls.available.checked) items = getAvailableProducts(items);
  if (controls.favorites.checked) items = items.filter((product) => favorites.has(product.id));
  items = invalidRange ? [] : items.filter((product) => {
    const price = getFinalPrice(product);
    return (Number.isNaN(min) || price >= min) && (Number.isNaN(max) || price <= max);
  });

  const cards = document.createDocumentFragment();
  items.forEach((product) => cards.append(createProductCard(product)));
  productGrid.replaceChildren(cards);
  catalogCount.textContent = `Найдено: ${items.length} из ${products.length}`;
  emptyCatalog.hidden = items.length > 0 || invalidRange;
}

Object.entries(categoryLabels).forEach(([value, label]) => {
  const option = createCatalogElement('option', null, label);
  option.value = value;
  catalogFilters.elements.category.append(option);
});

catalogFilters.addEventListener('input', (event) => {
  if (event.target.matches('input[type="search"], input[type="number"]')) renderProducts();
});
catalogFilters.addEventListener('change', (event) => {
  if (event.target.matches('select, input[type="checkbox"]')) renderProducts();
});
catalogFilters.addEventListener('submit', (event) => event.preventDefault());
catalogFilters.addEventListener('reset', () => setTimeout(renderProducts, 0));

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-favorite-id]');
  if (!button) return;
  const product = findProductById(products, Number(button.dataset.favoriteId));
  if (!product) return;

  if (favorites.has(product.id)) favorites.delete(product.id);
  else favorites.add(product.id);
  favoritesStatus.textContent = '';
  try {
    localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
  } catch {
    favoritesStatus.textContent = 'Хранилище недоступно. Избранное сохранено до закрытия страницы.';
  }
  if (catalogFilters.elements.favorites.checked) {
    renderProducts();
    (productGrid.querySelector('[data-favorite-id]') || catalogFilters.elements.favorites).focus();
  } else {
    updateFavoriteButton(button, product);
  }
});

renderProducts();

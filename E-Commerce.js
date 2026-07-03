/* =========================================================
   PRODUCT DATA
   An ARRAY of product OBJECTS. Each object represents one
   product with its own properties (id, name, price, etc.)
   ========================================================= */
const products = [
  { id: 1, name: 'Canvas Backpack',      category: 'Bags',        price: 58.00, emoji: '🎒' },
  { id: 2, name: 'Wireless Earbuds',     category: 'Electronics', price: 79.99, emoji: '🎧' },
  { id: 3, name: 'Ceramic Mug',          category: 'Home',        price: 14.50, emoji: '☕' },
  { id: 4, name: 'Running Shoes',        category: 'Footwear',    price: 92.00, emoji: '👟' },
  { id: 5, name: 'Desk Lamp',            category: 'Home',        price: 34.99, emoji: '💡' },
  { id: 6, name: 'Sunglasses',           category: 'Accessories', price: 45.00, emoji: '🕶️' },
  { id: 7, name: 'Mechanical Keyboard',  category: 'Electronics', price: 110.00, emoji: '⌨️' },
  { id: 8, name: 'Leather Wallet',       category: 'Accessories', price: 39.00, emoji: '👛' },
  { id: 9, name: 'Yoga Mat',             category: 'Fitness',     price: 27.50, emoji: '🧘' },
  { id: 10, name: 'Water Bottle',        category: 'Fitness',     price: 19.99, emoji: '🚰' },
  { id: 11, name: 'Denim Jacket',        category: 'Apparel',     price: 68.00, emoji: '🧥' },
  { id: 12, name: 'Potted Plant',        category: 'Home',        price: 22.00, emoji: '🪴' }
];

/* =========================================================
   CART STATE
   The cart is an ARRAY of OBJECTS. Each cart item is an
   object that stores a reference product id and a quantity,
   so we never duplicate product data.
   ========================================================= */
let cart = [];

/* ---------- DOM references ---------- */
const productGrid = document.getElementById('product-grid');
const categoryFilter = document.getElementById('category-filter');
const cartCountEl = document.getElementById('cart-count');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartToggleBtn = document.getElementById('cart-toggle');
const cartCloseBtn = document.getElementById('cart-close');
const checkoutBtn = document.getElementById('checkout-btn');

/* =========================================================
   CATEGORY FILTER
   Array.prototype.map() to pull out unique category names,
   then a Set to dedupe them.
   ========================================================= */
function populateCategories() {
  const categories = [...new Set(products.map(product => product.category))];

  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

/* =========================================================
   RENDER PRODUCTS
   Array.prototype.filter() narrows the product list down to
   the selected category, then we map each object to a card.
   ========================================================= */
function renderProducts() {
  const selected = categoryFilter.value;

  const visibleProducts = selected === 'all'
    ? products
    : products.filter(product => product.category === selected);

  productGrid.innerHTML = '';

  visibleProducts.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-image">${product.emoji}</div>
      <div class="product-body">
        <span class="product-category">${product.category}</span>
        <span class="product-name">${product.name}</span>
        <span class="product-price">$${product.price.toFixed(2)}</span>
        <button class="add-btn" data-id="${product.id}">Add to cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

/* =========================================================
   CART OPERATIONS
   ========================================================= */

// Array.prototype.find() to look up an existing cart entry by id
function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  renderCart();
}

function changeQuantity(productId, delta) {
  const item = cart.find(entry => entry.id === productId);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    // Array.prototype.filter() to remove the item entirely
    cart = cart.filter(entry => entry.id !== productId);
  }

  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(entry => entry.id !== productId);
  renderCart();
}

/* =========================================================
   RENDER CART
   Array.prototype.reduce() to total quantities and price.
   ========================================================= */
function renderCart() {
  // total number of items (reduce sums a numeric property)
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = totalItems;

  cartItemsEl.innerHTML = '';

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    cartTotalEl.textContent = '$0.00';
    checkoutBtn.disabled = true;
    return;
  }

  checkoutBtn.disabled = false;

  let total = 0;

  cart.forEach(item => {
    // Array.prototype.find() to join cart item -> full product object
    const product = products.find(p => p.id === item.id);
    if (!product) return;

    const lineTotal = product.price * item.qty;
    total += lineTotal;

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-icon">${product.emoji}</div>
      <div class="cart-item-info">
        <span class="cart-item-name">${product.name}</span>
        <span class="cart-item-price">$${product.price.toFixed(2)} each</span>
        <div class="qty-controls">
          <button class="qty-btn" data-action="dec" data-id="${product.id}">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${product.id}">+</button>
          <button class="remove-btn" data-action="remove" data-id="${product.id}">Remove</button>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });

  cartTotalEl.textContent = `$${total.toFixed(2)}`;
}

/* =========================================================
   EVENT LISTENERS
   ========================================================= */

// Category filter
categoryFilter.addEventListener('change', renderProducts);

// Delegate "Add to cart" clicks from the product grid
productGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-btn');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  addToCart(id);
});

// Delegate quantity / remove clicks from the cart drawer
cartItemsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === 'inc') changeQuantity(id, 1);
  if (action === 'dec') changeQuantity(id, -1);
  if (action === 'remove') removeFromCart(id);
});

// Open / close the cart drawer
function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
}

cartToggleBtn.addEventListener('click', openCart);
cartCloseBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Checkout (demo only)
checkoutBtn.addEventListener('click', () => {
  alert('Thanks for your order! (This is a demo checkout.)');
  cart = [];
  renderCart();
  closeCart();
});

/* =========================================================
   INIT
   ========================================================= */
populateCategories();
renderProducts();
renderCart();
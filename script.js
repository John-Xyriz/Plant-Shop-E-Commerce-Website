// Sample product data (6 plants, grouped into 3 categories)
const PRODUCTS = [
  { id: 'p1', name: 'Monstera Deliciosa', price: 450, category: 'Foliage', img: makeThumb('#c1f0c1','Monstera') },
  { id: 'p2', name: 'Snake Plant', price: 350, category: 'Foliage', img: makeThumb('#dff0d8','Snake') },
  { id: 'p3', name: 'Echeveria (Succulent)', price: 180, category: 'Succulents', img: makeThumb('#f2e8c4','Echeveria') },
  { id: 'p4', name: 'Haworthia', price: 150, category: 'Succulents', img: makeThumb('#e8f7f2','Haworthia') },
  { id: 'p5', name: 'String of Pearls', price: 420, category: 'Hanging', img: makeThumb('#e6f2d9','Pearls') },
  { id: 'p6', name: 'Spider Plant', price: 300, category: 'Hanging', img: makeThumb('#f0f7e6','Spider') },
];

// Simple cart stored as { id: { product, qty } }
let cart = loadCart();

// Elements
const pages = {
  landing: document.getElementById('landing'),
  products: document.getElementById('products'),
  cart: document.getElementById('cart'),
};
const productGrid = document.getElementById('productGrid');
const cartCountEl = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const totalItemsEl = document.getElementById('totalItems');
const totalCostEl = document.getElementById('totalCost');

document.getElementById('getStartedBtn').addEventListener('click', ()=> showPage('products'));
document.getElementById('navHome').addEventListener('click', ()=> showPage('landing'));
document.getElementById('navProducts').addEventListener('click', ()=> showPage('products'));
document.getElementById('navCart').addEventListener('click', ()=> showPage('cart'));
document.getElementById('continueShopping').addEventListener('click', ()=> showPage('products'));
document.getElementById('checkoutBtn').addEventListener('click', ()=> alert('Checkout: Coming Soon!'));

// Category filters
document.querySelectorAll('.category-btn').forEach(btn=>{
  btn.addEventListener('click', (e)=>{
    const cat = e.target.dataset.cat;
    renderProducts(cat === 'All' ? null : cat);
  });
});

// initial render
renderProducts();
renderCartIcon();

// Show/hide pages
function showPage(name){
  Object.values(pages).forEach(p => p.classList.add('hidden'));
  pages[name].classList.remove('hidden');
  if(name === 'products') renderProducts();
  if(name === 'cart') renderCartPage();
}

// Render products; optionally filter by category
function renderProducts(category=null){
  productGrid.innerHTML = '';
  const filtered = category ? PRODUCTS.filter(p=>p.category===category) : PRODUCTS;
  for(const p of filtered){
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `
      <div class="thumb"><img src="${p.img}" alt="${p.name}"></div>
      <div><strong>${p.name}</strong></div>
      <div style="color:var(--muted);font-size:.95rem">${p.category}</div>
      <div class="price-row">
        <div>₱${p.price.toFixed(2)}</div>
        <button class="primary add-btn" data-id="${p.id}">Add to Cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  }
  // Attach add-to-cart handlers & disable if already in cart
  document.querySelectorAll('.add-btn').forEach(btn=>{
    const id = btn.dataset.id;
    btn.disabled = !!cart[id];
    btn.addEventListener('click', ()=>{
      addToCart(id);
      btn.disabled = true; // disable after adding
    });
  });
}

// Add to cart: adds quantity=1 or increments if exists; but requirement says disable on select
function addToCart(productId){
  const product = PRODUCTS.find(p=>p.id===productId);
  if(!product) return;
  if(cart[productId]){
    cart[productId].qty += 1;
  } else {
    cart[productId] = { product, qty: 1 };
  }
  saveCart();
  renderCartIcon();
  // Provide a small visual feedback
  flashCartIcon();
}

// Render cart icon count (total items)
function renderCartIcon(){
  const total = Object.values(cart).reduce((s,item)=>s + item.qty, 0);
  cartCountEl.textContent = total;
}

// Flash cart icon briefly
function flashCartIcon(){
  const el = document.getElementById('cartIcon');
  el.style.transform = 'scale(1.05)';
  setTimeout(()=> el.style.transform = '', 160);
}

// Render cart page
function renderCartPage(){
  cartItemsEl.innerHTML = '';
  const entries = Object.values(cart);
  if(entries.length === 0){
    cartItemsEl.innerHTML = `<div style="padding:20px;background:#fff;border-radius:8px">Your cart is empty.</div>`;
  } else {
    for(const entry of entries){
      const r = document.createElement('div'); r.className='cart-row';
      r.innerHTML = `
        <div class="thumb"><img src="${entry.product.img}" alt=""></div>
        <div class="cart-meta">
          <div><strong>${entry.product.name}</strong></div>
          <div style="color:var(--muted)">Unit price: ₱${entry.product.price.toFixed(2)}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <div class="qty-controls">
            <button class="dec-btn" data-id="${entry.product.id}">−</button>
            <div style="padding:6px 8px;border:1px solid #eee;border-radius:6px">${entry.qty}</div>
            <button class="inc-btn" data-id="${entry.product.id}">+</button>
          </div>
          <div style="display:flex;gap:8px;margin-top:6px">
            <button class="delete-btn" data-id="${entry.product.id}">Delete</button>
            <div style="align-self:center">Subtotal: ₱${(entry.qty * entry.product.price).toFixed(2)}</div>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(r);
    }
  }
  // Attach listeners after populated
  attachCartListeners();
  updateCartSummary();
}

// Attach inc/dec/delete handlers
function attachCartListeners(){
  document.querySelectorAll('.inc-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> {
      const id = btn.dataset.id;
      cart[id].qty += 1;
      saveCart();
      renderCartPage();
      renderCartIcon();
    });
  });
  document.querySelectorAll('.dec-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> {
      const id = btn.dataset.id;
      cart[id].qty -= 1;
      if(cart[id].qty <= 0){
        delete cart[id];
        // re-enable Add button in products page when item removed
        enableAddButton(id);
      }
      saveCart();
      renderCartPage();
      renderCartIcon();
    });
  });
  document.querySelectorAll('.delete-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> {
      const id = btn.dataset.id;
      delete cart[id];
      enableAddButton(id);
      saveCart();
      renderCartPage();
      renderCartIcon();
    });
  });
}

// Re-enable Add to Cart button for product id when removed from cart
function enableAddButton(id){
  const btn = document.querySelector(`.add-btn[data-id="${id}"]`);
  if(btn) btn.disabled = false;
}

// Calculate and display total items & cost
function updateCartSummary(){
  const totalItems = Object.values(cart).reduce((s,item)=>s + item.qty, 0);
  const totalCost = Object.values(cart).reduce((s,item)=> s + item.qty * item.product.price, 0);
  totalItemsEl.textContent = totalItems;
  totalCostEl.textContent = totalCost.toFixed(2);
}

// Persist cart to localStorage
function saveCart(){
  try {
    localStorage.setItem('plant_cart', JSON.stringify(cart));
  } catch(e){ console.warn('Could not save cart', e); }
}

// Load cart
function loadCart(){
  try {
    const raw = localStorage.getItem('plant_cart');
    return raw ? JSON.parse(raw) : {};
  } catch(e){
    return {};
  }
}

// Utility: create simple SVG thumb as data URL with bg color and label
function makeThumb(bg, label){
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>
    <rect width='100%' height='100%' fill='${bg}' rx='12'/>
    <text x='50%' y='55%' font-size='28' font-family='Arial' dominant-baseline='middle' text-anchor='middle' fill='#40623f'>${label}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

// On load, render products and cart icon
renderProducts();
renderCartIcon();

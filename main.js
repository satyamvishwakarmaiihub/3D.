// ─────────────────────────────────────────────────────────────────────────────
// Crumb & Co. — application logic
// Three.js hero + orbit showcase · GSAP scroll animation · cart & checkout
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createIcons, icons as lucideIcons } from 'lucide';
import { PRODUCTS, CATEGORIES, BENEFIT_STORIES, categoryById, productById, formatINR } from './data.js';
import { createProductModel, fitModel, disposeObject } from './models.js';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (REDUCED) document.documentElement.classList.add('reduced-motion');
const EMAIL = 'satyamvishwakarmaiihub.in@gmail.com';
const FREE_SHIP_AT = 499;
const DELIVERY_FEE = 40;

const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

// ── State ────────────────────────────────────────────────────────────────────
const state = {
  filter: 'all',
  query: '',
  sort: 'featured',
  cart: store.get('crumb-cart-v1', {}),
  user: store.get('crumb-user-v1', null),
  cardQty: {},
  showcaseId: 'choco-truffle-cake',
  showcaseQty: 1,
  benefit: 'cakes',
};

const SHOWCASE_IDS = [
  'choco-truffle-cake', 'strawberry-cloud-cake', 'rainbow-cupcake', 'glazed-donut',
  'butter-croissant', 'choc-chip-cookies', 'sunflower-oil', 'cola-bottle', 'mango-juice', 'dark-chocolate-bar',
];

function stars(rating, size = 5) {
  const full = Math.round(rating);
  return `<span class="si-stars" aria-label="Rated ${rating} out of 5">${'<i data-lucide="star"></i>'.repeat(full)}${size > full ? `<span class="sr-only">${rating}</span>` : ''}</span>`;
}
function stockInfo(p) {
  if (p.stock <= 0) return { cls: 'out', text: 'Sold out' };
  if (p.stock <= 5) return { cls: 'low', text: `Only ${p.stock} left` };
  return { cls: 'ok', text: 'In stock' };
}
function icons() { createIcons({ icons: lucideIcons }); }

// ── Toast ────────────────────────────────────────────────────────────────────
let toastTimer;
function toast(msg, icon = 'check') {
  const t = $('#toast');
  t.innerHTML = `<i data-lucide="${icon}"></i><span>${msg}</span>`;
  icons();
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ── Snapshot renderer (3D thumbnails for cards) ──────────────────────────────
const snapCache = new Map();
let snapRenderer = null, snapScene = null, snapCamera = null;

function addStudioLights(scene, keyIntensity = 2.4) {
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a5a34, 0.95));
  const key = new THREE.DirectionalLight(0xffffff, keyIntensity);
  key.position.set(4.5, 6.5, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4; key.shadow.camera.right = 4;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -2;
  key.shadow.camera.far = 25; key.shadow.bias = -0.0004; key.shadow.radius = 4;
  const fill = new THREE.DirectionalLight(0xffe2b8, 0.75);
  fill.position.set(-5, 3, -1);
  const rim = new THREE.DirectionalLight(0xffc98a, 0.9);
  rim.position.set(-2, 4, -6);
  scene.add(key, fill, rim);
  return key;
}

function snapshotFor(modelKey) {
  if (snapCache.has(modelKey)) return snapCache.get(modelKey);
  if (!snapRenderer) {
    snapRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    snapRenderer.setSize(480, 480);
    snapRenderer.setPixelRatio(1);
    snapRenderer.shadowMap.enabled = true;
    snapRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    snapRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    snapRenderer.toneMappingExposure = 1.05;
    snapRenderer.outputColorSpace = THREE.SRGBColorSpace;
    snapCamera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  }
  snapScene = new THREE.Scene();
  addStudioLights(snapScene);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShadowMaterial({ opacity: 0.17 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  snapScene.add(ground);
  const wrap = fitModel(createProductModel(modelKey), 2.15);
  wrap.rotation.y = 0.55;
  snapScene.add(wrap);
  const cy = Math.max(0.55, wrap.userData.centreY);
  snapCamera.position.set(3.4, cy + 2.0, 4.6);
  snapCamera.lookAt(0, cy, 0);
  snapRenderer.render(snapScene, snapCamera);
  const url = snapRenderer.domElement.toDataURL('image/png');
  snapCache.set(modelKey, url);
  disposeObject(wrap);
  return url;
}

// ── Category cards + filter pills ────────────────────────────────────────────
function renderCategories() {
  $('#categoryGrid').innerHTML = CATEGORIES.map((c) => {
    const count = PRODUCTS.filter((p) => p.category === c.id).length;
    return `<button class="cat-card reveal" data-cat="${c.id}" aria-label="Browse ${c.label}">
      <span class="cat-icon" style="background:${c.tint}59; border:1px solid ${c.tint}"><i data-lucide="${c.icon}"></i></span>
      <span class="cat-name">${c.label}</span>
      <span class="cat-count">${count} item${count === 1 ? '' : 's'}</span>
    </button>`;
  }).join('');
  icons();
  $$('#categoryGrid .cat-card').forEach((el) => el.addEventListener('click', () => {
    setFilter(el.dataset.cat, true);
  }));
}

function renderPills() {
  const cats = [{ id: 'all', label: 'All Products' }, ...CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.id))];
  $('#filterPills').innerHTML = cats.map((c) =>
    `<button class="f-pill${state.filter === c.id ? ' is-active' : ''}" data-filter="${c.id}" role="tab" aria-selected="${state.filter === c.id}">${c.label}</button>`).join('');
  $$('#filterPills .f-pill').forEach((el) => el.addEventListener('click', () => setFilter(el.dataset.filter, false)));
}

function setFilter(cat, scroll) {
  state.filter = cat;
  renderPills();
  renderProducts();
  if (scroll) $('#shop').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
}

// ── Product grid ─────────────────────────────────────────────────────────────
function visibleProducts() {
  let list = [...PRODUCTS];
  if (state.filter !== 'all') list = list.filter((p) => p.category === state.filter);
  if (state.query) {
    const q = state.query.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.desc} ${categoryById(p.category)?.label}`.toLowerCase().includes(q));
  }
  const s = state.sort;
  if (s === 'price-low') list.sort((a, b) => a.price - b.price);
  else if (s === 'price-high') list.sort((a, b) => b.price - a.price);
  else if (s === 'rating') list.sort((a, b) => b.rating - a.rating);
  else if (s === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    const delay = parseInt(el.style.transitionDelay, 10) || 0;
    setTimeout(() => { el.style.transitionDelay = '0ms'; }, 850 + delay);
    cardObserver.unobserve(el);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

function renderProducts() {
  const list = visibleProducts();
  const grid = $('#productGrid');
  grid.innerHTML = list.map((p, i) => {
    const st = stockInfo(p);
    const save = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
    const qty = state.cardQty[p.id] || 1;
    return `<article class="product-card${p.stock <= 0 ? ' is-out' : ''}" data-id="${p.id}" style="transition-delay:${Math.min(i, 8) * 55}ms">
      <div class="p-visual" data-action="view3d" data-id="${p.id}" role="button" tabindex="0" aria-label="View ${p.name} in interactive 3D"
        style="background:radial-gradient(320px 210px at 50% 88%, rgba(255,255,255,0.65), transparent 70%), linear-gradient(160deg, ${p.tint}40, ${p.tint})">
        ${p.badge ? `<span class="p-badge${p.badge === 'Bestseller' ? ' hot' : ''}">${p.badge}</span>` : ''}
        ${save ? `<span class="p-save">−${save}%</span>` : ''}
        <img src="${snapshotFor(p.model)}" alt="3D product render of ${p.name}" loading="lazy" />
        <span class="p-view3d"><i data-lucide="rotate-3d"></i> View in 3D</span>
      </div>
      <div class="p-body">
        <span class="p-cat">${categoryById(p.category).label}</span>
        <h3 class="p-name">${p.name}</h3>
        <span class="p-rating">${stars(p.rating)} ${p.rating.toFixed(1)} (${p.reviews})</span>
        <p class="p-desc">${p.desc}</p>
        <div class="p-perks">${p.benefits.slice(0, 2).map((b) => `<span class="p-perk">${b}</span>`).join('')}</div>
        <span class="p-weight">${p.weight}</span>
        <span class="p-stock ${st.cls}">${st.text}</span>
        <div class="p-price-row">
          <span class="p-price">${formatINR(p.price)}</span>
          ${p.mrp > p.price ? `<span class="p-mrp">${formatINR(p.mrp)}</span>` : ''}
        </div>
        <div class="p-actions">
          <div class="qty-control" aria-label="Quantity for ${p.name}">
            <button type="button" data-action="dec" data-id="${p.id}" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>
            <span data-qty-for="${p.id}">${qty}</span>
            <button type="button" data-action="inc" data-id="${p.id}" aria-label="Increase quantity"><i data-lucide="plus"></i></button>
          </div>
          <button class="btn btn-primary p-add" type="button" data-action="add" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
            <i data-lucide="shopping-basket"></i> Add to Cart
          </button>
        </div>
        <button class="btn btn-order p-buy" type="button" data-action="buy" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
          <span>Buy Now</span><i data-lucide="arrow-right" class="btn-arrow"></i>
        </button>
      </div>
    </article>`;
  }).join('');
  icons();
  $$('.product-card', grid).forEach((c) => cardObserver.observe(c));
  $('#emptyShop').hidden = list.length > 0;
  grid.style.display = list.length ? '' : 'none';
  const catLabel = state.filter === 'all' ? 'all products' : categoryById(state.filter).label.toLowerCase();
  $('#resultMeta').textContent = `Showing ${list.length} of ${PRODUCTS.length} products in ${catLabel}${state.query ? ` matching “${state.query}”` : ''}`;
}

// ── Cart ─────────────────────────────────────────────────────────────────────
function cartEntries() {
  return Object.entries(state.cart)
    .map(([id, qty]) => ({ product: productById(id), qty }))
    .filter((e) => e.product && e.qty > 0);
}
function cartTotals() {
  const entries = cartEntries();
  const subtotal = entries.reduce((s, e) => s + e.product.price * e.qty, 0);
  const delivery = subtotal === 0 ? 0 : (subtotal >= FREE_SHIP_AT ? 0 : DELIVERY_FEE);
  return { entries, subtotal, delivery, total: subtotal + delivery, count: entries.reduce((s, e) => s + e.qty, 0) };
}

function persistCart() { store.set('crumb-cart-v1', state.cart); }

function addToCart(id, qty = 1, { silent = false } = {}) {
  const p = productById(id);
  if (!p) return false;
  const current = state.cart[id] || 0;
  const next = Math.min(p.stock, current + qty);
  if (next === current) { toast(`Only ${p.stock} × ${p.name} available`, 'info'); return false; }
  state.cart[id] = next;
  persistCart();
  renderCart();
  const badge = $('#cartCount');
  badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
  if (!silent) toast(`${p.name} added to basket`);
  return true;
}

function setCartQty(id, qty) {
  const p = productById(id);
  if (qty <= 0) delete state.cart[id];
  else state.cart[id] = Math.min(p.stock, qty);
  persistCart();
  renderCart();
}

function renderCart() {
  const { entries, subtotal, delivery, total, count } = cartTotals();
  const badge = $('#cartCount');
  badge.textContent = count;
  badge.classList.toggle('show', count > 0);
  $('#drawerCount').textContent = count;

  $('#cartItems').innerHTML = entries.map(({ product: p, qty }) => `
    <div class="cart-item">
      <div class="cart-thumb" style="background:${p.tint}55"><img src="${snapshotFor(p.model)}" alt="${p.name}" /></div>
      <div class="cart-meta">
        <strong>${p.name}</strong>
        <span>${p.weight} · ${formatINR(p.price)} each</span>
        <div class="cart-row2">
          <div class="cart-qty">
            <button type="button" data-cart-dec="${p.id}" aria-label="Decrease"><i data-lucide="minus"></i></button>
            <span>${qty}</span>
            <button type="button" data-cart-inc="${p.id}" aria-label="Increase"><i data-lucide="plus"></i></button>
          </div>
          <span class="cart-price">${formatINR(p.price * qty)}</span>
        </div>
      </div>
      <button class="cart-remove" type="button" data-cart-remove="${p.id}" aria-label="Remove ${p.name}"><i data-lucide="trash-2"></i></button>
    </div>`).join('');
  icons();

  const empty = entries.length === 0;
  $('#cartEmpty').classList.toggle('show', empty);
  $('#cartItems').style.display = empty ? 'none' : '';
  $('#cartFooter').style.display = empty ? 'none' : '';
  $('.free-ship').style.display = empty ? 'none' : '';
  $('#cartSubtotal').textContent = formatINR(subtotal);
  $('#cartDelivery').textContent = subtotal >= FREE_SHIP_AT ? 'Free' : formatINR(delivery);
  $('#cartTotal').textContent = formatINR(total);
  const pct = Math.min(100, (subtotal / FREE_SHIP_AT) * 100);
  $('#shipBarFill').style.width = pct + '%';
  $('#freeShipText').innerHTML = subtotal >= FREE_SHIP_AT
    ? 'You unlocked <strong>free delivery</strong>'
    : `Add <strong>${formatINR(FREE_SHIP_AT - subtotal)}</strong> more for free delivery`;
}

function openCart() {
  $('#cartDrawer').classList.add('open');
  $('#cartDrawer').setAttribute('aria-hidden', 'false');
  $('#drawerScrim').hidden = false;
  document.body.classList.add('no-scroll');
  $('#closeCart').focus();
}
function closeCart() {
  $('#cartDrawer').classList.remove('open');
  $('#cartDrawer').setAttribute('aria-hidden', 'true');
  $('#drawerScrim').hidden = true;
  document.body.classList.remove('no-scroll');
}

// ── Checkout ─────────────────────────────────────────────────────────────────
function openCheckout() {
  const { entries } = cartTotals();
  if (!entries.length) { toast('Your basket is empty — add something delicious first', 'info'); return; }
  closeCart();
  renderCheckout();
  $('#checkoutForm').hidden = false;
  $('#orderSuccess').hidden = true;
  const last = store.get('crumb-contact-v1', {});
  if (last.name) $('#coName').value = last.name;
  if (last.phone) $('#coPhone').value = last.phone;
  if (state.user?.name && !$('#coName').value) $('#coName').value = state.user.name;
  $('#checkoutModal').hidden = false;
  document.body.classList.add('no-scroll');
  setTimeout(() => $('#coName').focus(), 60);
}
function closeCheckout() {
  $('#checkoutModal').hidden = true;
  document.body.classList.remove('no-scroll');
}
function renderCheckout() {
  const { entries, subtotal, delivery, total } = cartTotals();
  $('#checkoutItems').innerHTML = entries.map(({ product: p, qty }) => `
    <div class="co-item">
      <img src="${snapshotFor(p.model)}" alt="" />
      <span class="co-name">${p.name}<span>${p.weight} × ${qty}</span></span>
      <strong>${formatINR(p.price * qty)}</strong>
    </div>`).join('');
  $('#coSubtotal').textContent = formatINR(subtotal);
  $('#coDelivery').textContent = subtotal >= FREE_SHIP_AT ? 'Free' : formatINR(delivery);
  $('#coTotal').textContent = formatINR(total);
}

function setFieldError(input, msg) {
  const label = input.closest('label');
  label.classList.toggle('has-error', !!msg);
  const err = label.querySelector('.field-error');
  if (err) { err.textContent = msg || ''; err.classList.toggle('show', !!msg); }
  return !msg;
}
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
function validPhone(v) {
  const d = v.replace(/\D/g, '').slice(-10);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

function placeOrder(ev) {
  ev.preventDefault();
  const name = $('#coName'), phone = $('#coPhone'), addr = $('#coAddress'), pin = $('#coPin');
  let ok = true;
  ok = setFieldError(name, name.value.trim().length >= 2 ? '' : 'Please enter your full name.') && ok;
  const ph = validPhone(phone.value);
  ok = setFieldError(phone, ph ? '' : 'Enter a valid 10-digit Indian mobile number.') && ok;
  ok = setFieldError(addr, addr.value.trim().length >= 10 ? '' : 'Please add a complete delivery address (with landmark).') && ok;
  ok = setFieldError(pin, /^\d{6}$/.test(pin.value.trim()) ? '' : 'Enter a 6-digit PIN code.') && ok;
  if (!ok) { toast('Please fix the highlighted fields', 'info'); return; }

  const btn = $('#placeOrderBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span><span class="btn-label">Placing your order…</span>';
  const { entries, total, count } = cartTotals();
  const pay = document.querySelector('input[name="pay"]:checked')?.value || 'Cash on delivery';
  const slot = $('#coSlot').value;
  const orderId = 'CC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const savedName = name.value.trim();

  setTimeout(() => {
    store.set('crumb-contact-v1', { name: savedName, phone: ph });
    store.set('crumb-last-order-v1', { orderId, total, count, pay, slot, at: new Date().toISOString() });
    $('#successText').textContent = `Thank you, ${savedName.split(' ')[0]}! Order ${orderId} is confirmed on our side.`;
    $('#successSummary').innerHTML = `
      <div><span>Items</span><strong>${count} item${count === 1 ? '' : 's'}</strong></div>
      <div><span>Total payable on delivery</span><strong>${formatINR(total)}</strong></div>
      <div><span>Payment</span><strong>${pay}</strong></div>
      <div><span>Delivery slot</span><strong>${slot}</strong></div>
      <div><span>Deliver to</span><strong>${addr.value.trim().slice(0, 42)}${addr.value.trim().length > 42 ? '…' : ''} — ${pin.value.trim()}</strong></div>`;
    $('#successPhone').textContent = ph;
    $('#checkoutForm').hidden = true;
    $('#orderSuccess').hidden = false;
    icons();
    state.cart = {};
    persistCart();
    renderCart();
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-label">Place Order</span><i data-lucide="arrow-right" class="btn-arrow"></i>';
    icons();
    void entries;
  }, 1250);
}

// ── Hero 3D scene ────────────────────────────────────────────────────────────
const hero = { ready: false, visible: true, flames: [], candleLight: null, lit: false, dragRot: 0.35, targetTilt: 0, dragging: false, lastX: 0, lastY: 0, parX: 0, parY: 0, floaters: [], particles: null, stage: null, cakeH: 3 };

function setupHero() {
  const canvas = $('#heroCanvas');
  const stage = $('#heroStage');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  camera.position.set(0, 2.9, 7.8);
  camera.lookAt(0, 1.55, 0);
  addStudioLights(scene, 2.6);

  const stageG = new THREE.Group();
  scene.add(stageG);
  hero.stage = stageG;

  // pedestal + ground shadow
  const pedestal = new THREE.Group();
  const pedTop = meshPedestal(2.2, 0.3, '#3a2113');
  pedTop.position.y = 0.15;
  const pedRim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.045, 10, 64),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#c9a227'), roughness: 0.3, metalness: 0.7 }));
  pedRim.rotation.x = Math.PI / 2; pedRim.position.y = 0.3; pedRim.castShadow = true;
  pedestal.add(pedTop, pedRim);
  stageG.add(pedestal);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  // hero cake with candles
  const cakeWrap = fitModel(createProductModel('cake-choco', { candles: true }), 3.65);
  cakeWrap.position.y = 0.3;
  stageG.add(cakeWrap);
  hero.cakeH = cakeWrap.userData.height + 0.3;
  cakeWrap.traverse((o) => { if (o.userData.isFlame) hero.flames.push(o); });
  const candleLight = new THREE.PointLight(0xffb45e, 0, 9, 2);
  candleLight.position.set(0, hero.cakeH + 0.75, 0);
  stageG.add(candleLight);
  hero.candleLight = candleLight;

  // orbiting treats
  const floaters = [
    { model: 'cupcake', r: 2.3, y: 2.65, s: 0.92, speed: 0.16 },
    { model: 'donut', r: 2.55, y: 1.05, s: 0.85, speed: -0.12 },
    { model: 'croissant', r: 2.2, y: 0.7, s: 1.0, speed: 0.1 },
    { model: 'soda-bottle', r: 2.65, y: 2.05, s: 1.05, speed: -0.15 },
    { model: 'cookies', r: 2.4, y: 3.35, s: 0.8, speed: 0.13 },
    { model: 'soda-can', r: 2.05, y: 1.6, s: 0.8, speed: 0.19 },
  ];
  floaters.forEach((f, i) => {
    const pivot = new THREE.Group();
    const m = fitModel(createProductModel(f.model), 1.35 * f.s);
    m.position.set(f.r, 0, 0);
    m.rotation.y = Math.random() * 3;
    pivot.add(m);
    // fan the treats across the front at load; they keep orbiting from there
    pivot.rotation.y = -Math.PI / 2 + (i - (floaters.length - 1) / 2) * 0.62;
    stageG.add(pivot);
    hero.floaters.push({ pivot, model: m, baseY: f.y, speed: f.speed, phase: i * 1.7, spin: 0.4 + Math.random() * 0.5 });
  });

  // golden dust particles
  const count = REDUCED ? 0 : 150;
  if (count) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, rr = 2.2 + Math.random() * 3.4;
      pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = Math.random() * 5; pos[i * 3 + 2] = Math.sin(a) * rr;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe8a34c, size: 0.055, transparent: true, opacity: 0.75, depthWrite: false }));
    scene.add(pts);
    hero.particles = pts;
  }

  // sizing
  function resize() {
    const w = stage.clientWidth, hgt = stage.clientHeight;
    if (!w || !hgt) return;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.updateProjectionMatrix();
    // pull back on narrow screens so the cake fits
    camera.position.z = camera.aspect < 0.9 ? 11.5 : 7.8;
    camera.lookAt(0, 1.55, 0);
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // interaction: drag to spin, move for parallax, click cake = candles
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downX = 0, downY = 0, downT = 0;
  canvas.addEventListener('pointerdown', (e) => {
    hero.dragging = true; hero.lastX = downX = e.clientX; hero.lastY = downY = e.clientY; downT = performance.now();
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    hero.parX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    hero.parY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (!hero.dragging) return;
    hero.dragRot += (e.clientX - hero.lastX) * 0.009;
    hero.targetTilt = THREE.MathUtils.clamp(hero.targetTilt + (e.clientY - hero.lastY) * 0.002, -0.16, 0.3);
    hero.lastX = e.clientX; hero.lastY = e.clientY;
  });
  const endDrag = (e) => {
    const wasDrag = hero.dragging;
    hero.dragging = false;
    if (!wasDrag) return;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved < 7 && performance.now() - downT < 450) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -(((e.clientY - rect.top) / rect.height) * 2 - 1));
      ray.setFromCamera(ndc, camera);
      if (ray.intersectObject(cakeWrap, true).length) toggleCandles();
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { hero.dragging = false; });

  hero.renderer = renderer; hero.scene = scene; hero.camera = camera; hero.cakeWrap = cakeWrap;
  hero.ready = true;
}

function meshPedestal(r, hgt, color) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, hgt, 56),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.32, metalness: 0.15 }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function toggleCandles() {
  hero.lit = !hero.lit;
  const btn = $('#candleBtn');
  btn.setAttribute('aria-pressed', String(hero.lit));
  btn.innerHTML = hero.lit
    ? '<i data-lucide="flame"></i> Blow out the candles'
    : '<i data-lucide="sparkles"></i> Light the candles';
  icons();
  hero.flames.forEach((f, i) => {
    if (hero.lit) {
      f.visible = true;
      if (!REDUCED) gsap.fromTo(f.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.6, delay: i * 0.09, ease: 'back.out(2.2)' });
    }
  });
  if (REDUCED) { hero.flames.forEach((f) => { f.visible = hero.lit; }); hero.candleLight.intensity = hero.lit ? 14 : 0; return; }
  gsap.to(hero.candleLight, { intensity: hero.lit ? 16 : 0, duration: hero.lit ? 0.9 : 0.4, ease: 'power2.out' });
  if (!hero.lit) setTimeout(() => hero.flames.forEach((f) => { f.visible = false; }), 320);
  toast(hero.lit ? 'Candles lit — make a wish!' : 'Candles out. Click the cake to relight them.', hero.lit ? 'sparkles' : 'flame');
}

function animateHero(t, dt) {
  if (!hero.ready || !hero.visible) return;
  const stage = hero.stage;
  if (!hero.dragging && !REDUCED) hero.dragRot += dt * 0.07;
  const targetY = hero.dragRot + hero.parX * 0.16;
  stage.rotation.y += (targetY - stage.rotation.y) * Math.min(1, dt * 6);
  const targetX = hero.targetTilt + (hero.dragging ? 0 : hero.parY * 0.045);
  stage.rotation.x += (targetX - stage.rotation.x) * Math.min(1, dt * 5);
  if (!REDUCED) {
    hero.floaters.forEach((f) => {
      f.pivot.rotation.y += dt * f.speed;
      f.model.position.y = f.baseY + Math.sin(t * 1.1 + f.phase) * 0.13;
      f.model.rotation.y += dt * f.spin;
      f.model.rotation.z = Math.sin(t * 0.8 + f.phase) * 0.07;
    });
    hero.cakeWrap.position.y = 0.3 + Math.sin(t * 0.9) * 0.03;
    if (hero.particles) { hero.particles.rotation.y += dt * 0.03; hero.particles.position.y = Math.sin(t * 0.4) * 0.12; }
    if (hero.lit) hero.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 11 + i * 1.9) * 0.16; f.rotation.y = t * 2 + i; });
  }
  hero.renderer.render(hero.scene, hero.camera);
}

// ── Showcase 3D scene ────────────────────────────────────────────────────────
const showcase = { ready: false, visible: false, current: null, controls: null };

function setupShowcase() {
  const canvas = $('#showcaseCanvas');
  const stage = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(4.4, 3.0, 5.6);
  addStudioLights(scene, 2.5);

  const floor = meshPedestal(2.1, 0.16, '#3a2113');
  floor.position.y = -0.08;
  scene.add(floor);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.035, 10, 64),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#c9a227'), roughness: 0.3, metalness: 0.7 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.001;
  scene.add(rim);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(14, 48), new THREE.ShadowMaterial({ opacity: 0.35 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.17; ground.receiveShadow = true;
  scene.add(ground);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 3.2; controls.maxDistance = 10;
  controls.maxPolarAngle = Math.PI * 0.55; controls.minPolarAngle = Math.PI * 0.12;
  controls.target.set(0, 1.05, 0);
  controls.autoRotate = !REDUCED; controls.autoRotateSpeed = 0.9;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  function resize() {
    const w = stage.clientWidth, hgt = stage.clientHeight;
    if (!w || !hgt) return;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  showcase.renderer = renderer; showcase.scene = scene; showcase.camera = camera;
  showcase.controls = controls; showcase.ready = true;
  loadShowcaseModel(state.showcaseId);
}

function loadShowcaseModel(id) {
  const p = productById(id);
  if (!p) return;
  const loader = $('#showcaseLoader');
  loader.classList.remove('hidden');
  if (showcase.current) { showcase.scene.remove(showcase.current); disposeObject(showcase.current); showcase.current = null; }
  requestAnimationFrame(() => {
    const wrap = fitModel(createProductModel(p.model), 2.35);
    showcase.scene.add(wrap);
    showcase.current = wrap;
    const cy = THREE.MathUtils.clamp(wrap.userData.centreY, 0.5, 1.5);
    showcase.controls.target.set(0, cy, 0);
    if (!REDUCED) {
      wrap.rotation.y = -1.4;
      gsap.to(wrap.rotation, { y: 0.5, duration: 1.1, ease: 'power3.out' });
      gsap.fromTo(wrap.scale, { x: 0.72, y: 0.72, z: 0.72 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'back.out(1.6)' });
    } else wrap.rotation.y = 0.5;
    setTimeout(() => loader.classList.add('hidden'), 180);
  });
}

function renderShowcaseChips() {
  $('#productChips').innerHTML = SHOWCASE_IDS.map((id) => {
    const p = productById(id);
    return `<button class="p-chip${state.showcaseId === id ? ' is-active' : ''}" data-showcase="${id}" role="tab" aria-selected="${state.showcaseId === id}">${p.name}</button>`;
  }).join('');
  $$('#productChips .p-chip').forEach((el) => el.addEventListener('click', () => selectShowcase(el.dataset.showcase)));
}

function renderShowcaseInfo(animate = true) {
  const p = productById(state.showcaseId);
  const st = stockInfo(p);
  const save = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  $('#showcaseInfo').innerHTML = `
    <span class="si-cat">${categoryById(p.category).label} · ${p.weight}</span>
    <h3 class="si-name">${p.name}</h3>
    <div class="si-meta">${stars(p.rating)}<span>${p.rating.toFixed(1)} · ${p.reviews} reviews</span><span class="si-stock ${st.cls}">● ${st.text}</span></div>
    <p class="si-desc">${p.desc}</p>
    <ul class="si-perks">${p.benefits.map((b) => `<li><i data-lucide="badge-check"></i>${b}</li>`).join('')}</ul>
    <div class="si-price-row">
      <span class="si-price si-price-pop">${formatINR(p.price)}</span>
      ${p.mrp > p.price ? `<span class="si-mrp">${formatINR(p.mrp)}</span><span class="si-save">Save ${save}%</span>` : ''}
    </div>`;
  icons();
  $('#showcaseQtyValue').textContent = state.showcaseQty;
  const dis = p.stock <= 0;
  $('#showcaseAdd').disabled = dis;
  $('#showcaseOrder').disabled = dis;
  if (animate && !REDUCED) gsap.fromTo('#showcaseInfo > *', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', overwrite: true });
}

function selectShowcase(id, scroll = false) {
  if (!productById(id)) return;
  state.showcaseId = id;
  state.showcaseQty = 1;
  renderShowcaseChips();
  renderShowcaseInfo();
  loadShowcaseModel(id);
  if (scroll) $('#showcase').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
}

// ── Benefits stories ─────────────────────────────────────────────────────────
function renderBenefits() {
  const story = BENEFIT_STORIES[state.benefit];
  const prod = PRODUCTS.find((p) => p.model === story.imageModel) || PRODUCTS[0];
  const panel = $('#benefitPanel');
  panel.innerHTML = `
    <div class="benefit-visual" style="background:radial-gradient(300px 220px at 50% 82%, rgba(255,255,255,0.6), transparent 70%), linear-gradient(160deg, ${prod.tint}55, ${prod.tint})">
      <img src="${snapshotFor(story.imageModel)}" alt="3D render of ${prod.name}" />
      <span class="benefit-tag">${story.tag}</span>
    </div>
    <div class="benefit-copy">
      <h3>${story.title}</h3>
      <ul class="benefit-points">
        ${story.points.map((pt) => `<li><span class="b-icon"><i data-lucide="${pt.icon}"></i></span><div><strong>${pt.title}</strong><p>${pt.text}</p></div></li>`).join('')}
      </ul>
    </div>`;
  icons();
  panel.classList.remove('switching'); void panel.offsetWidth; panel.classList.add('switching');
  $$('.benefit-tab').forEach((t) => {
    const active = t.dataset.benefit === state.benefit;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
}

// ── Marquee ──────────────────────────────────────────────────────────────────
function renderMarquee() {
  const phrases = ['Fresh from the oven', 'Free delivery over ₹499', 'Baked at dawn', 'Pantry essentials', 'Pay on delivery', 'Premium in 3D'];
  const group = phrases.map((p) => `<span class="marquee-item">${p} <i data-lucide="sparkle"></i></span>`).join('');
  $('#marqueeTrack').innerHTML = `<div style="display:flex">${group}</div><div style="display:flex">${group}</div>`;
}

// ── Forms ────────────────────────────────────────────────────────────────────
function initForms() {
  // contact
  $('#contactForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('#contactName'), email = $('#contactEmail'), subj = $('#contactSubject'), msg = $('#contactMessage'), phone = $('#contactPhone');
    let ok = true;
    ok = setFieldError(name, name.value.trim().length >= 2 ? '' : 'Please tell us your name.') && ok;
    ok = setFieldError(email, validEmail(email.value) ? '' : 'Enter a valid email address.') && ok;
    if (phone.value.trim()) ok = setFieldError(phone, validPhone(phone.value) ? '' : 'Enter a valid 10-digit mobile number.') && ok;
    else setFieldError(phone, '');
    ok = setFieldError(subj, subj.value.trim().length >= 3 ? '' : 'Please add a short subject.') && ok;
    ok = setFieldError(msg, msg.value.trim().length >= 10 ? '' : 'Please write at least a sentence or two.') && ok;
    const status = $('#contactStatus');
    if (!ok) { status.className = 'form-status err'; status.textContent = 'Please fix the highlighted fields.'; return; }
    const btn = $('#contactSubmit');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span><span class="btn-label">Preparing your message…</span>';
    const body = encodeURIComponent(`${msg.value.trim()}\n\n— ${name.value.trim()}${phone.value.trim() ? ` (${phone.value.trim()})` : ''}`);
    const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(subj.value.trim())}&body=${body}`;
    store.set('crumb-messages-v1', [...store.get('crumb-messages-v1', []), { at: new Date().toISOString(), subject: subj.value.trim() }]);
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = '<span class="btn-label">Send Message</span><i data-lucide="send" class="btn-arrow"></i>';
      icons();
      status.className = 'form-status ok';
      status.innerHTML = `Thank you, ${name.value.trim().split(' ')[0]}! Your message is drafted — <a href="${mailto}" style="text-decoration:underline;font-weight:800">open it in your email app to send</a>, or write to us at ${EMAIL}.`;
      ev.target.reset();
      toast('Message drafted — see the button in the form', 'mail');
    }, 900);
  });

  // account
  const syncAccountUI = () => {
    const u = state.user;
    const init = $('#accountInitial');
    if (u?.name) { init.hidden = false; init.textContent = u.name.trim()[0].toUpperCase(); }
    else init.hidden = true;
    $('#accountLogout').hidden = !u;
    if (u) { $('#accountName').value = u.name || ''; $('#accountEmail').value = u.email || ''; }
  };
  syncAccountUI();
  $('#accountForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const n = $('#accountName'), e = $('#accountEmail');
    let ok = true;
    ok = setFieldError(n, n.value.trim().length >= 2 ? '' : 'Please enter your name.') && ok;
    ok = setFieldError(e, validEmail(e.value) ? '' : 'Enter a valid email address.') && ok;
    if (!ok) return;
    state.user = { name: n.value.trim(), email: e.value.trim() };
    store.set('crumb-user-v1', state.user);
    syncAccountUI();
    closeModal('#accountModal');
    toast(`Welcome, ${state.user.name.split(' ')[0]}! Checkout will be quicker now.`, 'circle-user-round');
  });
  $('#accountLogout').addEventListener('click', () => {
    state.user = null;
    store.set('crumb-user-v1', null);
    syncAccountUI();
    $('#accountName').value = ''; $('#accountEmail').value = '';
    closeModal('#accountModal');
    toast('Signed out on this device', 'info');
  });

  // newsletter
  $('#newsletterForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = $('#newsletterEmail');
    const st = $('#newsletterStatus');
    if (!validEmail(input.value)) { st.className = 'form-status err'; st.textContent = 'Please enter a valid email address.'; return; }
    const list = store.get('crumb-newsletter-v1', []);
    if (!list.includes(input.value.trim().toLowerCase())) { list.push(input.value.trim().toLowerCase()); store.set('crumb-newsletter-v1', list); }
    st.className = 'form-status ok';
    st.textContent = 'You’re on the list — fresh offers coming your way.';
    input.value = '';
    toast('Subscribed to Goodies, monthly', 'mail');
  });
}

function openModal(sel) {
  $(sel).hidden = false;
  document.body.classList.add('no-scroll');
  const f = $(sel).querySelector('input');
  if (f) setTimeout(() => f.focus(), 60);
}
function closeModal(sel) {
  $(sel).hidden = true;
  if ($('#checkoutModal').hidden && $('#accountModal').hidden) document.body.classList.remove('no-scroll');
}

// ── Nav / search / misc wiring ───────────────────────────────────────────────
function initNav() {
  const nav = $('#navbar');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // scroll-spy
  const links = $$('.nav-link');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  ['home', 'shop', 'showcase', 'categories', 'about', 'contact'].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  const menuBtn = $('#menuBtn'), mobileMenu = $('#mobileMenu');
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}"></i>`; icons();
  });
  $$('#mobileMenu a').forEach((a) => a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuBtn.innerHTML = '<i data-lucide="menu"></i>'; icons();
  }));

  // grocery nav shortcut
  const groceryLink = document.querySelector('[data-nav-filter="grocery"]');
  groceryLink?.addEventListener('click', (e) => { e.preventDefault(); setFilter('grocery', true); });

  // search
  const searchBar = $('#searchBar');
  $('#searchToggle').addEventListener('click', () => {
    const open = searchBar.classList.toggle('open');
    if (open) setTimeout(() => $('#searchInput').focus(), 120);
  });
  let debounce;
  $('#searchInput').addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { state.query = e.target.value.trim(); renderProducts(); }, 220);
  });
  $('#searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.query = $('#searchInput').value.trim();
    renderProducts();
    $('#shop').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  });

  $('#cartBtn').addEventListener('click', openCart);
  $('#closeCart').addEventListener('click', closeCart);
  $('#drawerScrim').addEventListener('click', closeCart);
  $('#emptyCartShop').addEventListener('click', () => { closeCart(); $('#shop').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); });
  $('#checkoutBtn').addEventListener('click', openCheckout);

  $('#accountBtn').addEventListener('click', () => openModal('#accountModal'));
  $$('[data-close-account]').forEach((el) => el.addEventListener('click', () => closeModal('#accountModal')));
  $$('[data-close-checkout]').forEach((el) => el.addEventListener('click', closeCheckout));
  $('#successContinue').addEventListener('click', () => { closeCheckout(); $('#shop').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); });

  $('#heroOrderBtn').addEventListener('click', () => {
    addToCart('choco-truffle-cake', 1, { silent: true });
    openCheckout();
  });
  $('#candleBtn').addEventListener('click', toggleCandles);
  $('#footerOrder').addEventListener('click', (e) => { e.preventDefault(); openCheckout(); });

  // showcase controls
  $('#showcaseQtyPlus').addEventListener('click', () => {
    const p = productById(state.showcaseId);
    state.showcaseQty = Math.min(p.stock, state.showcaseQty + 1);
    $('#showcaseQtyValue').textContent = state.showcaseQty;
  });
  $('#showcaseQtyMinus').addEventListener('click', () => {
    state.showcaseQty = Math.max(1, state.showcaseQty - 1);
    $('#showcaseQtyValue').textContent = state.showcaseQty;
  });
  $('#showcaseAdd').addEventListener('click', () => addToCart(state.showcaseId, state.showcaseQty));
  $('#showcaseOrder').addEventListener('click', () => {
    if (addToCart(state.showcaseId, state.showcaseQty, { silent: true }) || (state.cart[state.showcaseId] || 0) > 0) openCheckout();
  });

  // benefit tabs
  $$('.benefit-tab').forEach((t) => t.addEventListener('click', () => {
    if (state.benefit === t.dataset.benefit) return;
    state.benefit = t.dataset.benefit;
    renderBenefits();
  }));

  // cart drawer delegation
  $('#cartItems').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-cart-inc]'), dec = e.target.closest('[data-cart-dec]'), rem = e.target.closest('[data-cart-remove]');
    if (inc) setCartQty(inc.dataset.cartInc, (state.cart[inc.dataset.cartInc] || 0) + 1);
    else if (dec) setCartQty(dec.dataset.cartDec, (state.cart[dec.dataset.cartDec] || 0) - 1);
    else if (rem) { setCartQty(rem.dataset.cartRemove, 0); toast('Removed from basket', 'trash-2'); }
  });

  // product grid delegation
  $('#productGrid').addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const { action, id } = el.dataset;
    const p = productById(id);
    if (action === 'view3d') { selectShowcase(id, true); return; }
    if (action === 'inc') { state.cardQty[id] = Math.min(p.stock || 1, (state.cardQty[id] || 1) + 1); syncCardQty(id); }
    else if (action === 'dec') { state.cardQty[id] = Math.max(1, (state.cardQty[id] || 1) - 1); syncCardQty(id); }
    else if (action === 'add') addToCart(id, state.cardQty[id] || 1);
    else if (action === 'buy') { if (addToCart(id, state.cardQty[id] || 1, { silent: true })) openCheckout(); }
  });
  $('#productGrid').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.p-visual')) {
      e.preventDefault();
      selectShowcase(e.target.dataset.id, true);
    }
  });

  $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderProducts(); });
  $('#resetFilters').addEventListener('click', () => { state.query = ''; $('#searchInput').value = ''; setFilter('all', false); });

  $('#checkoutForm').addEventListener('submit', placeOrder);
  $('#year').textContent = new Date().getFullYear();

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeCart(); closeCheckout(); closeModal('#accountModal');
    $('#mobileMenu').classList.remove('open');
    $('#searchBar').classList.remove('open');
  });
}

function syncCardQty(id) {
  $$(`[data-qty-for="${id}"]`).forEach((el) => { el.textContent = state.cardQty[id] || 1; });
}

// ── GSAP scroll animations ───────────────────────────────────────────────────
function initAnimations() {
  if (REDUCED) {
    gsap.set('.reveal', { opacity: 1, y: 0 });
    return;
  }
  // Never let a slow first frame leave content invisible: tweens follow wall-clock.
  gsap.ticker.lagSmoothing(0);
  setTimeout(() => {
    gsap.set('.hero-anim', { opacity: 1, y: 0 });
    gsap.set('#heroStage', { opacity: 1, scale: 1 });
    $$('.reveal').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) gsap.set(el, { opacity: 1, y: 0 });
    });
  }, 3200);
  // hero intro
  gsap.fromTo('.hero-anim', { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.05, stagger: 0.12, ease: 'power3.out', delay: 0.15 });
  gsap.fromTo('#heroStage', { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out', delay: 0.35 });
  gsap.fromTo('.hero-badge', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, stagger: 0.18, delay: 1.0, ease: 'back.out(1.8)' });

  // gentle hero parallax on scroll
  gsap.to('.hero-copy', {
    y: -70, opacity: 0.25, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // section reveals
  $$('.reveal').forEach((el) => {
    if (el.closest('#productGrid') || el.classList.contains('cat-card')) return;
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
    });
  });
  // category cards stagger in
  gsap.to('.cat-card', {
    opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out',
    scrollTrigger: { trigger: '#categoryGrid', start: 'top 84%', once: true },
  });
  // parallax glow drift in showcase
  gsap.fromTo('.showcase-shell', { y: 40 }, {
    y: -10, ease: 'none',
    scrollTrigger: { trigger: '.showcase-section', start: 'top bottom', end: 'bottom top', scrub: 1 },
  });
}

// ── Main loop ────────────────────────────────────────────────────────────────
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  animateHero(t, dt);
  if (showcase.ready && showcase.visible) {
    showcase.controls.update();
    showcase.renderer.render(showcase.scene, showcase.camera);
  }
}

// ── Boot ─────────────────────────────────────────────────────────────────────
function init() {
  // validate persisted cart against stock on load
  Object.keys(state.cart).forEach((id) => {
    const p = productById(id);
    if (!p || state.cart[id] < 1) delete state.cart[id];
    else state.cart[id] = Math.min(p.stock, state.cart[id]);
  });

  renderMarquee();
  renderCategories();
  renderPills();
  renderProducts();
  renderCart();
  renderBenefits();

  // about visuals from live 3D snapshots
  $('#aboutCardMain').innerHTML = `<img src="${snapshotFor('cake-strawberry')}" alt="Strawberry Cloud Cake in our bakery window" loading="lazy" />`;
  $('#aboutCardA').innerHTML = `<img src="${snapshotFor('cupcake')}" alt="Rainbow cupcake" loading="lazy" />`;
  $('#aboutCardB').innerHTML = `<img src="${snapshotFor('donut')}" alt="Strawberry glazed donut" loading="lazy" />`;

  initNav();
  initForms();
  icons();

  setupHero();
  setupShowcase();
  renderShowcaseChips();
  renderShowcaseInfo(false);

  // visibility-gated rendering for battery/perf
  const heroObs = new IntersectionObserver(([e]) => { hero.visible = e.isIntersecting; }, { threshold: 0.05 });
  heroObs.observe($('#heroStage'));
  const showObs = new IntersectionObserver(([e]) => { showcase.visible = e.isIntersecting; }, { threshold: 0.05 });
  showObs.observe($('#showcaseCanvas'));

  initAnimations();
  loop();
}

// let the static hero paint first, then boot the heavy 3D + snapshots
icons();
requestAnimationFrame(() => setTimeout(init, 40));

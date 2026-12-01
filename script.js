(() => {
  'use strict';

  // ---------- Data ----------
  const CATEGORIES = [
    { name: 'Mobiles', icon: '📱' }, { name: 'Laptops', icon: '💻' },
    { name: 'Fashion', icon: '👕' }, { name: 'Home', icon: '🏠' },
    { name: 'Beauty', icon: '💄' }, { name: 'Toys', icon: '🧸' },
    { name: 'Sports', icon: '⚽' }, { name: 'Books', icon: '📚' }
  ];

  const PRODUCTS = [
    { id: 1, title: 'Nova 5G Smartphone 128GB', brand: 'Nova', price: 14999, orig: 19999, rating: 4.4, count: 2381, emoji: '📱', cat: 'Mobiles', badge: 'sale', flash: true },
    { id: 2, title: 'UltraBook Pro 14" Laptop, 16GB RAM', brand: 'Zenith', price: 54990, orig: 69990, rating: 4.6, count: 912, emoji: '💻', cat: 'Laptops', badge: 'sale', flash: true },
    { id: 3, title: 'Classic Cotton Casual Shirt', brand: 'UrbanFit', price: 599, orig: 1299, rating: 4.1, count: 5120, emoji: '👕', cat: 'Fashion', badge: 'sale', flash: true },
    { id: 4, title: 'Wireless Noise-Cancelling Headphones', brand: 'SoundWave', price: 2499, orig: 4999, rating: 4.3, count: 3320, emoji: '🎧', cat: 'Mobiles', badge: 'sale', flash: true },
    { id: 5, title: 'Smart LED Table Lamp', brand: 'Glow', price: 799, orig: 1499, rating: 4.2, count: 780, emoji: '💡', cat: 'Home', badge: 'new', flash: true },
    { id: 6, title: 'Running Shoes for Men', brand: 'StrideX', price: 1799, orig: 3499, rating: 4.5, count: 4410, emoji: '👟', cat: 'Sports', badge: 'sale', flash: true },
    { id: 7, title: 'Hydrating Face Serum 30ml', brand: 'Pure', price: 449, orig: 799, rating: 4.0, count: 1290, emoji: '🧴', cat: 'Beauty', badge: null },
    { id: 8, title: 'Building Blocks Set (500 pcs)', brand: 'BrickJoy', price: 899, orig: 1299, rating: 4.7, count: 2204, emoji: '🧱', cat: 'Toys', badge: 'new' },
    { id: 9, title: 'Yoga Mat 6mm Anti-Slip', brand: 'FlexZone', price: 549, orig: 999, rating: 4.3, count: 1875, emoji: '🧘', cat: 'Sports', badge: null },
    { id: 10, title: 'The Art of Focus – Bestseller', brand: 'PageTurn', price: 299, orig: 450, rating: 4.6, count: 6120, emoji: '📚', cat: 'Books', badge: null },
    { id: 11, title: 'Stainless Steel Water Bottle 1L', brand: 'HydroMax', price: 399, orig: 699, rating: 4.4, count: 3050, emoji: '🍶', cat: 'Home', badge: null },
    { id: 12, title: 'Smart Fitness Band', brand: 'FitPulse', price: 1999, orig: 3999, rating: 4.2, count: 2760, emoji: '⌚', cat: 'Mobiles', badge: 'sale' }
  ];

  // ---------- Helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => '₹' + n.toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const imgFor = emoji => 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" fill="#e8f0fe"/><text x="100" y="100" font-size="84" text-anchor="middle" dominant-baseline="central">${emoji}</text></svg>`);
  const star = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  // ---------- State ----------
  let cart = store.get('shopeasy_cart', []);       // [{id, qty}]
  let wishlist = store.get('shopeasy_wish', []);
  let filter = { cat: 'all', q: '' };

  // ---------- Toasts ----------
  function toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = `<span class="toast-icon">${type === 'error' ? '⚠️' : type === 'warning' ? '❗' : '✅'}</span><span class="toast-message">${esc(msg)}</span><button class="toast-close" aria-label="Dismiss">×</button>`;
    $('#toasts').appendChild(el);
    const remove = () => el.remove();
    $('.toast-close', el).onclick = remove;
    setTimeout(remove, 3000);
  }

  // ---------- Product rendering ----------
  function cardHTML(p) {
    const off = Math.round((1 - p.price / p.orig) * 100);
    const full = Math.round(p.rating);
    const stars = Array.from({ length: 5 }, (_, i) => `<span style="opacity:${i < full ? 1 : .25}">${star}</span>`).join('');
    const badge = p.badge ? `<div class="product-badge"><span class="badge-${p.badge}">${p.badge === 'sale' ? off + '% OFF' : 'NEW'}</span></div>` : '';
    const wished = wishlist.includes(p.id) ? ' active' : '';
    return `<article class="product-card" data-id="${p.id}">
      <div class="product-image-wrapper">${badge}
        <img class="product-image" src="${imgFor(p.emoji)}" alt="${esc(p.title)}" loading="lazy">
        <div class="product-actions"><button class="action-btn wishlist${wished}" data-wish="${p.id}" aria-label="Wishlist">♥</button></div>
      </div>
      <div class="product-info">
        <span class="product-brand">${esc(p.brand)}</span>
        <h3 class="product-title">${esc(p.title)}</h3>
        <div class="product-rating"><div class="stars">${stars}</div><span class="rating-count">${p.rating} (${p.count.toLocaleString('en-IN')})</span></div>
        <div class="product-price"><span class="current-price">${money(p.price)}</span><span class="original-price">${money(p.orig)}</span><span class="discount">${off}% off</span></div>
        <button class="add-to-cart-btn" data-add="${p.id}">Add to Cart</button>
      </div></article>`;
  }

  function renderGrid() {
    const q = filter.q.toLowerCase();
    const list = PRODUCTS.filter(p =>
      (filter.cat === 'all' || p.cat === filter.cat) &&
      (!q || (p.title + ' ' + p.brand + ' ' + p.cat).toLowerCase().includes(q)));
    $('#gridTitle').textContent = filter.cat === 'all' ? (q ? `Results for "${filter.q}"` : 'All Products') : filter.cat;
    $('#productGrid').innerHTML = list.length ? list.map(cardHTML).join('') : '<p class="no-results">No products found. Try another search.</p>';
    $$('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.cat === filter.cat));
  }

  function renderFlash() {
    $('#flashTrack').innerHTML = PRODUCTS.filter(p => p.flash).map(cardHTML).join('');
  }

  function setFilter(cat, q = '', scroll = true) {
    filter = { cat, q };
    $('#searchCategory').value = cat;
    renderGrid();
    if (scroll) $('#products').scrollIntoView({ behavior: 'smooth' });
  }

  // ---------- Cart ----------
  const saveCart = () => store.set('shopeasy_cart', cart);

  function addToCart(id) {
    const item = cart.find(i => i.id === id);
    item ? item.qty++ : cart.push({ id, qty: 1 });
    saveCart(); renderCart();
    toast(PRODUCTS.find(p => p.id === id).title + ' added to cart');
  }

  function renderCart() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const badge = $('#cartBadge');
    badge.textContent = count;
    badge.style.display = count ? 'flex' : 'none';

    $('#cartEmpty').hidden = count > 0;
    $('#cartFooter').hidden = count === 0;
    $('#cartItems').innerHTML = cart.map(({ id, qty }) => {
      const p = PRODUCTS.find(x => x.id === id);
      return `<div class="cart-item">
        <div class="cart-item-image"><img src="${imgFor(p.emoji)}" alt=""></div>
        <div class="cart-item-details">
          <span class="cart-item-title">${esc(p.title)}</span>
          <span class="cart-item-price">${money(p.price * qty)}</span>
          <div class="cart-item-qty">
            <button class="qty-btn" data-dec="${id}" aria-label="Decrease">−</button>
            <span class="qty-value">${qty}</span>
            <button class="qty-btn" data-inc="${id}" aria-label="Increase">+</button>
          </div>
          <button class="cart-item-remove" data-rm="${id}" style="align-self:flex-start">Remove</button>
        </div></div>`;
    }).join('');

    const sub = cart.reduce((s, i) => s + PRODUCTS.find(p => p.id === i.id).price * i.qty, 0);
    const ship = sub === 0 || sub >= 499 ? 0 : 49;
    $('#sumSub').textContent = money(sub);
    $('#sumShip').textContent = ship ? money(ship) : 'FREE';
    $('#sumTotal').textContent = money(sub + ship);
  }

  function openCart(open) {
    $('#cartSidebar').classList.toggle('open', open);
    $('#cartOverlay').classList.toggle('visible', open);
  }

  // ---------- Timers ----------
  function tick() {
    const now = new Date(), end = new Date(now);
    end.setHours(23, 59, 59, 999);
    const s = Math.floor((end - now) / 1000);
    const v = { h: Math.floor(s / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    $$('[data-t]').forEach(el => el.textContent = String(v[el.dataset.t]).padStart(2, '0'));
  }

  // ---------- Banner carousel ----------
  function initBanner() {
    const slides = $$('.banner-slide'), dots = $('#bannerDots');
    let i = 0, timer;
    slides.forEach((_, n) => {
      const d = document.createElement('span');
      d.className = 'carousel-dot' + (n === 0 ? ' active' : '');
      d.onclick = () => { go(n); restart(); };
      dots.appendChild(d);
    });
    const go = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === i));
      $$('.carousel-dot').forEach((d, k) => d.classList.toggle('active', k === i));
    };
    const restart = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 4500); };
    restart();
  }

  // ---------- Auth modal ----------
  let signUp = false;
  function setAuthMode(on) {
    signUp = on;
    $('#authTitle').textContent = on ? 'Create Account' : 'Sign In';
    $('#authSubmit').textContent = on ? 'Sign Up' : 'Sign In';
    $('#nameGroup').hidden = !on;
    $('#authSwitch').innerHTML = on
      ? 'Already have an account? <a href="#" id="authToggle">Sign in</a>'
      : 'New here? <a href="#" id="authToggle">Create an account</a>';
  }
  const openAuth = open => { $('#authModal').hidden = !open; if (open) $('#authEmail').focus(); };

  // ---------- Init ----------
  function init() {
    $('#year').textContent = new Date().getFullYear();

    // categories: select, nav, grid
    $('#searchCategory').insertAdjacentHTML('beforeend', CATEGORIES.map(c => `<option>${c.name}</option>`).join(''));
    $('#navList').innerHTML = '<a href="#products" class="nav-link active" data-cat="all">All</a>' +
      CATEGORIES.map(c => `<a href="#products" class="nav-link" data-cat="${c.name}">${c.name}</a>`).join('');
    $('#categoryGrid').innerHTML = CATEGORIES.map(c =>
      `<div class="category-card" data-cat="${c.name}" tabindex="0"><div class="category-icon" style="font-size:26px">${c.icon}</div><span>${c.name}</span></div>`).join('');

    renderFlash(); renderGrid(); renderCart(); tick(); initBanner();
    setInterval(tick, 1000);

    // delegated clicks
    document.addEventListener('click', e => {
      const t = e.target;
      const add = t.closest('[data-add]'); if (add) return addToCart(+add.dataset.add);
      const wish = t.closest('[data-wish]');
      if (wish) {
        const id = +wish.dataset.wish;
        wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
        store.set('shopeasy_wish', wishlist);
        $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('active', wishlist.includes(id)));
        return toast(wishlist.includes(id) ? 'Added to wishlist' : 'Removed from wishlist', 'warning');
      }
      const inc = t.closest('[data-inc]'), dec = t.closest('[data-dec]'), rm = t.closest('[data-rm]');
      if (inc) cart.find(i => i.id === +inc.dataset.inc).qty++;
      if (dec) { const it = cart.find(i => i.id === +dec.dataset.dec); it.qty--; if (it.qty < 1) cart = cart.filter(i => i !== it); }
      if (rm) cart = cart.filter(i => i.id !== +rm.dataset.rm);
      if (inc || dec || rm) { saveCart(); return renderCart(); }

      const cat = t.closest('[data-cat]');
      if (cat) { e.preventDefault(); return setFilter(cat.dataset.cat); }
      if (t.id === 'authToggle') { e.preventDefault(); setAuthMode(!signUp); }
      if (t.id === 'topSignIn') { e.preventDefault(); openAuth(true); }
      if (!t.closest('.search-bar')) $('#suggestions').hidden = true;
    });

    $('#showAll').onclick = e => { e.preventDefault(); setFilter('all'); };

    // cart
    $('#cartBtn').onclick = () => openCart(true);
    $('#cartClose').onclick = $('#cartOverlay').onclick = $('#continueShop').onclick = () => openCart(false);
    $('#checkoutBtn').onclick = () => {
      cart = []; saveCart(); renderCart(); openCart(false);
      toast('Order placed! Thanks for shopping with ShopEasy 🎉');
    };

    // auth
    $('#accountBtn').onclick = () => openAuth(true);
    $('#authClose').onclick = () => openAuth(false);
    $('#authModal').onclick = e => { if (e.target.id === 'authModal') openAuth(false); };
    $('#authForm').onsubmit = e => {
      e.preventDefault();
      const name = signUp ? ($('#authName').value || 'there') : $('#authEmail').value.split('@')[0];
      openAuth(false); e.target.reset();
      toast(`Welcome, ${name}!`);
    };

    // search + suggestions
    const input = $('#searchInput'), box = $('#suggestions');
    input.oninput = () => {
      const q = input.value.trim().toLowerCase();
      const hits = q ? PRODUCTS.filter(p => p.title.toLowerCase().includes(q)).slice(0, 5) : [];
      box.hidden = !hits.length;
      box.innerHTML = hits.map(p => `<div class="search-suggestion-item">${esc(p.title)}</div>`).join('');
    };
    box.onclick = e => {
      const it = e.target.closest('.search-suggestion-item'); if (!it) return;
      input.value = it.textContent; box.hidden = true; setFilter($('#searchCategory').value, input.value);
    };
    $('#searchForm').onsubmit = e => { e.preventDefault(); box.hidden = true; setFilter($('#searchCategory').value, input.value.trim()); };
    $('#searchCategory').onchange = () => setFilter($('#searchCategory').value, input.value.trim(), false);

    // flash carousel buttons
    const track = $('#flashTrack');
    $('#prevBtn').onclick = () => track.scrollBy({ left: -480, behavior: 'smooth' });
    $('#nextBtn').onclick = () => track.scrollBy({ left: 480, behavior: 'smooth' });

    // newsletter
    $('#newsletterForm').onsubmit = e => { e.preventDefault(); e.target.reset(); toast('Subscribed! Watch your inbox for deals.'); };

    document.addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); openAuth(false); } });
  }

  init();
})();

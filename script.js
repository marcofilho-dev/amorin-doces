const WHATSAPP_NUMBER = '5581985100863';
const CART_STORAGE_KEY = 'amorin_cart_v1';
const NAME_STORAGE_KEY = 'amorin_customer_name_v1';

// =========================================================
// UTILITÁRIOS
// =========================================================
function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function safeReadStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora erros de armazenamento (ex.: navegação privada restrita)
  }
}

const cartToast = document.querySelector('#cart-toast');
let toastTimer;

function showToast(message) {
  if (!cartToast) return;
  cartToast.textContent = message;
  cartToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => cartToast.classList.remove('show'), 2400);
}

// =========================================================
// MENU MOBILE E VOLTAR AO TOPO (SCROLL UNIFICADO)
// =========================================================
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const backToTopBtn = document.querySelector('#back-to-top');

function closeMobileMenu() {
  if (!nav?.classList.contains('open')) return;
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Abrir menu');
}

menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
});

nav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

document.addEventListener('click', event => {
  if (!nav?.classList.contains('open')) return;
  if (!event.target.closest('.header')) {
    closeMobileMenu();
  }
});

let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(() => {
    closeMobileMenu();
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('show', window.scrollY > 400);
    }
    scrollTicking = false;
  });
}, { passive: true });

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =========================================================
// FILTRO DO CARDÁPIO
// =========================================================
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(btn => {
      const active = btn === button;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    productCards.forEach((card, index) => {
      const show = filter === 'todos' || card.dataset.category === filter;
      card.classList.toggle('hidden', !show);
      if (show) {
        card.classList.remove('is-filtering-in');
        void card.offsetWidth; // reinicia animação ao trocar de filtro
        card.style.setProperty('--stagger', `${Math.min(index, 6) * 45}ms`);
        card.classList.add('is-filtering-in');
      }
    });
  });
});

// =========================================================
// CHIPS DE SABOR NOS CARDS DO CARDÁPIO
// =========================================================
productCards.forEach(card => {
  const chips = card.querySelectorAll('.flavor-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(other => {
        const active = other === chip;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });
});

// =========================================================
// MONTADOR DE BOLO POR ENCOMENDA
// =========================================================
const cakeSizeBtns = document.querySelectorAll('.cake-size-btn');
const cakeMassaBtns = document.querySelectorAll('[data-cake-group="massa"] .flavor-chip');
const cakeFillingBtns = document.querySelectorAll('[data-cake-group="recheio"] .flavor-chip');
const cakeJamBtns = document.querySelectorAll('[data-cake-group="geleia"] .flavor-chip');
const cakeTopperInput = document.querySelector('#cake-topper');
const cakeDateInput = document.querySelector('#cake-date');
const cakeDateHintEl = document.querySelector('#cake-date-hint');
const cakeStageEl = document.querySelector('#cake-stage');
const cakeModelEl = document.querySelector('#cake-model');
const cakePreviewSizeEl = document.querySelector('#cake-preview-size');
const cakeFillingTopEl = document.querySelector('#cake-filling-top');
const cakeFillingBottomEl = document.querySelector('#cake-filling-bottom');
const legendMassaDotEl = document.querySelector('#legend-massa-dot');
const legendMassaTextEl = document.querySelector('#legend-massa-text');
const legendFillingDotEl = document.querySelector('#legend-filling-dot-1');
const legendFillingTextEl = document.querySelector('#legend-filling-text');
const legendJamRowEl = document.querySelector('#legend-jam-row');
const legendJamDotEl = document.querySelector('#legend-jam-dot');
const legendJamTextEl = document.querySelector('#legend-jam-text');
const fillingCounterEl = document.querySelector('#filling-counter');
const cakeSummaryTextEl = document.querySelector('#cake-summary-text');
const cakeSummaryPriceEl = document.querySelector('#cake-summary-price');
const cakeSummaryNoteEl = document.querySelector('#cake-summary-note');
const cakeWaBtn = document.querySelector('#cake-wa-btn');

const MASSA_STYLES = {
  'Chocolate': { bg: 'linear-gradient(180deg, #6c4333 0%, #4e2f23 100%)', dot: '#5b3729' },
  'Branca': { bg: 'linear-gradient(180deg, #f6e6be 0%, #e6cb91 100%)', dot: '#e9cf96' },
  'Red Velvet': { bg: 'linear-gradient(180deg, #b53f4d 0%, #8b2836 100%)', dot: '#9f3341' }
};

const FILLING_STYLES = {
  'Chocolate': { bg: 'linear-gradient(180deg, #4b2b20 0%, #321b13 100%)', dot: '#3e2319' },
  'Ninho': { bg: 'linear-gradient(180deg, #fffaf0 0%, #f1e4cc 100%)', dot: '#efe0c2' },
  'Beijinho': { bg: 'linear-gradient(180deg, #ffffff 0%, #f0eadc 100%)', dot: '#e9e2d0' },
  'Bem casado': { bg: 'linear-gradient(180deg, #f7ead7 0%, #6b412f 100%)', dot: '#a87d63' },
  'Doce de leite': { bg: 'linear-gradient(180deg, #d79c63 0%, #b5763f 100%)', dot: '#c68950' },
  'Ninho com Nutella': { bg: 'linear-gradient(180deg, #fdf3de 0%, #fdf3de 50%, #4a2a1d 50%, #361d13 100%)', dot: '#6e4735' },
  'Doce de leite com crocante': { bg: 'repeating-linear-gradient(45deg, #c88b50 0px, #c88b50 8px, #8c5627 8px, #8c5627 11px)', dot: '#b6783e' },
  'Ovomaltine': { bg: 'radial-gradient(circle at 20% 50%, #2d1810 2px, transparent 3px), radial-gradient(circle at 60% 45%, #2d1810 2px, transparent 3px), radial-gradient(circle at 85% 60%, #2d1810 1.5px, transparent 2.5px), linear-gradient(180deg, #684030 0%, #4a2a1e 100%)', dot: '#5a3527' },
  'Maracujá': { bg: 'linear-gradient(180deg, #f8d465 0%, #e5b232 100%)', dot: '#edc147' },
  'Tipo Ferrero': { bg: 'radial-gradient(circle at 25% 50%, #b88450 2px, transparent 3px), radial-gradient(circle at 70% 55%, #b88450 2px, transparent 3px), linear-gradient(180deg, #5d3624 0%, #3b2014 100%)', dot: '#4d2b1c' },
  'Laka': { bg: 'linear-gradient(180deg, #fff6df 0%, #eed7a1 100%)', dot: '#f3e1b4' },
  'Oreo': { bg: 'radial-gradient(circle at 18% 55%, #2b2626 2.5px, transparent 3.5px), radial-gradient(circle at 52% 45%, #2b2626 2px, transparent 3px), radial-gradient(circle at 80% 58%, #2b2626 2.5px, transparent 3.5px), linear-gradient(180deg, #fcfaf7 0%, #eae3d8 100%)', dot: '#cfc7be' }
};

const JAM_STYLES = {
  'Morango': { bg: 'linear-gradient(180deg, #e04657 0%, #b92638 100%)', dot: '#d03447' },
  'Frutas vermelhas': { bg: 'linear-gradient(180deg, #982b59 0%, #64173c 100%)', dot: '#802049' },
  'Doce de abacaxi': { bg: 'linear-gradient(180deg, #f5cf4f 0%, #d9a023 100%)', dot: '#e7b935' }
};

const cakeState = {
  size: 'P (aprox. 1,5 kg)',
  basePrice: 100,
  massa: 'Chocolate',
  fillings: [],
  jam: '',
  topper: false,
  date: ''
};

function getRecifeDateString(offsetDays = 0) {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Recife',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const baseParts = Object.fromEntries(formatter.formatToParts(new Date()).map(p => [p.type, p.value]));
    const utcDate = new Date(Date.UTC(Number(baseParts.year), Number(baseParts.month) - 1, Number(baseParts.day)));
    utcDate.setUTCDate(utcDate.getUTCDate() + offsetDays);
    const y = utcDate.getUTCFullYear();
    const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utcDate.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  } catch {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

function formatDateBR(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

const minCakeDate = getRecifeDateString(5);
if (cakeDateInput) {
  cakeDateInput.min = minCakeDate;
  if (cakeDateHintEl) {
    cakeDateHintEl.textContent = `A partir de ${formatDateBR(minCakeDate)}`;
  }
}

function hasExtraSelected() {
  const specialFilling = Array.from(cakeFillingBtns).some(
    btn => btn.classList.contains('active') && btn.dataset.extra === 'true'
  );
  const hasJam = Boolean(cakeState.jam);
  return specialFilling || hasJam || cakeState.topper;
}

function pulseElement(el, className = 'is-popping') {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function updateCakePreview(changedPart = '') {
  if (!cakeStageEl) return;

  const isLarge = cakeState.size.startsWith('M');
  cakeStageEl.dataset.size = isLarge ? 'M' : 'P';
  cakeStageEl.dataset.massa = cakeState.massa;
  cakeStageEl.dataset.jam = cakeState.jam;
  cakeStageEl.dataset.topper = String(cakeState.topper);

  if (cakePreviewSizeEl) {
    cakePreviewSizeEl.textContent = isLarge ? 'M • 2,5 kg' : 'P • 1,5 kg';
  }

  const massaStyle = MASSA_STYLES[cakeState.massa] || MASSA_STYLES['Chocolate'];
  cakeStageEl.style.setProperty('--cake-sponge-bg', massaStyle.bg);
  if (legendMassaDotEl) legendMassaDotEl.style.background = massaStyle.dot;
  if (legendMassaTextEl) legendMassaTextEl.textContent = `Massa: ${cakeState.massa}`;

  const [firstFilling, secondFilling] = cakeState.fillings;
  const bottomFlavor = firstFilling || '';
  const topFlavor = secondFilling || firstFilling || '';

  if (cakeFillingBottomEl) {
    if (bottomFlavor && FILLING_STYLES[bottomFlavor]) {
      cakeFillingBottomEl.dataset.empty = 'false';
      cakeFillingBottomEl.style.setProperty('--filling-bg', FILLING_STYLES[bottomFlavor].bg);
    } else {
      cakeFillingBottomEl.dataset.empty = 'true';
      cakeFillingBottomEl.style.removeProperty('--filling-bg');
    }
  }

  if (cakeFillingTopEl) {
    if (topFlavor && FILLING_STYLES[topFlavor]) {
      cakeFillingTopEl.dataset.empty = 'false';
      cakeFillingTopEl.style.setProperty('--filling-bg', FILLING_STYLES[topFlavor].bg);
    } else {
      cakeFillingTopEl.dataset.empty = 'true';
      cakeFillingTopEl.style.removeProperty('--filling-bg');
    }
  }

  if (legendFillingDotEl && legendFillingTextEl) {
    if (cakeState.fillings.length === 0) {
      legendFillingDotEl.style.background = '#e5d4cb';
      legendFillingTextEl.textContent = 'Recheios: escolha até 2';
    } else if (cakeState.fillings.length === 1) {
      legendFillingDotEl.style.background = FILLING_STYLES[firstFilling]?.dot || '#d7c3b8';
      legendFillingTextEl.textContent = `Recheio: ${firstFilling}`;
    } else {
      const c1 = FILLING_STYLES[firstFilling]?.dot || '#d7c3b8';
      const c2 = FILLING_STYLES[secondFilling]?.dot || '#d7c3b8';
      legendFillingDotEl.style.background = `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)`;
      legendFillingTextEl.textContent = `Recheios: ${firstFilling} + ${secondFilling}`;
    }
  }

  const jamStyle = cakeState.jam ? JAM_STYLES[cakeState.jam] : null;
  if (jamStyle) {
    cakeStageEl.style.setProperty('--cake-jam-bg', jamStyle.bg);
    if (legendJamRowEl) legendJamRowEl.hidden = false;
    if (legendJamDotEl) legendJamDotEl.style.background = jamStyle.dot;
    if (legendJamTextEl) legendJamTextEl.textContent = `Geleia: ${cakeState.jam}`;
  } else {
    if (legendJamRowEl) legendJamRowEl.hidden = true;
  }

  if (changedPart === 'size') {
    pulseElement(cakeModelEl, 'is-resizing');
  } else if (changedPart === 'massa') {
    cakeStageEl.querySelectorAll('.cake-sponge').forEach(el => pulseElement(el, 'is-popping'));
  } else if (changedPart === 'recheio') {
    pulseElement(cakeFillingTopEl, 'is-popping');
    pulseElement(cakeFillingBottomEl, 'is-popping');
    pulseElement(cakeStageEl, 'is-sparkling');
  } else if (changedPart === 'geleia' && cakeState.jam) {
    pulseElement(cakeStageEl, 'is-sparkling');
  } else if (changedPart === 'topper' && cakeState.topper) {
    pulseElement(cakeStageEl, 'is-sparkling');
  }
}

function updateCakeSummary(changedPart = '') {
  if (fillingCounterEl) {
    fillingCounterEl.textContent = `${cakeState.fillings.length}/2 selecionados`;
  }

  const formattedDate = formatDateBR(cakeState.date);
  const parts = [
    `Tamanho ${cakeState.size}`,
    `Massa: ${cakeState.massa}`,
    `Recheios: ${cakeState.fillings.length ? cakeState.fillings.join(' + ') : 'a escolher'}`
  ];

  if (cakeState.jam) parts.push(`Geleia: ${cakeState.jam}`);
  if (cakeState.topper) parts.push('Com topper');
  if (formattedDate) parts.push(`Para: ${formattedDate}`);

  if (cakeSummaryTextEl) cakeSummaryTextEl.textContent = parts.join(' • ');
  if (cakeSummaryPriceEl) cakeSummaryPriceEl.textContent = formatBRL(cakeState.basePrice);
  if (cakeSummaryNoteEl) {
    cakeSummaryNoteEl.textContent = hasExtraSelected() ? 'valor base + acréscimo' : 'valor base';
  }

  updateCakePreview(changedPart);

  if (cakeWaBtn) {
    const lines = [
      `Olá! Gostaria de encomendar um bolo da Amor'in Doces 😊`,
      ``,
      `*Tamanho:* ${cakeState.size}`,
      `*Massa:* ${cakeState.massa}`,
      `*Recheios:* ${cakeState.fillings.length ? cakeState.fillings.join(' e ') : '(a definir)'}`,
      `*Geleia artesanal:* ${cakeState.jam || 'Não'}`,
      `*Topper:* ${cakeState.topper ? 'Sim (vou enviar inspiração)' : 'Não'}`,
      `*Data desejada:* ${formattedDate || '(a definir)'}`
    ];
    cakeWaBtn.href = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(lines.join('\n'))}`;
  }
}

cakeSizeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    cakeSizeBtns.forEach(other => {
      const active = other === btn;
      other.classList.toggle('active', active);
      other.setAttribute('aria-pressed', String(active));
    });
    cakeState.size = btn.dataset.cakeSize || cakeState.size;
    cakeState.basePrice = Number.parseFloat(btn.dataset.cakePrice || '100');
    updateCakeSummary('size');
  });
});

cakeMassaBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    cakeMassaBtns.forEach(other => {
      const active = other === btn;
      other.classList.toggle('active', active);
      other.setAttribute('aria-pressed', String(active));
    });
    cakeState.massa = btn.dataset.value || 'Chocolate';
    updateCakeSummary('massa');
  });
});

cakeFillingBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.value;
    if (!value) return;

    const alreadySelected = cakeState.fillings.includes(value);
    if (alreadySelected) {
      cakeState.fillings = cakeState.fillings.filter(item => item !== value);
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    } else if (cakeState.fillings.length < 2) {
      cakeState.fillings.push(value);
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      showToast('Você pode escolher até 2 sabores de recheio.');
      return;
    }

    updateCakeSummary('recheio');
  });
});

cakeJamBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.value || '';
    const deselect = cakeState.jam === value;

    cakeJamBtns.forEach(other => {
      other.classList.remove('active');
      other.setAttribute('aria-pressed', 'false');
    });

    if (deselect) {
      cakeState.jam = '';
    } else {
      cakeState.jam = value;
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    }

    updateCakeSummary('geleia');
  });
});

cakeTopperInput?.addEventListener('change', () => {
  cakeState.topper = Boolean(cakeTopperInput.checked);
  updateCakeSummary('topper');
});

cakeDateInput?.addEventListener('change', () => {
  const value = cakeDateInput.value;
  if (value && value < minCakeDate) {
    cakeDateInput.value = '';
    cakeState.date = '';
    showToast(`Escolha uma data a partir de ${formatDateBR(minCakeDate)} (mín. 5 dias).`);
  } else {
    cakeState.date = value;
  }
  updateCakeSummary();
});

updateCakeSummary();

// =========================================================
// STATUS DE FUNCIONAMENTO (HORÁRIO DE RECIFE / PE)
// =========================================================
const hoursStatusEl = document.querySelector('#hours-status');

function updateHoursStatus() {
  if (!hoursStatusEl) return;

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Recife',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    const parts = Object.fromEntries(formatter.formatToParts(new Date()).map(p => [p.type, p.value]));
    const day = parts.weekday;
    const hour = Number.parseInt(parts.hour, 10);
    const openDays = ['Thu', 'Fri', 'Sat'];
    const isOpen = openDays.includes(day) && hour >= 15 && hour < 19;

    hoursStatusEl.hidden = false;
    hoursStatusEl.classList.toggle('open', isOpen);
    hoursStatusEl.classList.toggle('closed', !isOpen);
    hoursStatusEl.textContent = isOpen
      ? 'Aberto agora • até às 19h'
      : 'Fechado agora • atendemos Qui a Sáb, 15h às 19h';
  } catch {
    hoursStatusEl.hidden = true;
  }
}

updateHoursStatus();
setInterval(() => {
  if (!document.hidden) updateHoursStatus();
}, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateHoursStatus();
});

// =========================================================
// SACOLINHA / CARRINHO DE PEDIDOS (COM LOCALSTORAGE)
// =========================================================
let cart = safeReadStorage(CART_STORAGE_KEY, []);
if (!Array.isArray(cart)) cart = [];

const cartFab = document.querySelector('#cart-fab');
const cartDrawer = document.querySelector('#cart-drawer');
const cartOverlay = document.querySelector('#cart-overlay');
const cartClose = document.querySelector('#cart-close');
const cartClearBtn = document.querySelector('#cart-clear');
const cartItemsEl = document.querySelector('#cart-items');
const cartCountEl = document.querySelector('#cart-count');
const cartTotalEl = document.querySelector('#cart-total');
const cartSendBtn = document.querySelector('#cart-send');
const customerNameInput = document.querySelector('#customer-name');
const cartNotesInput = document.querySelector('#cart-notes');
const deliveryHintEl = document.querySelector('#delivery-hint');
const paymentHintEl = document.querySelector('#payment-hint');

if (customerNameInput) {
  const savedName = safeReadStorage(NAME_STORAGE_KEY, '');
  if (typeof savedName === 'string' && savedName) {
    customerNameInput.value = savedName;
  }
  customerNameInput.addEventListener('input', () => {
    safeWriteStorage(NAME_STORAGE_KEY, customerNameInput.value.trim());
  });
}

function saveCart() {
  safeWriteStorage(CART_STORAGE_KEY, cart);
}

function updateCheckoutHints() {
  const delivery = document.querySelector('input[name="delivery"]:checked')?.value;
  const payment = document.querySelector('input[name="payment"]:checked')?.value || '';
  if (deliveryHintEl) deliveryHintEl.hidden = delivery !== 'Uber Flash';
  if (paymentHintEl) paymentHintEl.hidden = !payment.includes('Cartão');
}

document.querySelectorAll('input[name="delivery"], input[name="payment"]').forEach(input => {
  input.addEventListener('change', updateCheckoutHints);
});
updateCheckoutHints();

function openCart() {
  cartDrawer?.classList.add('open');
  cartDrawer?.setAttribute('aria-hidden', 'false');
  cartFab?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('cart-open');
  if (cartOverlay) cartOverlay.hidden = false;
  cartClose?.focus();
}

function closeCart() {
  cartDrawer?.classList.remove('open');
  cartDrawer?.setAttribute('aria-hidden', 'true');
  cartFab?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('cart-open');
  if (cartOverlay) cartOverlay.hidden = true;
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && cartDrawer?.classList.contains('open')) {
    closeCart();
    cartFab?.focus();
  }
});

function addToCart(name, price, flavor) {
  const key = flavor ? `${name}::${flavor}` : name;
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ key, name, price, flavor: flavor || '', qty: 1 });
  }

  saveCart();
  renderCart();
  if (cartFab) {
    cartFab.classList.remove('bump');
    void cartFab.offsetWidth;
    cartFab.classList.add('bump');
  }
  showToast(flavor ? `${name} (${flavor}) adicionado!` : `${name} adicionado!`);
}

function changeQty(key, delta) {
  const index = cart.findIndex(item => item.key === key);
  if (index === -1) return;

  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (cartCountEl) cartCountEl.textContent = totalItems;
  if (cartTotalEl) cartTotalEl.textContent = formatBRL(totalPrice);
  if (cartClearBtn) cartClearBtn.hidden = cart.length === 0;
  if (!cartItemsEl) return;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Sua sacolinha ainda está vazia.<br>Escolha seus doces favoritos no cardápio.</p>';
    return;
  }

  cartItemsEl.innerHTML = '';
  cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const title = document.createElement('strong');
    title.textContent = item.name;
    info.appendChild(title);

    if (item.flavor) {
      const flavorEl = document.createElement('span');
      flavorEl.className = 'cart-item-flavor';
      flavorEl.textContent = `Sabor: ${item.flavor}`;
      info.appendChild(flavorEl);
    }

    const priceEl = document.createElement('span');
    priceEl.className = 'cart-item-price';
    priceEl.textContent = `${formatBRL(item.price)} cada • ${formatBRL(item.price * item.qty)}`;
    info.appendChild(priceEl);

    const qtyBox = document.createElement('div');
    qtyBox.className = 'cart-qty';

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', `Diminuir quantidade de ${item.name}`);
    minus.addEventListener('click', () => changeQty(item.key, -1));

    const qty = document.createElement('span');
    qty.textContent = item.qty;

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', `Aumentar quantidade de ${item.name}`);
    plus.addEventListener('click', () => changeQty(item.key, 1));

    qtyBox.append(minus, qty, plus);
    row.append(info, qtyBox);
    cartItemsEl.appendChild(row);
  });
}

// Botões "Adicionar ao pedido" dos cards do cardápio
productCards.forEach(card => {
  const btn = card.querySelector('.add-to-cart-btn');
  const title = card.dataset.name || card.querySelector('h3')?.textContent.trim();
  const price = Number.parseFloat(card.dataset.price || '0');

  if (!btn || !title || !price) return;

  btn.addEventListener('click', () => {
    const activeChip = card.querySelector('.flavor-chip.active');
    const flavor = activeChip ? activeChip.dataset.flavor || activeChip.textContent.trim() : '';
    addToCart(title, price, flavor);

    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = btn.textContent.trim();
    }
    btn.textContent = 'Adicionado ✓';
    btn.classList.add('is-added');
    clearTimeout(btn._addedTimer);
    btn._addedTimer = setTimeout(() => {
      btn.textContent = btn.dataset.originalLabel || 'Adicionar ao pedido';
      btn.classList.remove('is-added');
    }, 1200);
  });
});

cartFab?.addEventListener('click', openCart);
cartClose?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

cartClearBtn?.addEventListener('click', () => {
  cart = [];
  saveCart();
  renderCart();
  showToast('Sacolinha limpa.');
});

cartSendBtn?.addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Adicione pelo menos um item antes de finalizar.');
    return;
  }

  const name = customerNameInput?.value.trim() || '';
  if (!name) {
    customerNameInput?.focus();
    showToast('Por favor, informe seu nome para o pedido.');
    return;
  }

  const delivery = document.querySelector('input[name="delivery"]:checked')?.value || 'Retirada';
  const payment = document.querySelector('input[name="payment"]:checked')?.value || 'Pix';
  const notes = cartNotesInput?.value.trim() || '';
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const lines = [
    `Olá! Vim pelo site da Amor'in Doces e gostaria de fazer um pedido:`,
    ``,
    `*Cliente:* ${name}`,
    `*Recebimento:* ${delivery === 'Uber Flash' ? 'Uber Flash (por conta do cliente)' : 'Retirada (Av. Bom Jesus, Nº 40)'}`,
    `*Pagamento:* ${payment}`,
    ``,
    `*Itens do pedido:*`
  ];

  cart.forEach(item => {
    const flavorPart = item.flavor ? ` - ${item.flavor}` : '';
    lines.push(`• ${item.qty}x ${item.name}${flavorPart} (${formatBRL(item.price * item.qty)})`);
  });

  lines.push(``);
  lines.push(`*Total estimado:* ${formatBRL(totalPrice)}`);

  if (notes) {
    lines.push(`*Observações:* ${notes}`);
  }

  const url = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url, '_blank', 'noopener');
});

renderCart();

// =========================================================
// ANIMAÇÃO SUAVE AO ROLAR A PÁGINA (SCROLL REVEAL)
// =========================================================
const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll(
  '.section-head, .product-card, .size-card, .option-card, .cake-summary, .note-box, .step-card, .insta-card, .info-box'
);

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -12px 0px' }
  );

  revealTargets.forEach((el, index) => {
    el.classList.add('reveal');
    if (el.matches('.product-card, .option-card, .step-card, .size-card, .note-box, .info-box')) {
      const siblingIndex = Array.from(el.parentElement?.children || []).indexOf(el);
      el.style.setProperty('--reveal-delay', `${Math.min(Math.max(siblingIndex, 0), 5) * 55}ms`);
    } else if (index === 0) {
      el.style.setProperty('--reveal-delay', '0ms');
    }
    revealObserver.observe(el);
  });
}

// =========================================================
// ANO AUTOMÁTICO NO RODAPÉ
// =========================================================
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

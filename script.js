// =========================================================
// MENU MOBILE
// =========================================================
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
});

nav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Abrir menu');
  });
});
// Fecha o menu mobile ao rolar a página
window.addEventListener('scroll', () => {
  if (nav?.classList.contains('open')) {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Abrir menu');
  }
}, { passive: true });

// Fecha o menu mobile ao tocar fora dele
document.addEventListener('click', (event) => {
  if (!nav?.classList.contains('open')) return;
  const clickedInsideHeader = event.target.closest('.header');
  if (!clickedInsideHeader) {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Abrir menu');
  }
});
// Botão voltar ao topo
const backToTopBtn = document.querySelector('#back-to-top');

window.addEventListener('scroll', () => {
  if (!backToTopBtn) return;
  backToTopBtn.classList.toggle('show', window.scrollY > 400);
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
    productCards.forEach(card => {
      card.classList.toggle('hidden', !(filter === 'todos' || card.dataset.category === filter));
    });
  });
});

// =========================================================
// ILUSTRAÇÕES TEMPORÁRIAS (remover quando entrarem as fotos)
// =========================================================
const productIcons = [
  ['Mini Vulcão', '🍰'],
  ['Bombom de Brownie', '🍫'],
  ['Mini Bombons de Brownie', '🍬'],
  ['Torta Cookie', '🍪'],
  ['Torta de Limão', '🍋'],
  ['Fatia Bolo de Noiva', '🍰'],
  ['Mini Bolo de Noiva', '🎂'],
  ['Fatia de Pudim', '🍮'],
  ['Morango Cravejado', '🍓'],
  ['Dupla de Coxinha de Morango', '🍓'],
  ['Docinhos Variados', '🧁']
];

productCards.forEach(card => {
  const title = card.querySelector('h3')?.textContent.trim();
  const icon = productIcons.find(([name]) => name === title)?.[1] || '🍰';
  const media = card.querySelector('.product-media');
  if (media && !media.querySelector('.product-emoji')) {
    const emoji = document.createElement('span');
    emoji.className = 'product-emoji';
    emoji.setAttribute('aria-hidden', 'true');
    emoji.textContent = icon;
    media.appendChild(emoji);
  }
  const label = card.querySelector('.media-label');
  if (label) label.remove();
});

// =========================================================
// SACOLINHA / CARRINHO DE PEDIDOS
// =========================================================
const WHATSAPP_NUMBER = '5581985100863';
const cart = [];

const cartFab = document.querySelector('#cart-fab');
const cartDrawer = document.querySelector('#cart-drawer');
const cartOverlay = document.querySelector('#cart-overlay');
const cartClose = document.querySelector('#cart-close');
const cartItemsEl = document.querySelector('#cart-items');
const cartCountEl = document.querySelector('#cart-count');
const cartTotalEl = document.querySelector('#cart-total');
const cartSendBtn = document.querySelector('#cart-send');
const customerNameInput = document.querySelector('#customer-name');
const cartNotesInput = document.querySelector('#cart-notes');
const cartToast = document.querySelector('#cart-toast');

let toastTimer;

function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function parsePrice(text) {
  const cleaned = text.replace(/[^\d,]/g, '').replace(',', '.');
  return Number.parseFloat(cleaned) || 0;
}

function showToast(message) {
  if (!cartToast) return;
  cartToast.textContent = message;
  cartToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => cartToast.classList.remove('show'), 2200);
}

function openCart() {
  cartDrawer?.classList.add('open');
  cartDrawer?.setAttribute('aria-hidden', 'false');
  if (cartOverlay) cartOverlay.hidden = false;
}

function closeCart() {
  cartDrawer?.classList.remove('open');
  cartDrawer?.setAttribute('aria-hidden', 'true');
  if (cartOverlay) cartOverlay.hidden = true;
}

function addToCart(name, price, flavor) {
  const key = flavor ? `${name}::${flavor}` : name;
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ key, name, price, flavor: flavor || '', qty: 1 });
  }

  renderCart();
  showToast(flavor ? `${name} (${flavor}) adicionado!` : `${name} adicionado!`);
}

function changeQty(key, delta) {
  const index = cart.findIndex(item => item.key === key);
  if (index === -1) return;

  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (cartCountEl) cartCountEl.textContent = totalItems;
  if (cartTotalEl) cartTotalEl.textContent = formatBRL(totalPrice);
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

// Converte os botões dos cards do cardápio em "Adicionar à sacolinha"
productCards.forEach(card => {
  const btn = card.querySelector('.btn');
  const title = card.querySelector('h3')?.textContent.trim();
  const priceText = card.querySelector('.price-tag')?.textContent.trim() || '';
  const price = parsePrice(priceText);

  if (!btn || !title || !price) return;

  btn.removeAttribute('href');
  btn.removeAttribute('target');
  btn.removeAttribute('rel');
  btn.setAttribute('role', 'button');
  btn.textContent = 'Adicionar ao pedido';

  btn.addEventListener('click', event => {
    event.preventDefault();
    const flavorSelect = card.querySelector('.flavor-select');
    const flavor = flavorSelect ? flavorSelect.value : '';
    addToCart(title, price, flavor);
  });
});

cartFab?.addEventListener('click', openCart);
cartClose?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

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

// =========================================================
// ANO AUTOMÁTICO NO RODAPÉ
// =========================================================
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

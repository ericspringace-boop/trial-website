// Teduh Bakehouse — Simple Vanilla JS

const MENU_ITEMS = [
  {
    id: 'original-shio',
    name: 'Original Sea Salt Butter',
    category: 'salt-bread',
    price: 22000,
    badge: 'Best Seller',
    desc: 'Crispy butter-fried base, airy crumb, East Bali Kusamba sea salt.'
  },
  {
    id: 'truffle-shio',
    name: 'Truffle Honey Salt Bread',
    category: 'salt-bread',
    price: 28000,
    badge: 'Sweet & Savory',
    desc: 'Wildflower honey glaze, black truffle aroma, flaky sea salt.'
  },
  {
    id: 'garlic-shio',
    name: 'Roasted Garlic & Herb',
    category: 'salt-bread',
    price: 26000,
    badge: 'Savory',
    desc: 'Confit garlic butter, fresh parsley, toasted parmesan.'
  },
  {
    id: 'choco-shio',
    name: 'Tabanan Dark Choc Shio',
    category: 'salt-bread',
    price: 28000,
    badge: 'Local Cacao',
    desc: '70% Bali dark chocolate batons inside warm salted butter dough.'
  },
  {
    id: 'iced-oat-latte',
    name: 'Iced Oat White',
    category: 'coffee',
    price: 38000,
    badge: 'House Favorite',
    desc: 'Double Gayo espresso over creamy oat milk with caramel notes.'
  },
  {
    id: 'kopi-gula-aren',
    name: 'Es Kopi Teduh (Gula Aren)',
    category: 'coffee',
    price: 28000,
    badge: 'Local Classic',
    desc: 'Balanced espresso, organic Bali palm sugar, and silky fresh milk.'
  },
  {
    id: 'kintamani-v60',
    name: 'Kintamani V60 Pour-Over',
    category: 'coffee',
    price: 34000,
    badge: 'Single Origin',
    desc: 'Bright mandarin citrus, honeyed tea body. Served hot or iced.'
  },
  {
    id: 'espresso-tonic',
    name: 'Yuzu Espresso Tonic',
    category: 'coffee',
    price: 36000,
    badge: 'Refreshing',
    desc: 'Crisp tonic water, yuzu citrus, and a bright single-origin shot.'
  },
  {
    id: 'uji-matcha',
    name: 'Iced Uji Matcha Latte',
    category: 'non-coffee',
    price: 38000,
    badge: 'Ceremonial',
    desc: 'Whisked first-harvest Uji matcha with your choice of dairy or oat.'
  },
  {
    id: 'cascara-fizz',
    name: 'Bali Cascara & Calamansi',
    category: 'non-coffee',
    price: 30000,
    badge: 'Low Caffeine',
    desc: 'Sun-dried coffee cherry tea, sparkling soda, and local lime.'
  }
];

const SPACE_ZONES = {
  garden: {
    title: 'Shaded Frangipani Garden Courtyard',
    desc: 'Open-air teak wood tables under lush tropical canopy. Catch the morning Renon breeze while enjoying warm salt bread straight from the oven.',
    perks: [
      '✓ Pet-friendly outdoor patio',
      '✓ Natural morning & sore sunlight',
      '✓ Covered pergola for rainy days',
      '✓ Power outlets along garden wall'
    ],
    vibeTitle: 'Best for',
    vibeText: 'Slow weekend mornings, post-jog coffee from Lapangan Renon, and casual group hangouts.'
  },
  lounge: {
    title: 'Cool AC Work Lounge (WFC)',
    desc: 'Designed for deep focus without feeling sterile. Soft acoustic paneling, comfortable seating height, and reliable high-speed fiber Wi-Fi.',
    perks: [
      '✓ 100 Mbps symmetric Wi-Fi',
      '✓ Universal power outlet at every seat',
      '✓ Quiet, cool 23°C air-conditioned room',
      '✓ No time limit on weekday stays'
    ],
    vibeTitle: 'Best for',
    vibeText: 'Remote work days, study sessions, and focused laptop time with a bottomless pour-over.'
  },
  vinyl: {
    title: 'Vinyl & Slow Brew Bar',
    desc: 'Pull up a stool at our terrazzo brew bar or sink into the linen sofa corner while we spin warm jazz, bossa nova, and Indonesian indie vinyl.',
    perks: [
      '✓ Curated afternoon vinyl sets',
      '✓ Watch baristas hand-brew V60s',
      '✓ Cozy 2-seater & sofa corners',
      '✓ Board games & local art zines'
    ],
    vibeTitle: 'Best for',
    vibeText: 'Golden-hour catch-ups, solo reading with a book, and coffee nerds who love filter brews.'
  }
};

// State
const tray = new Map();
let activeCategory = 'all';

// Elements
const menuGrid = document.getElementById('menuGrid');
const filterTabs = document.querySelectorAll('.filter-tab');
const spaceTabs = document.querySelectorAll('.space-tab');
const spacePanel = document.getElementById('spacePanel');
const trayCount = document.getElementById('trayCount');
const trayDialog = document.getElementById('trayDialog');
const reserveDialog = document.getElementById('reserveDialog');
const trayItemsContainer = document.getElementById('trayItemsContainer');
const traySummary = document.getElementById('traySummary');
const trayTotal = document.getElementById('trayTotal');
const toastEl = document.getElementById('toast');

function formatIDR(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

// 1. Live Bali Time (WITA = UTC+8) Open/Closed & Next Bake Batch
function updateBaliStatus() {
  const now = new Date();
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
  const witaHours = (utcHours + 8) % 24;

  const statusPill = document.getElementById('liveStatusPill');
  const statusText = document.getElementById('liveStatusText');
  const nextBakeText = document.getElementById('nextBakeText');

  const isOpen = witaHours >= 7.5 && witaHours < 22;
  if (isOpen) {
    statusPill.classList.remove('is-closed');
    statusText.textContent = 'Open Now in Renon · Until 22:00 WITA';
  } else {
    statusPill.classList.add('is-closed');
    statusText.textContent = 'Closed Now · Opens 07:30 WITA';
  }

  const bakeHours = [8, 11, 15];
  const nextBatch = bakeHours.find((h) => h > witaHours);
  if (nextBatch) {
    const formatted = String(nextBatch).padStart(2, '0') + ':00 WITA';
    nextBakeText.innerHTML = `Next warm salt bread batch at <strong>${formatted}</strong>`;
  } else {
    nextBakeText.innerHTML = `Next warm batch tomorrow at <strong>08:00 WITA</strong>`;
  }

  document.querySelectorAll('.bake-slot').forEach((slot) => {
    const slotHour = Number(slot.dataset.hour);
    slot.classList.toggle('is-next', slotHour === nextBatch);
  });
}

// 2. Render Menu
function renderMenu() {
  const items =
    activeCategory === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  menuGrid.innerHTML = items
    .map(
      (item) => `
      <article class="menu-card">
        <div>
          <div class="menu-card-top">
            <h4>${item.name}</h4>
            <span class="menu-badge">${item.badge}</span>
          </div>
          <p>${item.desc}</p>
        </div>
        <div class="menu-card-footer">
          <span class="price">${formatIDR(item.price)}</span>
          <button type="button" class="btn btn-sm btn-outline add-item-btn" data-id="${item.id}">+ Add to Tray</button>
        </div>
      </article>
    `
    )
    .join('');
}

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeCategory = tab.dataset.category;
    filterTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderMenu();
  });
});

// 3. Space Zone Switcher
function renderSpaceZone(zoneKey) {
  const zone = SPACE_ZONES[zoneKey];
  if (!zone) return;

  spacePanel.innerHTML = `
    <div class="space-panel-grid">
      <div class="space-panel-copy">
        <h3>${zone.title}</h3>
        <p>${zone.desc}</p>
        <ul class="space-perks">
          ${zone.perks.map((perk) => `<li>${perk}</li>`).join('')}
        </ul>
      </div>
      <div class="space-vibe-card">
        <strong>${zone.vibeTitle}</strong>
        <p>${zone.vibeText}</p>
      </div>
    </div>
  `;
}

spaceTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    spaceTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderSpaceZone(tab.dataset.zone);
  });
});

// 4. Tray Logic
function addToTray(itemId) {
  const item = MENU_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return;

  const existing = tray.get(itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    tray.set(itemId, { ...item, qty: 1 });
  }

  updateTrayUI();
  showToast(`Added ${item.name} to tray`);
}

function updateTrayUI() {
  let totalCount = 0;
  let totalPrice = 0;
  tray.forEach((entry) => {
    totalCount += entry.qty;
    totalPrice += entry.price * entry.qty;
  });

  trayCount.textContent = String(totalCount);
  trayTotal.textContent = formatIDR(totalPrice);

  if (tray.size === 0) {
    trayItemsContainer.innerHTML = '<p style="color: var(--text-muted);">Your tray is empty. Add some warm salt bread or coffee from the menu!</p>';
    traySummary.hidden = true;
    return;
  }

  traySummary.hidden = false;
  trayItemsContainer.innerHTML = Array.from(tray.values())
    .map(
      (entry) => `
      <div class="tray-row">
        <div>
          <strong>${entry.name}</strong>
          <div style="font-size: 0.82rem; color: var(--text-muted);">${formatIDR(entry.price)}</div>
        </div>
        <div class="tray-qty-controls">
          <button type="button" class="qty-btn" data-qty-id="${entry.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
          <span>${entry.qty}</span>
          <button type="button" class="qty-btn" data-qty-id="${entry.id}" data-delta="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
    )
    .join('');
}

document.addEventListener('click', (event) => {
  const addBtn = event.target.closest('.add-item-btn');
  if (addBtn) {
    addToTray(addBtn.dataset.id);
    return;
  }

  const qtyBtn = event.target.closest('.qty-btn');
  if (qtyBtn) {
    const id = qtyBtn.dataset.qtyId;
    const delta = Number(qtyBtn.dataset.delta);
    const entry = tray.get(id);
    if (!entry) return;
    entry.qty += delta;
    if (entry.qty <= 0) {
      tray.delete(id);
    }
    updateTrayUI();
    return;
  }

  const closeBtn = event.target.closest('[data-close-dialog]');
  if (closeBtn) {
    const dialog = document.getElementById(closeBtn.dataset.closeDialog);
    if (dialog) dialog.close();
  }
});

// Close dialogs on backdrop click
[trayDialog, reserveDialog].forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
});

document.getElementById('openTrayBtn').addEventListener('click', () => {
  document.getElementById('traySuccessMsg').hidden = true;
  updateTrayUI();
  trayDialog.showModal();
});

// Reservation modal triggers
function openReserveModal() {
  document.getElementById('reserveSuccessMsg').hidden = true;
  document.getElementById('reserveForm').hidden = false;
  const dateInput = document.getElementById('resDate');
  if (!dateInput.value) {
    dateInput.valueAsDate = new Date();
  }
  reserveDialog.showModal();
}

['openReserveBtn', 'mobileReserveBtn', 'heroReserveBtn', 'visitReserveBtn'].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', openReserveModal);
});

// Forms
document.getElementById('trayOrderForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('orderName').value.trim();
  const orderType = document.getElementById('orderType').value;
  const successBox = document.getElementById('traySuccessMsg');

  successBox.innerHTML = `<strong>Pre-order received, ${name}!</strong><br>We’re prepping your ${orderType.toLowerCase()} order (${trayTotal.textContent}). See you at Teduh Renon!`;
  successBox.hidden = false;
  tray.clear();
  updateTrayUI();
  event.target.reset();
});

document.getElementById('reserveForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('resName').value.trim();
  const date = document.getElementById('resDate').value;
  const time = document.getElementById('resTime').value;
  const zone = document.getElementById('resZone').value;
  const successBox = document.getElementById('reserveSuccessMsg');

  successBox.innerHTML = `<strong>Table held for ${name}!</strong><br>${zone} on <strong>${date}</strong> at <strong>${time} WITA</strong>. If you’re running late, just ping us on WhatsApp.`;
  successBox.hidden = false;
  event.target.hidden = true;
  event.target.reset();
});

// Mobile Navigation Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileNav = document.getElementById('mobileNav');

mobileMenuBtn.addEventListener('click', () => {
  const isOpen = mobileNav.hidden;
  mobileNav.hidden = !isOpen;
  mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
});

mobileNav.querySelectorAll('a, button').forEach((el) => {
  el.addEventListener('click', () => {
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  });
});

// Init
document.getElementById('currentYear').textContent = String(new Date().getFullYear());
updateBaliStatus();
renderMenu();
renderSpaceZone('garden');
updateTrayUI();

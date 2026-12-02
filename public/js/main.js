// ── NAV ──
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
function closeMobile() { mobileMenu.classList.remove('open'); }

function scrollTo(sel) {
  document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });
}

// ── MENU ──
let allItems = [];

async function loadMenu() {
  try {
    const res = await fetch('/api/menu');
    allItems = await res.json();
    renderMenu('All');
  } catch (e) {
    document.getElementById('menuGrid').innerHTML =
      '<div class="menu-loading">Could not load menu. Is the server running?</div>';
  }
}

function renderMenu(cat) {
  const grid = document.getElementById('menuGrid');
  const items = cat === 'All' ? allItems : allItems.filter(i => i.category === cat);

  if (!items.length) {
    grid.innerHTML = '<div class="menu-loading">No items in this category yet.</div>';
    return;
  }

  grid.innerHTML = items.map(item => `
    <div class="menu-card fade-up">
      <div class="menu-card-top">
        <span class="menu-card-name">${item.name}</span>
        <span class="menu-price">₹${item.price}</span>
      </div>
      <p class="menu-desc">${item.description}</p>
      <div class="menu-tags">
        <span class="tag ${item.veg ? 'tag-veg' : 'tag-nonveg'}">${item.veg ? '🟢 Veg' : '🔴 Non-Veg'}</span>
        ${item.popular ? '<span class="tag tag-popular">⭐ Popular</span>' : ''}
        <span class="tag" style="background:var(--green-mist);color:var(--text-mid)">${item.category}</span>
      </div>
    </div>
  `).join('');

  observeFadeUps();
}

document.getElementById('menuFilters').addEventListener('click', e => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMenu(btn.dataset.cat);
});

// ── FADE UP OBSERVER ──
function observeFadeUps() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-up:not(.visible)').forEach(el => obs.observe(el));
}

// ── RESERVATION FORM ──
const resForm = document.getElementById('resForm');
const resMsg = document.getElementById('resMsg');

// set min date to today
const dateInput = resForm.querySelector('input[name="date"]');
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
}

resForm.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = document.getElementById('resSubmit');
  btn.textContent = 'Sending…';
  btn.disabled = true;

  const body = Object.fromEntries(new FormData(resForm));

  try {
    const res = await fetch('/api/reservation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (data.success) {
      resMsg.className = 'form-msg success';
      resMsg.textContent = '✅ ' + data.message;
      resForm.reset();
    } else {
      throw new Error(data.error);
    }
  } catch (err) {
    resMsg.className = 'form-msg error';
    resMsg.textContent = '❌ ' + (err.message || 'Something went wrong. Please try again.');
  } finally {
    btn.textContent = 'Confirm Reservation';
    btn.disabled = false;
  }
});

// ── CONTACT FORM ──
const contactForm = document.getElementById('contactForm');
const contactMsg = document.getElementById('contactMsg');

contactForm.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = contactForm.querySelector('button[type="submit"]');
  btn.textContent = 'Sending…';
  btn.disabled = true;

  const body = Object.fromEntries(new FormData(contactForm));

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (data.success) {
      contactMsg.className = 'form-msg success';
      contactMsg.textContent = '✅ ' + data.message;
      contactForm.reset();
    } else {
      throw new Error(data.error);
    }
  } catch (err) {
    contactMsg.className = 'form-msg error';
    contactMsg.textContent = '❌ ' + (err.message || 'Something went wrong. Please try again.');
  } finally {
    btn.textContent = 'Send Message';
    btn.disabled = false;
  }
});

// ── INIT ──
loadMenu();
observeFadeUps();

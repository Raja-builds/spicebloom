let TOKEN = null;

// ── LOGIN ──
document.getElementById('loginBtn').addEventListener('click', login);
document.getElementById('loginPass').addEventListener('keydown', e => { if (e.key === 'Enter') login(); });

async function login() {
  const pass = document.getElementById('loginPass').value;
  const err  = document.getElementById('loginErr');
  err.textContent = '';

  try {
    const res  = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pass })
    });
    const data = await res.json();

    if (data.success) {
      TOKEN = data.token;
      document.getElementById('loginScreen').style.display  = 'none';
      document.getElementById('dashboard').style.display    = 'flex';
      loadAll();
    } else {
      err.textContent = '❌ Wrong password. Try again.';
    }
  } catch {
    err.textContent = '❌ Server not reachable.';
  }
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  TOKEN = null;
  document.getElementById('dashboard').style.display   = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('loginPass').value = '';
});

// ── TABS ──
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const tab = item.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    document.getElementById('tab-' + tab).classList.add('active');
  });
});

// ── API HELPER ──
async function api(path, method = 'GET', body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', 'x-admin-token': TOKEN }
  };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(path, opts);
  return res.json();
}

// ── LOAD ALL ──
async function loadAll() {
  const [reservations, messages, menu] = await Promise.all([
    api('/api/admin/reservations'),
    api('/api/admin/messages'),
    api('/api/admin/menu')
  ]);
  renderOverview(reservations, messages);
  renderReservations(reservations);
  renderMessages(messages);
  renderMenu(menu);
  updateMsgBadge(messages);
  document.getElementById('overviewDate').textContent = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

// ── OVERVIEW ──
function renderOverview(reservations, messages) {
  document.getElementById('s-reservations').textContent = reservations.length;
  document.getElementById('s-pending').textContent     = reservations.filter(r => r.status === 'pending').length;
  document.getElementById('s-confirmed').textContent   = reservations.filter(r => r.status === 'confirmed').length;
  document.getElementById('s-messages').textContent    = messages.filter(m => !m.read).length;

  const recent = [...reservations].sort((a,b) => b.id - a.id).slice(0, 5);
  const el = document.getElementById('recentReservations');
  if (!recent.length) { el.innerHTML = '<div class="empty-state"><div class="es-icon">🪑</div><p>No reservations yet.</p></div>'; return; }
  el.innerHTML = `<table class="data-table">
    <thead><tr><th>Name</th><th>Date</th><th>Time</th><th>Guests</th><th>Status</th></tr></thead>
    <tbody>${recent.map(r => `<tr>
      <td>${r.name}</td>
      <td>${r.date}</td>
      <td>${r.time}</td>
      <td>${r.guests}</td>
      <td><span class="status-badge status-${r.status}">${r.status}</span></td>
    </tr>`).join('')}</tbody>
  </table>`;
}

// ── RESERVATIONS ──
let allReservations = [];

function renderReservations(data) {
  allReservations = data;
  applyResFilter();
}

document.getElementById('resFilter').addEventListener('change', applyResFilter);

function applyResFilter() {
  const f  = document.getElementById('resFilter').value;
  const rs = f === 'all' ? allReservations : allReservations.filter(r => r.status === f);
  const el = document.getElementById('reservationsTable');

  if (!rs.length) {
    el.innerHTML = '<div class="empty-state"><div class="es-icon">🪑</div><p>No reservations found.</p></div>';
    return;
  }

  el.innerHTML = `<table class="data-table">
    <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Date</th><th>Time</th><th>Guests</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${rs.map(r => `<tr>
      <td><strong>${r.name}</strong></td>
      <td>${r.email}</td>
      <td>${r.phone || '–'}</td>
      <td>${r.date}</td>
      <td>${r.time}</td>
      <td>${r.guests}</td>
      <td><span class="status-badge status-${r.status}">${r.status}</span></td>
      <td>
        ${r.status !== 'confirmed' ? `<button class="action-btn ab-confirm" onclick="setResStatus(${r.id},'confirmed')">✅ Confirm</button>` : ''}
        ${r.status !== 'cancelled' ? `<button class="action-btn ab-cancel" onclick="setResStatus(${r.id},'cancelled')">✗ Cancel</button>` : ''}
        <button class="action-btn ab-delete" onclick="deleteRes(${r.id})">🗑 Delete</button>
      </td>
    </tr>`).join('')}</tbody>
  </table>`;
}

async function setResStatus(id, status) {
  await api(`/api/admin/reservations/${id}`, 'PATCH', { status });
  loadAll();
}
async function deleteRes(id) {
  if (!confirm('Delete this reservation?')) return;
  await api(`/api/admin/reservations/${id}`, 'DELETE');
  loadAll();
}

// ── MENU ──
let allMenu = [];
let editingId = null;

function renderMenu(data) {
  allMenu = data;
  const el = document.getElementById('menuTable');

  if (!data.length) {
    el.innerHTML = '<div class="empty-state"><div class="es-icon">🍛</div><p>No menu items yet. Add one above.</p></div>';
    return;
  }

  el.innerHTML = `<table class="data-table">
    <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Type</th><th>Popular</th><th>Actions</th></tr></thead>
    <tbody>${data.map(i => `<tr>
      <td><strong>${i.name}</strong><br/><span style="font-size:0.78rem;color:#6b8c78">${i.description.substring(0,50)}…</span></td>
      <td>${i.category}</td>
      <td>₹${i.price}</td>
      <td>${i.veg ? '🟢 Veg' : '🔴 Non-Veg'}</td>
      <td>${i.popular ? '⭐ Yes' : '–'}</td>
      <td>
        <button class="action-btn ab-edit" onclick="editMenuItem(${i.id})">✏️ Edit</button>
        <button class="action-btn ab-delete" onclick="deleteMenuItem(${i.id})">🗑 Delete</button>
      </td>
    </tr>`).join('')}</tbody>
  </table>`;
}

document.getElementById('addMenuBtn').addEventListener('click', () => {
  editingId = null;
  clearMenuForm();
  document.getElementById('menuFormTitle').textContent = 'Add Menu Item';
  document.getElementById('menuFormCard').style.display = 'block';
});

document.getElementById('mfCancel').addEventListener('click', () => {
  document.getElementById('menuFormCard').style.display = 'none';
});

document.getElementById('mfSave').addEventListener('click', async () => {
  const name  = document.getElementById('mf-name').value.trim();
  const cat   = document.getElementById('mf-cat').value;
  const price = parseInt(document.getElementById('mf-price').value);
  const desc  = document.getElementById('mf-desc').value.trim();
  const veg   = document.getElementById('mf-veg').checked;
  const pop   = document.getElementById('mf-popular').checked;
  const msg   = document.getElementById('mfMsg');

  if (!name || !price || !desc) {
    msg.className = 'form-msg error'; msg.textContent = 'Please fill all required fields.'; return;
  }

  const payload = { name, category: cat, price, description: desc, veg, popular: pop };

  if (editingId) {
    await api(`/api/admin/menu/${editingId}`, 'PUT', payload);
  } else {
    await api('/api/admin/menu', 'POST', payload);
  }

  msg.className = 'form-msg success';
  msg.textContent = editingId ? '✅ Item updated!' : '✅ Item added!';
  clearMenuForm();
  editingId = null;
  setTimeout(() => { document.getElementById('menuFormCard').style.display = 'none'; }, 800);
  loadAll();
});

function editMenuItem(id) {
  const item = allMenu.find(i => i.id === id);
  if (!item) return;
  editingId = id;
  document.getElementById('mf-name').value    = item.name;
  document.getElementById('mf-cat').value     = item.category;
  document.getElementById('mf-price').value   = item.price;
  document.getElementById('mf-desc').value    = item.description;
  document.getElementById('mf-veg').checked   = item.veg;
  document.getElementById('mf-popular').checked = item.popular;
  document.getElementById('menuFormTitle').textContent = 'Edit Menu Item';
  document.getElementById('menuFormCard').style.display = 'block';
  document.getElementById('menuFormCard').scrollIntoView({ behavior: 'smooth' });
}

async function deleteMenuItem(id) {
  if (!confirm('Delete this menu item?')) return;
  await api(`/api/admin/menu/${id}`, 'DELETE');
  loadAll();
}

function clearMenuForm() {
  ['mf-name','mf-price','mf-desc'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('mf-veg').checked = false;
  document.getElementById('mf-popular').checked = false;
  document.getElementById('mfMsg').className = 'form-msg';
  document.getElementById('mfMsg').textContent = '';
}

// ── MESSAGES ──
function updateMsgBadge(messages) {
  const unread = messages.filter(m => !m.read).length;
  const badge  = document.getElementById('msgBadge');
  if (unread > 0) { badge.textContent = unread; badge.style.display = 'inline-block'; }
  else { badge.style.display = 'none'; }
}

function renderMessages(data) {
  const el = document.getElementById('messagesTable');
  if (!data.length) {
    el.innerHTML = '<div class="empty-state"><div class="es-icon">✉️</div><p>No messages yet.</p></div>';
    return;
  }
  const sorted = [...data].sort((a,b) => b.id - a.id);
  el.innerHTML = `<table class="data-table">
    <thead><tr><th>Name</th><th>Email</th><th>Message</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${sorted.map(m => `<tr style="${!m.read ? 'font-weight:500' : ''}">
      <td>${m.name}</td>
      <td>${m.email}</td>
      <td style="max-width:260px;white-space:pre-wrap;font-size:0.82rem">${m.message}</td>
      <td style="font-size:0.78rem;color:#6b8c78">${new Date(m.createdAt).toLocaleDateString('en-IN')}</td>
      <td><span class="status-badge ${m.read ? 'status-read' : 'status-unread'}">${m.read ? 'Read' : 'Unread'}</span></td>
      <td>
        ${!m.read ? `<button class="action-btn ab-read" onclick="markRead(${m.id})">✓ Mark Read</button>` : ''}
        <button class="action-btn ab-delete" onclick="deleteMsg(${m.id})">🗑 Delete</button>
      </td>
    </tr>`).join('')}</tbody>
  </table>`;
}

async function markRead(id) {
  await api(`/api/admin/messages/${id}/read`, 'PATCH');
  loadAll();
}
async function deleteMsg(id) {
  if (!confirm('Delete this message?')) return;
  await api(`/api/admin/messages/${id}`, 'DELETE');
  loadAll();
}

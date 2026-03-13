// Modern ZeroHunger IoT Prototype with Enhanced Functionality

// State Management
let donations = JSON.parse(localStorage.getItem('donations')) || [
  {id:'D101', food:'Rice and Curry', qty:'3 kg', type:'Cooked', expiry_min:60, status:'Assigned', loc:'Hostel Mess', donor:'Arjun', temp:27, assigned:'Raj Kumar', weight:3.2, gas:'Normal', freshness:'Safe'},
  {id:'D102', food:'Sandwiches', qty:'12 pcs', type:'Packaged', expiry_min:30, status:'Assigned', loc:'Apartment 3B', donor:'Priya', temp:24, assigned:'Meena Sharma', weight:1.5, gas:'Normal', freshness:'Safe'},
  {id:'D103', food:'Pasta', qty:'2 kg', type:'Cooked', expiry_min:10, status:'Awaiting Pickup', loc:'Hostel Block A', donor:'Sam', temp:26, assigned:null, weight:2.1, gas:'Normal', freshness:'Safe'},
];

let volunteers = [
  { id: 1, name: 'Raj Kumar', phone: '+91 98765 43210', location: 'Downtown Area', rating: 4.8, completedDeliveries: 45 },
  { id: 2, name: 'Meena Sharma', phone: '+91 87654 32109', location: 'North District', rating: 4.9, completedDeliveries: 52 },
  { id: 3, name: 'Arun Patel', phone: '+91 76543 21098', location: 'East Side', rating: 4.7, completedDeliveries: 38 },
  { id: 4, name: 'Priya Singh', phone: '+91 65432 10987', location: 'West Zone', rating: 4.6, completedDeliveries: 41 }
];
let currentUser = { name: 'User', role: 'donor' };
let theme = localStorage.getItem('theme') || 'light';

// DOM Elements
const screens = {
  login: document.getElementById('screen-login'),
  donor: document.getElementById('screen-donor'),
  ngo: document.getElementById('screen-ngo'),
  volunteer: document.getElementById('screen-volunteer'),
  admin: document.getElementById('screen-admin'),
};

const modalAdd = document.getElementById('modal-add');
const modalAssign = document.getElementById('modal-assign');
const themeToggle = document.getElementById('theme-toggle');
const toastContainer = document.getElementById('toast-container');

// Utility Functions
function saveToStorage() {
  localStorage.setItem('donations', JSON.stringify(donations));
  localStorage.setItem('theme', theme);
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}"></i>
    <span>${message}</span>
  `;
  toastContainer.appendChild(toast);
  lucide.createIcons(toast);

  setTimeout(() => {
    toast.style.animation = 'toastSlideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showScreen(name) {
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  screens[name].classList.add('active');
}

function setTheme(newTheme) {
  theme = newTheme;
  document.body.setAttribute('data-theme', theme);
  saveToStorage();
}

// Theme Toggle
themeToggle.addEventListener('click', () => {
  setTheme(theme === 'light' ? 'dark' : 'light');
});

// Initialize Theme
setTheme(theme);

// Login Handler
document.getElementById('btn-login').addEventListener('click', (e) => {
  e.preventDefault();
  const role = document.getElementById('role').value;
  const name = document.getElementById('email').value || 'User';

  // For volunteer role, set name to one of the available volunteers
  if (role === 'volunteer') {
    const volunteerNames = volunteers.map(v => v.name);
    currentUser = { name: volunteerNames[Math.floor(Math.random() * volunteerNames.length)], role };
    showToast(`Logged in as volunteer: ${currentUser.name}`, 'success');
  } else {
    currentUser = { name: name.split('@')[0] || name, role };
  }

  document.getElementById('donor-name').innerText = currentUser.name;

  if (role === 'donor') {
    renderDonor();
    showScreen('donor');
  } else if (role === 'ngo') {
    renderNGO();
    showScreen('ngo');
  } else if (role === 'volunteer') {
    renderVolunteer();
    showScreen('volunteer');
  } else {
    renderAdmin();
    showScreen('admin');
  }

  showToast(`Welcome back, ${currentUser.name}!`, 'success');
});

// Add Donation Modal
document.getElementById('btn-add').addEventListener('click', () => {
  modalAdd.classList.add('show');
});

document.getElementById('m-cancel').addEventListener('click', () => {
  modalAdd.classList.remove('show');
});

document.getElementById('m-submit').addEventListener('click', (e) => {
  e.preventDefault();
  const food = document.getElementById('m-food').value.trim();
  const qty = document.getElementById('m-qty').value.trim();
  const type = document.getElementById('m-type').value;
  const loc = document.getElementById('m-loc').value.trim();
  const exp = parseInt(document.getElementById('m-exp').value || '1');

  if (!food || !qty || !loc) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  const id = 'D' + Math.floor(100 + Math.random() * 900);
  const newDonation = {
    id,
    food,
    qty,
    type,
    expiry_min: exp * 60,
    status: 'Awaiting Pickup',
    loc,
    donor: currentUser.name,
    temp: 25 + Math.random() * 5,
    assigned: null,
    weight: parseFloat(qty.split(' ')[0]) || 1,
    gas: 'Normal',
    freshness: 'Safe'
  };

  donations.unshift(newDonation);
  saveToStorage();
  modalAdd.classList.remove('show');

  // Clear form
  document.querySelectorAll('#modal-add input, #modal-add select').forEach(el => el.value = '');

  renderDonor();
  renderNGO();
  renderAdmin();
  showToast('Donation added successfully!', 'success');
});

// Assign Volunteer Modal
let assignTargetId = null;

function openAssign(id) {
  assignTargetId = id;
  populateVolunteerSelect();
  document.getElementById('modal-assign').classList.add('show');
}

function populateVolunteerSelect() {
  const select = document.getElementById('assign-select');
  select.innerHTML = '<option value="">Select a volunteer</option>';
  volunteers.forEach(vol => {
    const option = document.createElement('option');
    option.value = vol.name;
    option.textContent = `${vol.name} (${vol.location}) - ⭐${vol.rating}`;
    select.appendChild(option);
  });
}

document.getElementById('assign-cancel').addEventListener('click', () => {
  document.getElementById('modal-assign').classList.remove('show');
});

document.getElementById('assign-confirm').addEventListener('click', () => {
  const v = document.getElementById('assign-select').value;
  if (assignTargetId) {
    const d = donations.find(x => x.id === assignTargetId);
    const volunteer = volunteers.find(vol => vol.name === v);
    if (d && volunteer) {
      d.assigned = v;
      d.status = 'Assigned to ' + v;
      saveToStorage();
      renderNGO();
      renderVolunteer();
      renderDonor();
      renderAdmin();
      showToast(`Assigned ${v} (${volunteer.phone}) to pickup ${d.id}`, 'success');
    }
  }
  document.getElementById('modal-assign').classList.remove('show');
});

// Rendering Functions
function renderDonor() {
  const container = document.getElementById('donor-list');
  container.innerHTML = '';

  donations.forEach(d => {
    const card = document.createElement('div');
    card.className = 'card-d ' + (d.expiry_min <= 0 ? 'border-bad' : (d.expiry_min < 30 ? 'border-exp' : 'border-safe'));

    const expiryText = d.expiry_min <= 0 ? 'Expired' :
      (d.expiry_min < 60 ? `${Math.max(1, Math.floor(d.expiry_min))} min left` : `${Math.ceil(d.expiry_min / 60)} hr left`);

    card.innerHTML = `
      <div class="card-row">
        <div>
          <div style="font-weight: 700;">${d.food}</div>
          <div class="muted" style="font-size: 13px;">${d.qty} • ${d.type}</div>
        </div>
        <div style="text-align: right;">
          <div class="${d.expiry_min <= 0 ? 'status-bad' : (d.expiry_min < 30 ? 'status-exp' : 'status-safe')}">
            ${expiryText}
          </div>
          <div class="muted" style="font-size: 12px;">${d.status}${d.assigned ? ' • Assigned to ' + d.assigned : ''}</div>
        </div>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px;">
        <div class="badge">${d.loc}</div>
        <div style="display: flex; gap: 8px;">
          <button class="btn outlined" onclick="simulatePickup('${d.id}')">
            <i data-lucide="play"></i> Simulate
          </button>
          <button class="btn primary" onclick="viewDetails('${d.id}')">
            <i data-lucide="eye"></i> Details
          </button>
        </div>
      </div>
    `;
    container.appendChild(card);
    lucide.createIcons(card);
  });
}

function renderNGO() {
  const container = document.getElementById('ngo-list');
  container.innerHTML = '';

  donations.forEach(d => {
    const row = document.createElement('div');
    row.className = 'card-d ' + (d.expiry_min <= 0 ? 'border-bad' : (d.expiry_min < 30 ? 'border-exp' : 'border-safe'));

    const expiryText = d.expiry_min <= 0 ? 'Expired ⚠' :
      (d.expiry_min < 60 ? `${d.expiry_min} min left ⚠` : `${Math.ceil(d.expiry_min / 60)} hrs left`);

    row.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-weight: 700;">${d.food}</div>
          <div class="muted" style="font-size: 13px;">${d.loc}</div>
        </div>
        <div style="text-align: right;">
          <div class="${d.expiry_min <= 0 ? 'status-bad' : 'status-safe'}">${expiryText}</div>
          <div class="muted" style="font-size: 12px;">${d.status}</div>
        </div>
      </div>
      <div style="display: flex; gap: 8px; margin-top: 12px;">
        <button class="btn primary" onclick="openAssign('${d.id}')">
          <i data-lucide="user-plus"></i> Assign
        </button>
        <button class="btn outlined" onclick="viewDetails('${d.id}')">
          <i data-lucide="eye"></i> View
        </button>
      </div>
    `;
    container.appendChild(row);
    lucide.createIcons(row);
  });
}

function renderVolunteer() {
  const container = document.getElementById('vol-list');
  container.innerHTML = '';

  // Get current volunteer's name
  const currentVolunteerName = currentUser.name;

  donations.filter(d => d.assigned === currentVolunteerName).forEach(d => {
    const card = document.createElement('div');
    card.className = 'card-d ' + (d.expiry_min <= 0 ? 'border-bad' : (d.expiry_min < 30 ? 'border-exp' : 'border-safe'));

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between;">
        <div>
          <div style="font-weight: 700;">${d.id} — ${d.food}</div>
          <div class="muted" style="font-size: 13px;">${d.loc} → NGO Center</div>
        </div>
        <div style="text-align: right;">
          <div class="${d.expiry_min <= 0 ? 'status-bad' : (d.expiry_min < 30 ? 'status-exp' : 'status-safe')}">
            ${d.expiry_min <= 0 ? 'Expired' : (d.expiry_min < 60 ? `${d.expiry_min} min` : `${Math.ceil(d.expiry_min / 60)} hr`)}
          </div>
          <div class="muted" style="font-size: 12px;">${d.status}</div>
        </div>
      </div>
      <div class="sensor">
        <div><i data-lucide="thermometer"></i> Temperature: ${d.temp.toFixed(1)}°C</div>
        <div><i data-lucide="scale"></i> Weight: ${d.weight.toFixed(1)} kg</div>
        <div><i data-lucide="wind"></i> Gas: ${d.gas}</div>
        <div><i data-lucide="shield-check"></i> Freshness: <span class="status-safe">${d.freshness} ✅</span></div>
      </div>
      <div style="display: flex; gap: 8px; margin-top: 12px;">
        <button class="btn outlined" onclick="confirmPickup('${d.id}')">
          <i data-lucide="check-circle"></i> Confirm Safe
        </button>
        <button class="btn primary" onclick="markDelivered('${d.id}')">
          <i data-lucide="truck"></i> Mark Delivered
        </button>
      </div>
    `;
    container.appendChild(card);
    lucide.createIcons(card);
  });

  // If no assigned deliveries, show a message
  if (!donations.some(d => d.assigned === currentVolunteerName)) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'card-d neumorphism';
    emptyCard.innerHTML = `
      <div style="text-align: center; padding: 20px;">
        <i data-lucide="package" style="width: 48px; height: 48px; color: var(--muted); margin-bottom: 12px;"></i>
        <div style="font-weight: 600; margin-bottom: 8px;">No Assigned Pickups</div>
        <div class="muted">You don't have any deliveries assigned yet. Check back later!</div>
      </div>
    `;
    container.appendChild(emptyCard);
    lucide.createIcons(emptyCard);
  }
}

function renderAdmin() {
  const table = document.getElementById('admin-table');
  table.innerHTML = '';

  // Add volunteer overview section
  const volunteerSection = document.createElement('div');
  volunteerSection.className = 'volunteer-overview';
  volunteerSection.innerHTML = `
    <h4 style="margin-bottom: 12px; color: var(--primary);">Volunteer Overview</h4>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 20px;">
      ${volunteers.map(v => `
        <div class="volunteer-card neumorphism" style="padding: 12px; border-radius: 8px;">
          <div style="font-weight: 600; margin-bottom: 4px;">${v.name}</div>
          <div class="muted" style="font-size: 12px;">📍 ${v.location}</div>
          <div class="muted" style="font-size: 12px;">📞 ${v.phone}</div>
          <div style="display: flex; justify-content: space-between; margin-top: 8px;">
            <span style="font-size: 12px;">⭐ ${v.rating}</span>
            <span style="font-size: 12px;">🚚 ${v.completedDeliveries} deliveries</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  table.appendChild(volunteerSection);

  donations.forEach(d => {
    const row = document.createElement('div');
    row.className = 'admin-row';
    row.innerHTML = `
      <div class="admin-col"><strong>${d.id}</strong><div class="muted">${d.food}</div></div>
      <div class="admin-col">${d.donor}</div>
      <div class="admin-col">${d.temp.toFixed(1)}°C</div>
      <div class="admin-col">${d.expiry_min <= 0 ? 'Expired' : (d.expiry_min < 60 ? `${d.expiry_min} min` : `${Math.ceil(d.expiry_min / 60)} hr`)}</div>
      <div class="admin-col">${d.assigned || '-'}</div>
      <div class="admin-col" style="flex: 0 0 80px; display: flex; gap: 4px;">
        <button class="btn outlined admin-btn" onclick="approve('${d.id}')" title="Approve">
          <i data-lucide="check"></i>
        </button>
        <button class="btn admin-btn" onclick="reject('${d.id}')" style="background: var(--danger); color: white;" title="Reject">
          <i data-lucide="x"></i>
        </button>
      </div>
    `;
    table.appendChild(row);
    lucide.createIcons(row);
  });

  // Stats
  document.getElementById('stat-total').innerText = donations.length;
  document.getElementById('stat-approved').innerText = donations.filter(d => d.status === 'Delivered Successfully' || d.status.includes('Approved')).length;
  document.getElementById('stat-expired').innerText = donations.filter(d => d.expiry_min <= 0).length;
  const safePct = Math.round(100 * (donations.filter(d => d.expiry_min > 0).length / donations.length));
  document.getElementById('stat-safepct').innerText = safePct + '%';
}

// Action Functions
function approve(id) {
  const d = donations.find(x => x.id === id);
  if (d) {
    d.status = 'Approved';
    saveToStorage();
    renderAdmin();
    renderDonor();
    showToast(`Donation ${id} approved!`, 'success');
  }
}

function reject(id) {
  const d = donations.find(x => x.id === id);
  if (d) {
    d.status = 'Rejected';
    saveToStorage();
    renderAdmin();
    renderDonor();
    showToast(`Donation ${id} rejected.`, 'error');
  }
}

function confirmPickup(id) {
  const d = donations.find(x => x.id === id);
  if (d) {
    d.status = 'In Progress';
    saveToStorage();
    renderVolunteer();
    renderAdmin();
    showToast(`Pickup confirmed for ${id}`, 'success');
  }
}

function markDelivered(id) {
  const d = donations.find(x => x.id === id);
  if (d) {
    d.status = 'Delivered Successfully';
    d.expiry_min = Math.max(0, d.expiry_min);
    saveToStorage();
    renderVolunteer();
    renderDonor();
    renderAdmin();
    showToast(`Donation ${id} delivered successfully!`, 'success');
  }
}

function simulatePickup(id) {
  const d = donations.find(x => x.id === id);
  if (d) {
    d.expiry_min = Math.max(0, d.expiry_min - 10);
    d.temp += Math.round((Math.random() - 0.5) * 4);
    d.weight += (Math.random() - 0.5) * 0.2;
    saveToStorage();
    renderDonor();
    renderNGO();
    showToast(`Simulation updated for ${id}`, 'success');
  }
}

function viewDetails(id) {
  const d = donations.find(x => x.id === id);
  if (d) {
    showToast(`Details: ${d.food} - ${d.qty} at ${d.loc}`, 'success');
  }
}

// Real-time Updates
setInterval(() => {
  donations.forEach(d => {
    d.expiry_min = Math.max(-1, d.expiry_min - 1);
    // Simulate sensor changes
    d.temp += (Math.random() - 0.5) * 0.1;
    d.weight += (Math.random() - 0.5) * 0.01;
  });
  saveToStorage();
  renderDonor();
  renderNGO();
  renderVolunteer();
  renderAdmin();
}, 10000); // Update every 10 seconds for demo

// Bottom Navigation Handlers
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const icon = btn.getAttribute('data-icon');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (icon === 'home') {
      // Switch to home screen based on role
      if (currentUser.role === 'donor') showScreen('donor');
      else if (currentUser.role === 'ngo') showScreen('ngo');
      else if (currentUser.role === 'volunteer') showScreen('volunteer');
      else showScreen('admin');
    } else if (icon === 'bell') {
      // Notifications - for now, just show a toast
      showToast('No new notifications.', 'success');
    } else if (icon === 'user') {
      // Profile - show user info and available volunteers if admin
      if (currentUser.role === 'admin') {
        const volunteerList = volunteers.map(v => `${v.name} (${v.location}) - ${v.completedDeliveries} deliveries`).join('\n');
        showToast(`Admin: ${currentUser.name}\nAvailable Volunteers:\n${volunteerList}`, 'success');
      } else {
        showToast(`Logged in as ${currentUser.name} (${currentUser.role})`, 'success');
      }
    }
  });
});

// Logout/Back Button
function addLogoutButton() {
  const headers = document.querySelectorAll('.header');
  headers.forEach(header => {
    if (!header.querySelector('.logout-btn')) {
      const logoutBtn = document.createElement('button');
      logoutBtn.className = 'btn outlined logout-btn';
      logoutBtn.innerHTML = '<i data-lucide="log-out"></i> Logout';
      logoutBtn.addEventListener('click', () => {
        showScreen('login');
        showToast('Logged out successfully.', 'success');
      });
      header.appendChild(logoutBtn);
      lucide.createIcons(logoutBtn);
    }
  });
}

// Initialize
renderDonor();
renderNGO();
renderVolunteer();
renderAdmin();
addLogoutButton();

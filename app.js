// ══════════════════════════════════════
//  AUTH
// ══════════════════════════════════════
const USERS = [
  { username: 'admin', password: '1234' }
];

function doLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');

  const match = USERS.find(u => u.username === username && u.password === password);

  if (match) {
    errEl.style.display = 'none';
    sessionStorage.setItem('loggedIn', 'true');
    showMainPage();
  } else {
    errEl.style.display = 'block';
  }
}

function doLogout() {
  sessionStorage.removeItem('loggedIn');
  document.getElementById('main-page').style.display  = 'none';
  document.getElementById('login-page').style.display = 'flex';
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
}

function togglePassword() {
  const input = document.getElementById('login-password');
  input.type  = input.type === 'password' ? 'text' : 'password';
}

function showMainPage() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('main-page').style.display  = 'block';
  updateSummary();
  renderList();
}

// Cek sesi saat halaman dibuka
window.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('loggedIn') === 'true') {
    showMainPage();
  }

  // Enter key di form login
  ['login-username', 'login-password'].forEach(id => {
    document.getElementById(id).addEventListener('keydown', e => {
      if (e.key === 'Enter') doLogin();
    });
  });
});

// ══════════════════════════════════════
//  TRANSAKSI
// ══════════════════════════════════════
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

function save() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function formatRupiah(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

function formatDate(iso) {
  const d    = new Date(iso);
  const date = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  return `${date}, ${time}`;
}

function updateSummary() {
  const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById('total-income').textContent  = formatRupiah(income);
  document.getElementById('total-expense').textContent = formatRupiah(expense);
  document.getElementById('balance').textContent       = formatRupiah(balance);
}

function renderList() {
  const list = document.getElementById('transaction-list');
  list.innerHTML = '';

  if (transactions.length === 0) {
    list.innerHTML = '<li class="empty-msg">Belum ada transaksi.</li>';
    return;
  }

  [...transactions].reverse().forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.innerHTML = `
      <div class="tx-left">
        <div class="tx-icon ${t.type}">${t.type === 'income' ? '💵' : '🛒'}</div>
        <div class="tx-info">
          <span class="tx-desc">${t.desc}</span>
          <span class="tx-date">${formatDate(t.date)}</span>
        </div>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'} ${formatRupiah(t.amount)}</span>
        <button class="delete-btn" onclick="deleteTransaction('${t.id}')" title="Hapus">✕</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function addTransaction() {
  const desc   = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const type   = document.querySelector('input[name="type"]:checked').value;

  if (!desc) {
    alert('Deskripsi tidak boleh kosong.');
    return;
  }
  if (!amount || amount <= 0) {
    alert('Masukkan jumlah yang valid.');
    return;
  }

  transactions.push({
    id: Date.now().toString(),
    desc,
    amount,
    type,
    date: new Date().toISOString()
  });

  save();
  updateSummary();
  renderList();

  document.getElementById('desc').value   = '';
  document.getElementById('amount').value = '';
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  updateSummary();
  renderList();
}

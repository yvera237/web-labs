/* ShopEasy — учебная имитация авторизации и поиска (данные хранятся в localStorage браузера) */
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
const money = n => n.toLocaleString('ru-RU') + ' ₽';

/* ---------- Пользователи и сессия ---------- */
function users() {
  let u = LS.get('se_users', null);
  if (!u) { // демо-пользователь для проверки
    u = [{ firstName: 'Иван', lastName: 'Иванов', email: 'demo@shopeasy.ru', phone: '+7 900 000-00-00', city: 'Казань', password: 'demo1234' }];
    LS.set('se_users', u);
  }
  return u;
}
const getSession = () => { const e = sessionStorage.getItem('se_session') || localStorage.getItem('se_session'); return e ? users().find(u => u.email === e) : null; };
function setSession(email, remember) {
  sessionStorage.removeItem('se_session'); localStorage.removeItem('se_session');
  (remember ? localStorage : sessionStorage).setItem('se_session', email);
}
function logout() { sessionStorage.removeItem('se_session'); localStorage.removeItem('se_session'); location.href = 'login.html'; }

/* ---------- Шапка: гость / пользователь, корзина ---------- */
function updateNav() {
  const u = getSession();
  document.querySelectorAll('[data-auth="guest"]').forEach(e => e.hidden = !!u);
  document.querySelectorAll('[data-auth="user"]').forEach(e => e.hidden = !u);
  const n = document.getElementById('navName'); if (n && u) n.textContent = u.firstName;
  const c = document.getElementById('cartCount'); if (c) c.textContent = LS.get('se_cart', 0);
}
function addToCart() { LS.set('se_cart', LS.get('se_cart', 0) + 1); updateNav(); }
document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', logout));

/* ---------- Вход ---------- */
const loginForm = document.getElementById('loginForm');
if (loginForm) loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const err = document.getElementById('loginError'); err.classList.add('d-none');
  loginForm.classList.add('was-validated');
  if (!loginForm.checkValidity()) return;
  const email = loginForm.email.value.trim().toLowerCase();
  const u = users().find(x => x.email === email && x.password === loginForm.password.value);
  if (!u) { err.classList.remove('d-none'); return; }
  setSession(u.email, loginForm.remember.checked);
  location.href = 'account.html';
});

/* ---------- Регистрация ---------- */
const regForm = document.getElementById('regForm');
if (regForm) {
  const checkPass = () => regForm.password2.setCustomValidity(regForm.password2.value === regForm.password.value ? '' : 'Пароли не совпадают');
  regForm.password.addEventListener('input', checkPass); regForm.password2.addEventListener('input', checkPass);
  regForm.addEventListener('submit', e => {
    e.preventDefault(); checkPass();
    const err = document.getElementById('regError'); err.classList.add('d-none');
    regForm.classList.add('was-validated');
    if (!regForm.checkValidity()) return;
    const email = regForm.email.value.trim().toLowerCase();
    if (users().some(x => x.email === email)) { err.classList.remove('d-none'); return; }
    const u = { firstName: regForm.firstName.value.trim(), lastName: regForm.lastName.value.trim(), email, phone: regForm.phone.value.trim(), city: regForm.city.value, password: regForm.password.value };
    LS.set('se_users', [...users(), u]); setSession(email, false);
    location.href = 'account.html';
  });
}

/* ---------- Личный кабинет ---------- */
const accountRoot = document.getElementById('accountRoot');
if (accountRoot) {
  const u = getSession();
  if (!u) location.replace('login.html');
  else {
    document.querySelectorAll('[data-user]').forEach(e => e.textContent = u[e.dataset.user] || '—');
    document.getElementById('fullName').textContent = u.firstName + ' ' + u.lastName;
    // на телефоне после выбора раздела закрываем боковое меню
    document.querySelectorAll('#sideMenu [data-bs-toggle="pill"]').forEach(b => b.addEventListener('click', () => { const o = bootstrap.Offcanvas.getInstance('#sideMenu'); if (o) o.hide(); }));
    const f = document.getElementById('profileForm');
    ['firstName', 'lastName', 'phone', 'city'].forEach(k => f[k].value = u[k] || '');
    f.email.value = u.email;
    f.addEventListener('submit', e => {
      e.preventDefault(); f.classList.add('was-validated');
      if (!f.checkValidity()) return;
      const all = users(); const i = all.findIndex(x => x.email === u.email);
      ['firstName', 'lastName', 'phone', 'city'].forEach(k => all[i][k] = f[k].value.trim());
      LS.set('se_users', all);
      document.getElementById('fullName').textContent = all[i].firstName + ' ' + all[i].lastName;
      document.getElementById('profileSaved').classList.remove('d-none'); updateNav();
    });
    const orders = [
      { id: 1042, date: '12.11.2026', status: 'Доставлен', cls: 'success', sum: 7990 },
      { id: 1051, date: '20.11.2026', status: 'В пути', cls: 'primary', sum: 54990 },
      { id: 1063, date: '28.11.2026', status: 'Обработка', cls: 'warning text-dark', sum: 4490 }
    ];
    const rows = orders.map(o => `<tr><td>№${o.id}</td><td class="d-none d-sm-table-cell">${o.date}</td><td><span class="badge text-bg-${o.cls}">${o.status}</span></td><td class="text-end text-nowrap">${money(o.sum)}</td></tr>`).join('');
    document.querySelectorAll('.orders-body').forEach(b => b.innerHTML = rows);
    document.getElementById('statOrders').textContent = orders.length;
    document.getElementById('statSum').textContent = money(orders.reduce((s, o) => s + o.sum, 0));
  }
}

/* ---------- Поиск с фильтрами ---------- */
const grid = document.getElementById('products');
if (grid) {
  const P = [
    { n: 'Беспроводные наушники', c: 'Аудио', p: 7990, s: true, r: 4.7, i: '🎧' },
    { n: 'Ноутбук 15"', c: 'Электроника', p: 54990, s: true, r: 4.8, i: '💻' },
    { n: 'Умная колонка', c: 'Аудио', p: 4490, s: true, r: 4.5, i: '🔊' },
    { n: 'Кофеварка', c: 'Дом', p: 12900, s: false, r: 4.6, i: '☕' },
    { n: 'Смартфон 6.1"', c: 'Электроника', p: 32990, s: true, r: 4.7, i: '📱' },
    { n: 'Смарт-часы', c: 'Электроника', p: 9990, s: true, r: 4.4, i: '⌚' },
    { n: 'Беспроводная мышь', c: 'Аксессуары', p: 1590, s: true, r: 4.3, i: '🖱️' },
    { n: 'Зарядное устройство 65 Вт', c: 'Аксессуары', p: 2290, s: true, r: 4.6, i: '🔌' },
    { n: 'Настольная лампа', c: 'Дом', p: 2790, s: false, r: 4.2, i: '💡' },
    { n: 'Робот-пылесос', c: 'Дом', p: 19990, s: true, r: 4.5, i: '🧹' },
    { n: 'Фотокамера', c: 'Электроника', p: 41990, s: true, r: 4.8, i: '📷' },
    { n: 'Портативная колонка', c: 'Аудио', p: 3990, s: true, r: 4.4, i: '🎵' }
  ];
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search); if (params.get('q')) $('q').value = params.get('q');
  function render() {
    const q = $('q').value.trim().toLowerCase();
    const cats = [...document.querySelectorAll('.f-cat:checked')].map(x => x.value);
    const min = parseFloat($('minPrice').value) || 0, max = parseFloat($('maxPrice').value) || Infinity;
    const rate = parseFloat($('minRating').value) || 0, stock = $('inStock').checked;
    let list = P.filter(x => x.n.toLowerCase().includes(q) && (!cats.length || cats.includes(x.c)) && x.p >= min && x.p <= max && x.r >= rate && (!stock || x.s));
    const sort = $('sort').value;
    if (sort === 'asc') list.sort((a, b) => a.p - b.p); else if (sort === 'desc') list.sort((a, b) => b.p - a.p);
    else if (sort === 'rating') list.sort((a, b) => b.r - a.r); else if (sort === 'name') list.sort((a, b) => a.n.localeCompare(b.n, 'ru'));
    $('resultCount').textContent = list.length;
    $('empty').classList.toggle('d-none', list.length > 0);
    grid.innerHTML = list.map(x => `
      <div class="col"><div class="card h-100 shadow-sm">
        <div class="thumb" aria-hidden="true">${x.i}</div>
        <div class="card-body d-flex flex-column">
          <span class="badge text-bg-light align-self-start mb-2">${x.c}</span>
          <h3 class="h6">${x.n}</h3>
          <p class="small text-secondary mb-2">★ ${x.r.toFixed(1)} · ${x.s ? '<span class="text-success">В наличии</span>' : '<span class="text-danger">Нет в наличии</span>'}</p>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <strong>${money(x.p)}</strong>
            <button class="btn btn-sm btn-warning" ${x.s ? '' : 'disabled'} onclick="addToCart()">В корзину</button>
          </div>
        </div></div></div>`).join('');
  }
  document.querySelectorAll('#searchForm input, #searchForm select').forEach(e => e.addEventListener('input', render));
  $('searchForm').addEventListener('submit', e => { e.preventDefault(); render(); });
  $('resetBtn').addEventListener('click', () => { $('searchForm').reset(); render(); });
  render();
}
updateNav();

(() => {
  const USERS_PATH = 'users.json';
  const ENABLE_PERSIST = true;

  
  const loginForm = document.getElementById('login-form');
  const inputUsername = document.getElementById('input-username');
  const inputPassword = document.getElementById('input-password');
  const errorMsg = document.getElementById('error-msg');
  const authCard = document.getElementById('auth-card');
  const dashboard = document.getElementById('dashboard');
  const userNameEl = document.getElementById('user-name');
  const userEmailEl = document.getElementById('user-email');
  const userAvatar = document.getElementById('user-avatar');
  const btnLogout = document.getElementById('btn-logout');
  const productGrid = document.getElementById('product-grid');
  const cartCountEl = document.getElementById('cart-count');

  let users = [];
  let cartCount = 0;
  let currentUser = null;

  async function loadUsers() {
    try {
      const res = await fetch(USERS_PATH, { cache: "no-store" });
      users = await res.json();
    } catch (e) {
      showError('Ошибка загрузки users.json. Используйте локальный сервер.');
      users = [];
    }
  }

  function showError(msg) {
    errorMsg.textContent = msg;
  }

  function authenticate(username, password) {
    const user = users.find(u => u.username === username);
    if (!user) return showError('Пользователь не найден.');
    if (user.password !== password) return showError('Неверный пароль.');
    return user;
  }

  function getInitials(name) {
    if (!name) return '?';
    const parts = name.split(' ');
    return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
  }

  function setLoggedIn(user) {
    currentUser = user;
    userNameEl.textContent = `Привет, ${user.name.split(' ')[0]}!`;
    userEmailEl.textContent = user.email;
    userAvatar.textContent = getInitials(user.name);
    authCard.classList.add('hidden');
    dashboard.classList.remove('hidden');
    if (ENABLE_PERSIST) localStorage.setItem('auth_user', user.username);
    renderProducts();
  }

  function logout() {
    authCard.classList.remove('hidden');
    dashboard.classList.add('hidden');
    if (ENABLE_PERSIST) localStorage.removeItem('auth_user');
    cartCount = 0;
    updateCart();
  }

  function updateCart() {
    cartCountEl.textContent = cartCount;
  }

  function renderProducts() {
    const products = [
      { name: "Розы", price: 4990, img: "https://i.pinimg.com/1200x/96/e3/1f/96e31fe5d968033b8489c0e9066e97b5.jpg" },
      { name: "Фиалки", price: 7990, img: "https://i.pinimg.com/1200x/53/3f/f3/533ff36f5cd4234c51ebe4923677b249.jpg" },
      { name: "Лаванда", price: 2000, img: "https://i.pinimg.com/736x/4a/a9/e8/4aa9e873b2a4449647cc568c614d95ac.jpg" },
      { name: "Лилии", price: 3990, img: "https://i.pinimg.com/736x/df/e9/9a/dfe99a18c9ebf2f72b794c9631993bef.jpg" },
      { name: "Тюльпаны", price: 6990, img: "https://i.pinimg.com/736x/d1/1e/ba/d11eba27ab677a8a922627296ed6cf33.jpg" }
    ];

    productGrid.innerHTML = '';
    products.forEach(prod => {
      const card = document.createElement('div');
      card.className = 'product';
      card.innerHTML = `
        <img src="${prod.img}" alt="${prod.name}">
        <h4>${prod.name}</h4>
        <p>${prod.price} ₸</p>
        <button class="btn buy-btn">Купить</button>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        cartCount++;
        updateCart();
        card.querySelector('.buy-btn').textContent = '✅ В корзине';
        card.querySelector('.buy-btn').disabled = true;
      });
      productGrid.appendChild(card);
    });
  }

 
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showError('');
    const user = authenticate(inputUsername.value.trim(), inputPassword.value);
    if (user) setLoggedIn(user);
  });
  btnLogout.addEventListener('click', logout);


  (async function init() {
    await loadUsers();
    if (ENABLE_PERSIST) {
      const saved = localStorage.getItem('auth_user');
      if (saved) {
        const user = users.find(u => u.username === saved);
        if (user) return setLoggedIn(user);
      }
    }
  })();
})();
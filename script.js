const products = [
  { id: 1, name: "iPhone 15 Pro", brand: "Apple", category: "هواتف", price: 999, tag: "الأكثر مبيعًا", image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=85" },
  { id: 2, name: "Galaxy S24 Ultra", brand: "Samsung", category: "هواتف", price: 1299, tag: "جديد", image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=85" },
  { id: 3, name: "MacBook Air M3", brand: "Apple", category: "حواسيب", price: 1099, tag: "مميز", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85" },
  { id: 4, name: "Dell XPS 13", brand: "Dell", category: "حواسيب", price: 1299, tag: "حصري", image: "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=900&q=85" },
  { id: 5, name: "AirPods Pro 2", brand: "Apple", category: "صوتيات", price: 249, tag: "الأكثر طلبًا", image: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f37?auto=format&fit=crop&w=900&q=85" },
  { id: 6, name: "WH-1000XM5", brand: "Sony", category: "صوتيات", price: 399, tag: "فاخرة", image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=85" },
  { id: 7, name: "Apple Watch Series 9", brand: "Apple", category: "أجهزة ذكية", price: 399, tag: "جديد", image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=900&q=85" },
  { id: 8, name: "MX Master 3S", brand: "Logitech", category: "أجهزة ذكية", price: 99, tag: "عرض", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=85" }
];

let cart = JSON.parse(localStorage.getItem("hona-cart") || "[]");
const grid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("backdrop");
const searchOverlay = document.getElementById("searchOverlay");

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function renderProducts(category = "الكل") {
  const filtered = category === "الكل" ? products : products.filter(product => product.category === category);
  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.brand} ${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <button class="quick-add" data-id="${product.id}" aria-label="أضف ${product.brand} ${product.name} للسلة">+</button>
      </div>
      <div class="product-info">
        <h3>${product.brand} · ${product.name}</h3>
        <strong>${formatPrice(product.price)}</strong>
        <span class="category">${product.category}</span>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("hona-cart", JSON.stringify(cart));
}

function addToCart(id) {
  const item = cart.find(entry => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  showToast();
}

function renderCart() {
  const container = document.getElementById("cartItems");
  document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (!cart.length) {
    container.innerHTML = '<p class="cart-empty">سلتك فارغة حاليًا</p>';
  } else {
    container.innerHTML = cart.map(entry => {
      const product = products.find(item => item.id === entry.id);
      return `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.brand} ${product.name}">
          <div>
            <h3>${product.brand} · ${product.name}</h3>
            <strong>${formatPrice(product.price)}</strong>
            <div class="qty">
              <button data-action="decrease" data-id="${product.id}" aria-label="تقليل الكمية">−</button>
              <span>${entry.quantity}</span>
              <button data-action="increase" data-id="${product.id}" aria-label="زيادة الكمية">+</button>
            </div>
          </div>
          <button class="remove-item" data-action="remove" data-id="${product.id}" aria-label="حذف">×</button>
        </div>`;
    }).join("");
  }
  const total = cart.reduce((sum, entry) => {
    const product = products.find(item => item.id === entry.id);
    return sum + product.price * entry.quantity;
  }, 0);
  document.getElementById("cartTotal").textContent = formatPrice(total);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  backdrop.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  backdrop.classList.remove("open");
}

function showToast() {
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("active", filter.dataset.category === button.dataset.category));
  renderProducts(button.dataset.category);
});

document.querySelectorAll(".category-card, .text-button").forEach(button => {
  button.addEventListener("click", () => {
    renderProducts(button.dataset.category);
    document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("active", filter.dataset.category === button.dataset.category));
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  });
});

grid.addEventListener("click", event => {
  const button = event.target.closest(".quick-add");
  if (button) addToCart(Number(button.dataset.id));
});

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  if (button.dataset.action === "increase") item.quantity += 1;
  if (button.dataset.action === "decrease") item.quantity -= 1;
  if (button.dataset.action === "remove" || item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  saveCart();
  renderCart();
});

document.getElementById("searchButton").addEventListener("click", () => {
  searchOverlay.classList.add("open");
  searchOverlay.setAttribute("aria-hidden", "false");
  document.getElementById("searchInput").focus();
});

document.getElementById("closeSearch").addEventListener("click", () => {
  searchOverlay.classList.remove("open");
  searchOverlay.setAttribute("aria-hidden", "true");
});

document.getElementById("searchInput").addEventListener("input", event => {
  const query = event.target.value.trim().toLowerCase();
  const results = document.getElementById("searchResults");
  if (!query) { results.innerHTML = ""; return; }
  const matches = products.filter(product => `${product.brand} ${product.name} ${product.category}`.toLowerCase().includes(query));
  results.innerHTML = matches.length ? matches.map(product => `
    <div class="search-result">
      <img src="${product.image}" alt="">
      <strong>${product.brand} · ${product.name}</strong>
      <span>${formatPrice(product.price)}</span>
    </div>`).join("") : '<p class="cart-empty">لا توجد نتائج</p>';
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    showToast();
    document.getElementById("toast").textContent = "سلتك فارغة";
    setTimeout(() => document.getElementById("toast").textContent = "تمت الإضافة للسلة", 1800);
    return;
  }
  document.getElementById("checkoutTotal").textContent = document.getElementById("cartTotal").textContent;
  const modal = document.getElementById("checkoutModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  closeCart();
});

document.getElementById("closeCheckout").addEventListener("click", () => {
  document.getElementById("checkoutModal").classList.remove("open");
  document.getElementById("checkoutModal").setAttribute("aria-hidden", "true");
});

document.getElementById("checkoutModal").addEventListener("click", event => {
  if (event.target === event.currentTarget) {
    event.currentTarget.classList.remove("open");
    event.currentTarget.setAttribute("aria-hidden", "true");
  }
});

document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const total = cart.reduce((sum, entry) => {
    const product = products.find(item => item.id === entry.id);
    return sum + product.price * entry.quantity;
  }, 0);
  const order = {
    number: `HN-${Date.now().toString().slice(-8)}`,
    customer: Object.fromEntries(data.entries()),
    items: cart,
    total,
    currency: "USD",
    payment: "الدفع عند الاستلام",
    createdAt: new Date().toISOString()
  };
  const orders = JSON.parse(localStorage.getItem("hona-orders") || "[]");
  orders.push(order);
  localStorage.setItem("hona-orders", JSON.stringify(orders));
  const toast = document.getElementById("toast");
  toast.textContent = `تم تأكيد الطلب ${order.number}`;
  toast.classList.add("show");
  cart = [];
  saveCart();
  renderCart();
  form.reset();
  document.getElementById("checkoutModal").classList.remove("open");
  document.getElementById("checkoutModal").setAttribute("aria-hidden", "true");
  setTimeout(() => {
    toast.classList.remove("show");
    toast.textContent = "تمت الإضافة للسلة";
  }, 1800);
});

document.querySelector(".announcement").textContent = "توصيل مجاني للطلبات فوق $150.00  |  الدفع عند الاستلام";
renderProducts();
renderCart();

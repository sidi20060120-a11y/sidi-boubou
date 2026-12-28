const products = [
  { id: 1, name: "Nike Air Force 1 '07", category: "أحذية", price: 115, tag: "الأكثر مبيعًا", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85" },
  { id: 2, name: "Adidas Ultraboost 22", category: "أحذية", price: 180, tag: "جديد", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85" },
  { id: 3, name: "Levi's 501 Original Jeans", category: "ملابس", price: 69, tag: "كلاسيكي", image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85" },
  { id: 4, name: "Ray-Ban Aviator Classic", category: "إكسسوارات", price: 163, tag: "مميز", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85" },
  { id: 5, name: "Fossil Townsman Watch", category: "إكسسوارات", price: 159, tag: "حصري", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85" },
  { id: 6, name: "Michael Kors Hamilton Tote", category: "إكسسوارات", price: 298, tag: "فاخر", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85" },
  { id: 7, name: "The North Face Nuptse Jacket", category: "ملابس", price: 280, tag: "موسم جديد", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85" },
  { id: 8, name: "Coach Tabby Shoulder Bag 26", category: "إكسسوارات", price: 295, tag: "مميز", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85" }
];

let cart = JSON.parse(localStorage.getItem("hona-cart") || "[]");
let activeCategory = "الكل";

const grid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("backdrop");
const searchOverlay = document.getElementById("searchOverlay");

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function renderProducts(category = "الكل") {
  activeCategory = category;
  const filtered = category === "الكل" ? products : products.filter(product => product.category === category);
  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <button class="quick-add" data-id="${product.id}" aria-label="أضف ${product.name} للسلة">+</button>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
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
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  if (!cart.length) {
    container.innerHTML = '<p class="cart-empty">سلتك فارغة حاليًا</p>';
  } else {
    container.innerHTML = cart.map(entry => {
      const product = products.find(item => item.id === entry.id);
      return `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}">
          <div>
            <h3>${product.name}</h3>
            <strong>${formatPrice(product.price)}</strong>
            <div class="qty">
              <button data-action="decrease" data-id="${product.id}" aria-label="تقليل الكمية">−</button>
              <span>${entry.quantity}</span>
              <button data-action="increase" data-id="${product.id}" aria-label="زيادة الكمية">+</button>
            </div>
          </div>
          <button class="remove-item" data-action="remove" data-id="${product.id}" aria-label="حذف">×</button>
        </div>
      `;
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
  document.querySelectorAll(".filter").forEach(filter => filter.classList.remove("active"));
  const matchingFilter = [...document.querySelectorAll(".filter")].find(filter => filter.dataset.category === button.dataset.category);
  if (matchingFilter) matchingFilter.classList.add("active");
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
  const query = event.target.value.trim();
  const results = document.getElementById("searchResults");
  if (!query) { results.innerHTML = ""; return; }
  const matches = products.filter(product => `${product.name} ${product.category}`.includes(query));
  results.innerHTML = matches.length ? matches.map(product => `
    <div class="search-result">
      <img src="${product.image}" alt="">
      <strong>${product.name}</strong>
      <span>${formatPrice(product.price)}</span>
    </div>
  `).join("") : '<p class="cart-empty">لا توجد نتائج</p>';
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
  const modal = document.getElementById("checkoutModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
});

document.getElementById("checkoutModal").addEventListener("click", event => {
  if (event.target === event.currentTarget) {
    event.currentTarget.classList.remove("open");
    event.currentTarget.setAttribute("aria-hidden", "true");
  }
});

document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventEvent();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const order = {
    number: `HN-${Date.now().toString().slice(-8)}`,
    customer: Object.fromEntries(data.entries()),
    items: cart,
    total: cart.reduce((sum, entry) => {
      const product = products.find(item => item.id === entry.id);
      return sum + product.price * entry.quantity;
    }, 0),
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
document.getElementById("cartTotal").textContent = formatPrice(0);
document.getElementById("checkoutTotal").textContent = formatPrice(0);

renderProducts();
renderCart();

const state = {
  products: [],
  cartItems: [],
  userName: localStorage.getItem("shopdesk.userName") || "",
};

const elements = {
  cartBadge: document.querySelector("#cart-badge"),
  cartCount: document.querySelector("#cart-count"),
  cartItems: document.querySelector("#cart-items"),
  cartSubtotal: document.querySelector("#cart-subtotal"),
  cartSummary: document.querySelector("#cart-summary"),
  customerForm: document.querySelector("#customer-form"),
  customerName: document.querySelector("#customer-name"),
  newProductButton: document.querySelector("#new-product-button"),
  notice: document.querySelector("#notice"),
  productCount: document.querySelector("#product-count"),
  productForm: document.querySelector("#product-form"),
  productFormTitle: document.querySelector("#product-form-title"),
  productGrid: document.querySelector("#product-grid"),
  productId: document.querySelector("#product-id"),
  productName: document.querySelector("#product-name"),
  productCategory: document.querySelector("#product-category"),
  productPrice: document.querySelector("#product-price"),
  productStock: document.querySelector("#product-stock"),
  productDescription: document.querySelector("#product-description"),
  productSearch: document.querySelector("#product-search"),
  resultCount: document.querySelector("#result-count"),
  saveProductButton: document.querySelector("#save-product-button"),
  stockCount: document.querySelector("#stock-count"),
};

let noticeTimeout;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function money(value) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);
}

function showNotice(message, isError = false) {
  clearTimeout(noticeTimeout);
  elements.notice.textContent = message;
  elements.notice.classList.toggle("error", isError);
  elements.notice.hidden = false;
  noticeTimeout = setTimeout(() => {
    elements.notice.hidden = true;
  }, 4500);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: options.body
      ? { "Content-Type": "application/json", ...options.headers }
      : options.headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status})`);
  }

  return response.status === 204 ? null : response.json();
}

function updateStats() {
  elements.productCount.textContent = state.products.length;
  elements.stockCount.textContent = state.products.reduce((total, product) => total + product.stock, 0);
  const cartQuantity = state.cartItems.reduce((total, item) => total + item.quantity, 0);
  elements.cartCount.textContent = cartQuantity;
  elements.cartBadge.textContent = cartQuantity;
}

function renderProducts() {
  const search = elements.productSearch.value.trim().toLowerCase();
  const products = state.products.filter((product) =>
    `${product.productName} ${product.category} ${product.description}`.toLowerCase().includes(search),
  );
  elements.resultCount.textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;

  if (!products.length) {
    elements.productGrid.innerHTML = `
      <div class="empty-state panel" style="grid-column: 1 / -1">
        <span class="empty-icon" aria-hidden="true">▦</span>
        <strong>${search ? "No matching products" : "Your catalog is ready"}</strong>
        <p>${search ? "Try another search term." : "Add your first product to get started."}</p>
      </div>`;
    return;
  }

  elements.productGrid.innerHTML = products.map((product) => {
    const id = escapeHtml(product._id);
    const name = escapeHtml(product.productName);
    const category = escapeHtml(product.category);
    const description = escapeHtml(product.description || "A great addition to your store");
    const stockText = product.stock === 1 ? "1 in stock" : `${product.stock} in stock`;
    return `
      <article class="product-card">
        <div class="product-art" aria-hidden="true"><span class="product-symbol">✳</span></div>
        <p class="product-category">${category}</p>
        <h3 class="product-name" title="${name}">${name}</h3>
        <p class="product-description" title="${description}">${description}</p>
        <div class="product-bottom">
          <div>
            <p class="product-price">${money(product.price)}</p>
            <p class="product-stock">${stockText}</p>
          </div>
          <div class="product-actions">
            <input class="quantity-input" type="number" min="1" max="${product.stock}" step="1" value="1" aria-label="Quantity for ${name}" ${product.stock < 1 ? "disabled" : ""}>
            <button class="add-cart-button" type="button" data-action="add-cart" data-id="${id}" aria-label="Add ${name} to cart" title="Add to cart" ${product.stock < 1 ? "disabled" : ""}>＋</button>
          </div>
        </div>
        <div class="product-manage">
          <button class="text-button" type="button" data-action="edit-product" data-id="${id}">Edit details</button>
          <button class="text-button" type="button" data-action="delete-product" data-id="${id}">Delete</button>
        </div>
      </article>`;
  }).join("");
}

function productIdFor(item) {
  return typeof item.productId === "object" ? item.productId._id : item.productId;
}

function renderCart() {
  const count = state.cartItems.reduce((total, item) => total + item.quantity, 0);
  elements.cartBadge.textContent = count;
  elements.cartCount.textContent = count;

  if (!state.userName) {
    elements.cartItems.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">♡</span>
        <strong>Who's shopping today?</strong>
        <p>Enter a username to view their saved cart.</p>
      </div>`;
    elements.cartSummary.hidden = true;
    return;
  }

  if (!state.cartItems.length) {
    elements.cartItems.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">♡</span>
        <strong>Nothing in the cart yet</strong>
        <p>Add something from the catalog to get started.</p>
      </div>`;
    elements.cartSummary.hidden = true;
    return;
  }

  let subtotal = 0;
  elements.cartItems.innerHTML = state.cartItems.map((item) => {
    const id = escapeHtml(item._id);
    const productId = productIdFor(item);
    const product = state.products.find((entry) => entry._id === productId);
    const name = escapeHtml(product?.productName || "Unavailable product");
    const price = product ? product.price : 0;
    subtotal += price * item.quantity;
    return `
      <article class="cart-item">
        <span class="cart-item-icon" aria-hidden="true">✳</span>
        <div>
          <p class="cart-item-name" title="${name}">${name}</p>
          <p class="cart-item-price">${money(price)} each</p>
        </div>
        <div class="cart-item-controls">
          <input class="cart-qty" type="number" min="1" step="1" value="${item.quantity}" data-action="update-cart" data-id="${id}" aria-label="Update quantity for ${name}">
          <button class="remove-item" type="button" data-action="remove-cart" data-id="${id}" aria-label="Remove ${name}" title="Remove item">×</button>
        </div>
      </article>`;
  }).join("");

  elements.cartSubtotal.textContent = money(subtotal);
  elements.cartSummary.hidden = false;
}

async function loadProducts() {
  state.products = await request("/api/products");
  updateStats();
  renderProducts();
  renderCart();
}

async function loadCart() {
  if (!state.userName) {
    state.cartItems = [];
    renderCart();
    updateStats();
    return;
  }

  state.cartItems = await request(`/api/cart/${encodeURIComponent(state.userName)}`);
  renderCart();
  updateStats();
}

function closeProductForm() {
  elements.productForm.reset();
  elements.productId.value = "";
  elements.productFormTitle.textContent = "Add a product";
  elements.saveProductButton.textContent = "Save product";
  elements.productForm.hidden = true;
}

function editProduct(product) {
  elements.productId.value = product._id;
  elements.productName.value = product.productName;
  elements.productCategory.value = product.category;
  elements.productPrice.value = product.price;
  elements.productStock.value = product.stock;
  elements.productDescription.value = product.description || "";
  elements.productFormTitle.textContent = "Edit product";
  elements.saveProductButton.textContent = "Save changes";
  elements.productForm.hidden = false;
  elements.productForm.scrollIntoView({ behavior: "smooth", block: "center" });
  elements.productName.focus();
}

elements.newProductButton.addEventListener("click", () => {
  closeProductForm();
  elements.productForm.hidden = false;
  elements.productForm.scrollIntoView({ behavior: "smooth", block: "center" });
  elements.productName.focus();
});

document.querySelector("#close-product-form").addEventListener("click", closeProductForm);
document.querySelector("#cancel-product-form").addEventListener("click", closeProductForm);
elements.productSearch.addEventListener("input", renderProducts);

elements.productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = elements.productId.value;
  const product = {
    productName: elements.productName.value.trim(),
    category: elements.productCategory.value.trim(),
    price: Number(elements.productPrice.value),
    stock: Number(elements.productStock.value),
    description: elements.productDescription.value.trim(),
  };

  elements.saveProductButton.disabled = true;
  try {
    await request(id ? `/api/products/${encodeURIComponent(id)}` : "/api/products", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(product),
    });
    closeProductForm();
    await loadProducts();
    showNotice(id ? "Product updated." : "Product added to your catalog.");
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    elements.saveProductButton.disabled = false;
  }
});

elements.productGrid.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const product = state.products.find((entry) => entry._id === button.dataset.id);
  if (!product) return;

  if (button.dataset.action === "edit-product") {
    editProduct(product);
    return;
  }

  if (button.dataset.action === "delete-product") {
    if (!window.confirm(`Delete "${product.productName}" from the catalog?`)) return;
    try {
      await request(`/api/products/${encodeURIComponent(product._id)}`, { method: "DELETE" });
      await loadProducts();
      showNotice("Product deleted.");
    } catch (error) {
      showNotice(error.message, true);
    }
    return;
  }

  if (button.dataset.action === "add-cart") {
    const userName = elements.customerName.value.trim();
    if (!userName) {
      elements.customerName.focus();
      showNotice("Enter a customer username before adding items to a cart.", true);
      return;
    }

    const quantity = Number(button.parentElement.querySelector(".quantity-input").value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
      showNotice("Choose a whole-number quantity within the available stock.", true);
      return;
    }

    try {
      state.userName = userName;
      localStorage.setItem("shopdesk.userName", userName);
      await request("/api/cart", {
        method: "POST",
        body: JSON.stringify({ userName, productId: product._id, quantity }),
      });
      await loadCart();
      showNotice(`${product.productName} added to ${userName}'s cart.`);
    } catch (error) {
      showNotice(error.message, true);
    }
  }
});

elements.customerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userName = elements.customerName.value.trim();
  if (!userName) {
    showNotice("Enter a username to view a cart.", true);
    return;
  }

  state.userName = userName;
  localStorage.setItem("shopdesk.userName", userName);
  try {
    await loadCart();
  } catch (error) {
    showNotice(error.message, true);
  }
});

elements.cartItems.addEventListener("change", async (event) => {
  const input = event.target.closest('input[data-action="update-cart"]');
  if (!input) return;

  const quantity = Number(input.value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    showNotice("Cart quantity must be a positive whole number.", true);
    await loadCart();
    return;
  }

  try {
    await request(`/api/cart/${encodeURIComponent(input.dataset.id)}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
    await loadCart();
    showNotice("Cart quantity updated.");
  } catch (error) {
    showNotice(error.message, true);
    await loadCart();
  }
});

elements.cartItems.addEventListener("click", async (event) => {
  const button = event.target.closest('button[data-action="remove-cart"]');
  if (!button) return;

  try {
    await request(`/api/cart/${encodeURIComponent(button.dataset.id)}`, { method: "DELETE" });
    await loadCart();
    showNotice("Item removed from cart.");
  } catch (error) {
    showNotice(error.message, true);
  }
});

async function initialize() {
  elements.customerName.value = state.userName;
  try {
    await loadProducts();
    await loadCart();
  } catch (error) {
    showNotice(`Couldn't load the store: ${error.message}`, true);
    elements.productGrid.innerHTML = `
      <div class="empty-state panel" style="grid-column: 1 / -1">
        <span class="empty-icon" aria-hidden="true">!</span>
        <strong>Store data is unavailable</strong>
        <p>Check that the API and MongoDB are running, then refresh this page.</p>
      </div>`;
  }
}

initialize();

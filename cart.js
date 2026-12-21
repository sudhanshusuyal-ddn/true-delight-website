const products = {
  "plain-tofu": {
    name: "Plain Tofu",
    size: "200 g",
    price: 120,
    image: "assets/plain-tofu.jpg"
  }
};

function readCart() {
  const cart = JSON.parse(localStorage.getItem("true-delight-cart") || "{}");
  if (!cart || typeof cart !== "object" || Array.isArray(cart)) {
    throw new Error("The saved cart data is invalid.");
  }
  return cart;
}

function saveCart(cart) {
  localStorage.setItem("true-delight-cart", JSON.stringify(cart));
}

function updateCartCount(cart) {
  const count = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  document.querySelectorAll(".cart-count").forEach((element) => {
    element.textContent = String(count);
  });
}

function renderCart() {
  const container = document.getElementById("cart-content");
  if (!container) return;

  const cart = readCart();
  container.replaceChildren();
  const entries = Object.entries(cart).filter(([id, quantity]) => products[id] && Number.isInteger(quantity) && quantity > 0);

  if (entries.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "Your cart is empty.";
    const shopLink = document.createElement("a");
    shopLink.className = "primary-button";
    shopLink.href = "index.html#shop";
    shopLink.textContent = "Browse products";
    container.append(emptyMessage, shopLink);
    updateCartCount({});
    return;
  }

  let total = 0;
  entries.forEach(([id, quantity]) => {
    const product = products[id];
    const itemTotal = product.price * quantity;
    total += itemTotal;

    const item = document.createElement("article");
    item.className = "cart-item";
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    const details = document.createElement("div");
    const title = document.createElement("h2");
    title.textContent = product.name;
    const description = document.createElement("p");
    description.textContent = product.size;
    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";
    quantityControl.setAttribute("aria-label", `${product.name} quantity`);
    const decreaseButton = document.createElement("button");
    decreaseButton.className = "quantity-step";
    decreaseButton.type = "button";
    decreaseButton.textContent = "−";
    decreaseButton.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    decreaseButton.addEventListener("click", () => {
      const currentCart = readCart();
      currentCart[id] -= 1;
      if (currentCart[id] <= 0) delete currentCart[id];
      saveCart(currentCart);
      renderCart();
    });
    const quantityValue = document.createElement("output");
    quantityValue.className = "quantity-value";
    quantityValue.setAttribute("aria-live", "polite");
    quantityValue.textContent = String(quantity);
    const increaseButton = document.createElement("button");
    increaseButton.className = "quantity-step";
    increaseButton.type = "button";
    increaseButton.textContent = "+";
    increaseButton.setAttribute("aria-label", `Increase ${product.name} quantity`);
    increaseButton.addEventListener("click", () => {
      const currentCart = readCart();
      currentCart[id] += 1;
      saveCart(currentCart);
      renderCart();
    });
    quantityControl.append(decreaseButton, quantityValue, increaseButton);
    const removeButton = document.createElement("button");
    removeButton.className = "cart-remove";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      const currentCart = readCart();
      delete currentCart[id];
      saveCart(currentCart);
      renderCart();
    });
    details.append(title, description, quantityControl, removeButton);

    const price = document.createElement("span");
    price.className = "cart-item-price";
    price.textContent = `₹${itemTotal}`;
    item.append(image, details, price);
    container.append(item);
  });

  const totalElement = document.createElement("p");
  totalElement.className = "cart-total";
  totalElement.textContent = `Total: ₹${total}`;
  container.append(totalElement);
  updateCartCount(cart);
}

document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.addToCart;
    if (!products[id]) throw new Error(`Unknown product: ${id}`);
    const cart = readCart();
    const selectedQuantity = button.dataset.quantitySource
      ? Number(document.getElementById(button.dataset.quantitySource)?.textContent)
      : 1;
    if (!Number.isInteger(selectedQuantity) || selectedQuantity < 1) {
      throw new Error("Product quantity must be a positive whole number.");
    }
    cart[id] = (Number.isInteger(cart[id]) && cart[id] > 0 ? cart[id] : 0) + selectedQuantity;
    saveCart(cart);
    updateCartCount(cart);
    button.textContent = `Added ${selectedQuantity} to cart`;
    button.setAttribute("aria-live", "polite");
  });
});

document.querySelectorAll(".quantity-control [data-quantity-change]").forEach((button) => {
  button.addEventListener("click", () => {
    const control = button.closest(".quantity-control");
    const value = control?.querySelector("[data-quantity-value]");
    if (!control || !value) throw new Error("Quantity control is missing its value.");
    const nextQuantity = Math.max(1, Number(value.textContent) + Number(button.dataset.quantityChange));
    value.textContent = String(nextQuantity);
    const decreaseButton = control.querySelector('[data-quantity-change="-1"]');
    if (decreaseButton) decreaseButton.disabled = nextQuantity === 1;
  });
});

updateCartCount(readCart());
renderCart();

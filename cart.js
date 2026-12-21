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
    description.textContent = `${product.size} · Quantity: ${quantity}`;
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
    details.append(title, description, removeButton);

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
    cart[id] = (Number.isInteger(cart[id]) && cart[id] > 0 ? cart[id] : 0) + 1;
    saveCart(cart);
    updateCartCount(cart);
    button.textContent = "Added to cart";
    button.setAttribute("aria-live", "polite");
  });
});

updateCartCount(readCart());
renderCart();

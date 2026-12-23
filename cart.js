const products = {
  "plain-tofu": {
    name: "Plain Tofu",
    size: "200 g",
    price: 120,
    image: "assets/plain-tofu.jpg"
  },
  "zeera-tofu": {
    name: "Zeera Tofu",
    size: "200 g",
    price: 130,
    image: "assets/zeera-tofu.jpg"
  },
  "veggie-tofu": {
    name: "Veggie Tofu",
    size: "200 g",
    price: 130,
    image: "assets/veggie-tofu.jpg"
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
    details.append(title, description, quantityControl);

    const price = document.createElement("span");
    price.className = "cart-item-price";
    price.textContent = `₹${itemTotal}`;
    item.append(image, details, price);
    container.append(item);
  });

  const totalElement = document.createElement("p");
  totalElement.className = "cart-total";
  totalElement.textContent = `Total: ₹${total}`;
  const proceedLink = document.createElement("a");
  proceedLink.className = "primary-button";
  proceedLink.href = "address.html";
  proceedLink.textContent = "Proceed to address";
  container.append(totalElement);
  container.append(proceedLink);
  updateCartCount(cart);
}


function renderCheckoutSummary() {
  const container = document.getElementById("checkout-order");
  if (!container) return;

  const cart = readCart();
  const entries = Object.entries(cart).filter(
    ([id, quantity]) =>
      products[id] && Number.isInteger(quantity) && quantity > 0
  );

  container.replaceChildren();

  if (entries.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Your cart is empty.";
    container.append(message);
    return;
  }

  let subtotal = 0;

  entries.forEach(([id, quantity]) => {
    const product = products[id];
    const itemTotal = product.price * quantity;
    subtotal += itemTotal;

    const row = document.createElement("div");
    row.className = "checkout-item";

    const name = document.createElement("span");
    name.textContent = `${product.name} × ${quantity}`;

    const price = document.createElement("strong");
    price.textContent = `₹${itemTotal}`;

    row.append(name, price);
    container.append(row);
  });

  // Coupon input
  const couponBox = document.createElement("div");
  couponBox.className = "coupon-box";

  const heading = document.createElement("h3");
  heading.textContent = "Have a coupon code?";

  const input = document.createElement("input");
  input.id = "coupon-code";
  input.placeholder = "Enter coupon code";
  input.value = localStorage.getItem("true-delight-coupon") || "";

  const applyButton = document.createElement("button");
  applyButton.type = "button";
  applyButton.textContent = "Apply Coupon";

  const message = document.createElement("p");
  message.id = "coupon-message";
  message.setAttribute("aria-live", "polite");

  couponBox.append(heading, input, applyButton, message);
  container.append(couponBox);

  const deliveryCharge = 40;

  function updateTotals() {
    const coupon = localStorage.getItem("true-delight-coupon");
    const discount = coupon === "TOFU20"
      ? Math.round(subtotal * 0.20 * 100) / 100
      : 0;

    const grandTotal = subtotal - discount + deliveryCharge;

    container.querySelectorAll(".cart-total").forEach(
      element => element.remove()
    );

    function addLine(label, amount, isDiscount = false) {
      const line = document.createElement("p");
      line.className = "cart-total";
      line.textContent = `${label}: ${isDiscount ? "-" : ""}₹${amount.toFixed(2)}`;
      container.append(line);
    }

    addLine("Subtotal", subtotal);
    addLine("Coupon Discount (20%)", discount, true);
    addLine("Delivery Charges", deliveryCharge);
    addLine("Grand Total", grandTotal);

    message.textContent = coupon === "TOFU20"
      ? "Coupon TOFU20 applied successfully!"
      : "";

    message.style.color = "green";
  }

  applyButton.addEventListener("click", () => {
    const code = input.value.trim().toUpperCase();

    if (code === "TOFU20") {
      localStorage.setItem("true-delight-coupon", code);
      updateTotals();
    } else {
      localStorage.removeItem("true-delight-coupon");
      message.textContent = "Invalid coupon code. Please try again.";
      message.style.color = "red";
      updateTotals();
      message.textContent = "Invalid coupon code. Please try again.";
      message.style.color = "red";
    }
  });

  updateTotals();
}

function renderPaymentDetails() {
  const addressContainer = document.getElementById("payment-address");
  if (addressContainer) {
    const savedAddress = localStorage.getItem("true-delight-address");
    if (!savedAddress) {
      addressContainer.textContent = "No delivery address saved.";
    } else {
      const address = JSON.parse(savedAddress);
      const lines = [
        address.fullName,
        address.phone,
        address.streetAddress,
        `${address.city}, ${address.state} ${address.postalCode}`
      ];
      addressContainer.textContent = lines.filter(Boolean).join("\n");
    }
  }

  const paymentButton = document.getElementById("razorpay-pay-button");
  paymentButton?.addEventListener("click", async () => {
    const status = document.getElementById("payment-status");
    const apiBase = String(window.TRUE_DELIGHT_API_BASE || "").replace(/\/+$/, "");
    if (!apiBase) {
      status.textContent = "Payment setup is incomplete. Connect the Vercel API endpoint before accepting payments.";
      status.hidden = false;
      return;
    }
    if (!apiBase.startsWith("https://")) {
      status.textContent = "The payment API must use a secure HTTPS address.";
      status.hidden = false;
      return;
    }

    const addressValue = localStorage.getItem("true-delight-address");
    if (!addressValue) {
      status.textContent = "Add a delivery address before continuing to payment.";
      status.hidden = false;
      return;
    }

    paymentButton.disabled = true;
    status.textContent = "Starting secure payment…";
    status.hidden = false;

    try {
      const address = JSON.parse(addressValue);
      const items = Object.entries(readCart()).map(([id, quantity]) => ({ id, quantity }));
      if (items.length === 0) throw new Error("Your cart is empty.");

      const orderResponse = await fetch(`${apiBase}/api/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
  items,
  address,
  couponCode: localStorage.getItem("true-delight-coupon") || ""
})
      });
      const orderData = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(orderData.error || "Could not start payment.");

      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = resolve;
          script.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
          document.head.append(script);
        });
      }

      const checkout = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "True Delight",
        description: "Fresh Plain Tofu",
        order_id: orderData.orderId,
        prefill: { name: address.fullName, contact: address.phone },
        theme: { color: "#17382c" },
        handler: async (paymentResponse) => {
          status.textContent = "Verifying your payment…";
          try {
            const verificationResponse = await fetch(`${apiBase}/api/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                items,
                orderId: paymentResponse.razorpay_order_id,
                paymentId: paymentResponse.razorpay_payment_id,
                signature: paymentResponse.razorpay_signature
              })
            });
            const verification = await verificationResponse.json();
            if (
  !verificationResponse.ok ||
  verification.verified !== true ||
  verification.saved !== true
) {
  throw new Error(verification.error || "Payment or order saving failed.");
}
              

            localStorage.setItem("true-delight-payment", JSON.stringify(verification));
            status.textContent = `Payment verified. Payment ID: ${verification.paymentId}`;
            paymentButton.textContent = "Payment complete";
          } catch (error) {
            status.textContent = `${error.message} Do not retry until you confirm the payment status with support.`;
          } finally {
            paymentButton.disabled = false;
          }
        },
        modal: {
          ondismiss: () => {
            status.textContent = "Payment was not completed.";
            paymentButton.disabled = false;
          }
        }
      });
      checkout.on("payment.failed", (failure) => {
        status.textContent = failure.error?.description || "Payment failed. Please try again.";
        paymentButton.disabled = false;
      });
      checkout.open();
      status.textContent = "Complete payment in the secure Razorpay window.";
    } catch (error) {
      status.textContent = error.message || "Unable to start payment. Please try again.";
      paymentButton.disabled = false;
    }
  });
}
function setupAddToCartButtons() {
  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      try {
        const id = button.dataset.addToCart;

        if (!products[id]) {
          throw new Error("Product not found");
        }

        const cart = readCart();
        cart[id] = (cart[id] || 0) + 1;

        saveCart(cart);
        updateCartCount(cart);

        button.textContent = "✓ Added";
      } catch (error) {
        console.error(error);
        alert("Could not add product to cart.");
      }
    });
  });
}

function setupAddressForm() {
  const form = document.getElementById("address-form");
  if (!form) return;

  const fields = [
    "fullName",
    "phone",
    "streetAddress",
    "city",
    "state",
    "postalCode"
  ];

  // Restore previously saved address
  const saved = localStorage.getItem("true-delight-address");

  if (saved) {
    try {
      const address = JSON.parse(saved);

      fields.forEach((field) => {
        const input = form.elements.namedItem(field);
        if (input) input.value = address[field] || "";
      });
    } catch (error) {
      console.error("Could not restore address:", error);
    }
  }

  // Save address and continue
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const address = {};

    fields.forEach((field) => {
      address[field] = String(
        form.elements.namedItem(field).value
      ).trim();
    });

    if (fields.some((field) => !address[field])) {
      alert("Please fill in all address fields.");
      return;
    }

    localStorage.setItem(
      "true-delight-address",
      JSON.stringify(address)
    );

    window.location.href = "payment.html";
  });
}

setupAddressForm();

setupAddToCartButtons();

updateCartCount(readCart());
renderCart();
renderCheckoutSummary();
renderPaymentDetails();
updateCartCount(readCart());
renderCart();
renderCheckoutSummary();
renderPaymentDetails();

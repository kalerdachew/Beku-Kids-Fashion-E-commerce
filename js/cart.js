
// Display prices in Ethiopian Birr
function formatPrice(price) {
    return Number(price).toLocaleString("en-ET") + " Br";
}

// Display all cart products
function displayCart() {
    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-cart-x display-1 text-muted"></i>
                <h4 class="mt-3">Your cart is empty!</h4>
                <p class="text-muted">
                    You haven't added any products yet.
                </p>
                <a href="shop.html" class="btn btn-primary">
                    Start Shopping
                </a>
            </div>
        `;

        updateCartTotals();
        updateCartCount();
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="row align-items-center border-bottom py-3">
            <div class="col-4 col-md-3">
                <img src="${item.image}"
                     alt="${item.name}"
                     class="img-fluid rounded"
                     style="height: 110px; width: 100%; object-fit: cover;">
            </div>

            <div class="col-8 col-md-9">
                <div class="d-flex justify-content-between">
                    <div>
                        <h6 class="fw-bold">${item.name}</h6>
                        <p class="text-muted mb-2">
                            ${formatPrice(item.price)}
                        </p>
                    </div>

                    <button class="btn btn-sm text-danger"
                            data-action="remove"
                            data-id="${item.id}"
                            aria-label="Remove ${item.name}">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>

                <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-sm btn-outline-secondary"
                            data-action="decrease"
                            data-id="${item.id}">
                        -
                    </button>

                    <span class="fw-bold">${item.quantity}</span>

                    <button class="btn btn-sm btn-outline-secondary"
                            data-action="increase"
                            data-id="${item.id}">
                        +
                    </button>

                    <strong class="ms-auto">
                        ${formatPrice(item.price * item.quantity)}
                    </strong>
                </div>
            </div>
        </div>
    `).join("");

    updateCartTotals();
    updateCartCount();
}

// Calculate subtotal and total
function updateCartTotals() {
    const subtotal = cart.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);

    // Delivery is currently free in this demo
    const delivery = 0;
    const total = subtotal + delivery;

    document.getElementById("cartSubtotal").textContent =
        formatPrice(subtotal);

    document.getElementById("deliveryFee").textContent =
        formatPrice(delivery);

    document.getElementById("cartTotal").textContent =
        formatPrice(total);

    const checkoutButton = document.getElementById("checkoutButton");

    if (checkoutButton) {
        checkoutButton.classList.toggle("disabled", cart.length === 0);
        checkoutButton.setAttribute(
            "aria-disabled",
            cart.length === 0 ? "true" : "false"
        );
        checkoutButton.style.pointerEvents =
            cart.length === 0 ? "none" : "auto";
    }
}

// Handle quantity and remove buttons
document.getElementById("cartItems").addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);
    const action = button.dataset.action;

    const product = cart.find(item => item.id === productId);

    if (!product) return;

    if (action === "increase") {
        product.quantity++;
    }

    if (action === "decrease") {
        product.quantity--;

        if (product.quantity <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
    }

    if (action === "remove") {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
    displayCart();
});

// Show cart when page loads
displayCart();

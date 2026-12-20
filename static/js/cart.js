
// ==========================================
// BECU KIDS FASHION
// CART PAGE JAVASCRIPT
// ==========================================


// ==========================================
// 1. PRICE FORMAT
// ==========================================

function formatPrice(price) {
    return Number(price).toLocaleString("en-ET", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " Br";
}


// ==========================================
// 2. DISPLAY CART
// ==========================================

function displayCart() {

    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">

                <div class="empty-cart-icon">
                    <i class="bi bi-cart-x"></i>
                </div>

                <h4
                    data-en="Your cart is empty!"
                    data-am="የግዢ ጋሪዎ ባዶ ነው!">
                    Your cart is empty!
                </h4>

                <p
                    data-en="You haven't added any products yet."
                    data-am="እስካሁን ምንም ምርት ወደ ጋሪዎ አልጨመሩም።">
                    You haven't added any products yet.
                </p>

                <a href="/shop/" class="empty-cart-btn">

                    <i class="bi bi-bag"></i>

                    <span
                        data-en="Start Shopping"
                        data-am="ግዢ ይጀምሩ">
                        Start Shopping
                    </span>

                </a>

            </div>
        `;

        updateCartTotals();

        if (typeof changeLanguage === "function") {
            changeLanguage();
        }

        return;
    }


    cartItems.innerHTML = cart.map(item => {

        const imageHTML = item.image
            ? `
                <img src="${item.image}"
                     alt="${item.name}"
                     class="cart-product-image">
              `
            : `
                <div class="cart-product-placeholder">
                    <i class="bi bi-image"></i>
                </div>
              `;

        return `

            <div class="cart-product">

                <!-- PRODUCT IMAGE -->
                <div>
                    ${imageHTML}
                </div>


                <!-- PRODUCT DETAILS -->
                <div class="cart-product-details">

                    <div class="cart-product-top">

                        <div>

                            <h4 class="cart-product-name">
                                ${item.name}
                            </h4>

                            <p class="cart-product-price">
                                ${formatPrice(item.price)}
                            </p>

                        </div>


                        <!-- REMOVE BUTTON -->
                        <button class="remove-item-btn"
                                type="button"
                                data-action="remove"
                                data-id="${item.id}"
                                aria-label="Remove product">

                            <i class="bi bi-trash"></i>

                        </button>

                    </div>


                    <div class="cart-product-bottom">

                        <!-- QUANTITY -->
                        <div class="quantity-control">

                            <button type="button"
                                    data-action="decrease"
                                    data-id="${item.id}"
                                    aria-label="Decrease quantity">
                                −
                            </button>

                            <span class="quantity-value">
                                ${item.quantity}
                            </span>

                            <button type="button"
                                    data-action="increase"
                                    data-id="${item.id}"
                                    aria-label="Increase quantity">
                                +
                            </button>

                        </div>


                        <!-- TOTAL PRICE -->
                        <strong class="cart-line-total">
                            ${formatPrice(item.price * item.quantity)}
                        </strong>

                    </div>

                </div>

            </div>

        `;

    }).join("");


    updateCartTotals();

    // Apply the currently selected language
    if (typeof changeLanguage === "function") {
        changeLanguage();
    }

}


// ==========================================
// 3. UPDATE ORDER TOTALS
// ==========================================

function updateCartTotals() {

    const subtotal = cart.reduce((total, item) => {

        return total +
            (Number(item.price) * Number(item.quantity));

    }, 0);


    // Delivery is currently free
    const delivery = 0;

    const total = subtotal + delivery;


    const subtotalElement =
        document.getElementById("cartSubtotal");

    const deliveryElement =
        document.getElementById("deliveryFee");

    const totalElement =
        document.getElementById("cartTotal");


    if (subtotalElement) {
        subtotalElement.textContent = formatPrice(subtotal);
    }

    if (deliveryElement) {
        deliveryElement.textContent = formatPrice(delivery);
    }

    if (totalElement) {
        totalElement.textContent = formatPrice(total);
    }


    // Enable or disable checkout
    const checkoutButton =
        document.getElementById("checkoutButton");

    if (checkoutButton) {

        const isEmpty = cart.length === 0;

        checkoutButton.classList.toggle("disabled", isEmpty);

        checkoutButton.setAttribute(
            "aria-disabled",
            String(isEmpty)
        );

        if (isEmpty) {
            checkoutButton.style.pointerEvents = "none";
        } else {
            checkoutButton.style.pointerEvents = "auto";
        }

    }


    updateCartCount();

}


// ==========================================
// 4. QUANTITY AND REMOVE EVENTS
// ==========================================

const cartItemsContainer =
    document.getElementById("cartItems");


if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const productId = Number(button.dataset.id);

        const action = button.dataset.action;

        const product = cart.find(
            item => Number(item.id) === productId
        );

        if (!product) return;


        // Increase quantity
        if (action === "increase") {

            product.quantity++;

        }


        // Decrease quantity
        if (action === "decrease") {

            product.quantity--;

            if (product.quantity <= 0) {

                cart = cart.filter(
                    item => Number(item.id) !== productId
                );

            }

        }


        // Remove product
        if (action === "remove") {

            cart = cart.filter(
                item => Number(item.id) !== productId
            );

        }


        // Save changes
        saveCart();

        // Refresh cart display
        displayCart();

    });

}


// ==========================================
// 5. UPDATE CART WHEN LANGUAGE CHANGES
// ==========================================

const cartLanguageButton =
    document.getElementById("languageToggle");

if (cartLanguageButton) {

    cartLanguageButton.addEventListener("click", function() {

        // The shared script changes the language first.
        // Re-render dynamic cart messages afterward.
        displayCart();

    });

}


// ==========================================
// 6. INITIALIZE CART
// ==========================================

displayCart();

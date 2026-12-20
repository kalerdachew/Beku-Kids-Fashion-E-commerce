
/* ==========================================
   BECU KIDS FASHION - CHECKOUT
   Django Database Integration
========================================== */

// Read cart from localStorage
const checkoutCart = JSON.parse(localStorage.getItem("becuCart")) || [];

// Delivery fee
const deliveryFee = 0;


// Format prices
function formatCheckoutPrice(price) {
    return Number(price).toLocaleString("en-ET", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " Br";
}


// Display checkout summary
function displayCheckoutSummary() {

    const checkoutItems = document.getElementById("checkoutItems");

    if (!checkoutItems) return;

    if (checkoutCart.length === 0) {
        checkoutItems.innerHTML = `
            <div class="text-center py-4">
                <i class="bi bi-cart-x fs-1 text-muted"></i>
                <p class="mt-2">Your cart is empty.</p>
                <a href="/shop/" class="btn btn-outline-primary">
                    Continue Shopping
                </a>
            </div>
        `;

        updateCheckoutTotals(0);
        return;
    }

    let subtotal = 0;

    checkoutItems.innerHTML = checkoutCart.map(item => {

        const price = Number(item.price);
        const quantity = Number(item.quantity);
        const itemSubtotal = price * quantity;

        subtotal += itemSubtotal;

        return `
            <div class="checkout-product d-flex align-items-center gap-3 mb-3">

                <img
                    src="${item.image || ''}"
                    alt="${item.name}"
                    style="width:65px;height:65px;object-fit:cover;border-radius:10px;"
                >

                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.name}</h6>
                    <small class="text-muted">
                        Quantity: ${quantity}
                    </small>
                </div>

                <strong>
                    ${formatCheckoutPrice(itemSubtotal)}
                </strong>

            </div>
        `;
    }).join("");

    updateCheckoutTotals(subtotal);
}


// Update totals
function updateCheckoutTotals(subtotal) {

    const total = subtotal + deliveryFee;

    document.getElementById("checkoutSubtotal").textContent =
        formatCheckoutPrice(subtotal);

    document.getElementById("checkoutDelivery").textContent =
        formatCheckoutPrice(deliveryFee);

    document.getElementById("checkoutTotal").textContent =
        formatCheckoutPrice(total);
}


// Get Django CSRF token
function getCSRFToken() {

    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("csrftoken="));

    return cookie ? cookie.split("=")[1] : "";
}


// Submit checkout form
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (checkoutCart.length === 0) {
            alert("Your cart is empty. Please add products first.");
            return;
        }

        const customerName =
            document.getElementById("customerName").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const customerCity =
            document.getElementById("customerCity").value.trim();

        const customerArea =
            document.getElementById("customerArea").value.trim();

        const customerAddress =
            document.getElementById("customerAddress").value.trim();

        const paymentMethod =
            document.querySelector('input[name="paymentMethod"]:checked');

        if (!paymentMethod) {
            alert("Please select a payment method.");
            return;
        }

        // Send product IDs and quantities.
        // Django will calculate the real prices from the database.
        const orderData = {

            customer_name: customerName,
            customer_phone: customerPhone,
            city: customerCity,
            area: customerArea,
            address: customerAddress,

            payment_method: paymentMethod.value,

            items: checkoutCart.map(item => ({
                product_id: item.id,
                quantity: Number(item.quantity)
            }))
        };

        const submitButton = checkoutForm.querySelector(
            'button[type="submit"]'
        );

        const originalButtonText = submitButton
            ? submitButton.textContent
            : "";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Processing Order...";
        }

        try {

            const response = await fetch(
                checkoutForm.dataset.orderUrl,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": getCSRFToken()
                    },

                    body: JSON.stringify(orderData)
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.error || "Unable to place your order."
                );
            }

            // Clear cart only after successful database save
            localStorage.removeItem("becuCart");

            if (typeof updateCartCount === "function") {
                updateCartCount();
            }

            alert(
                "Your order was placed successfully!\n" +
                "Order Number: " + result.order_number
            );

            window.location.href =
                checkoutForm.dataset.homeUrl || "/";

        } catch (error) {

            console.error("Checkout error:", error);

            alert(error.message || "Something went wrong. Please try again.");

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }
    });
}


// Initialize checkout
displayCheckoutSummary();

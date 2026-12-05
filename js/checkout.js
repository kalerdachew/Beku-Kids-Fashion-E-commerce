
// =================================
// BECU KIDS FASHION
// CHECKOUT AND ORDER PLACEMENT
// =================================

// Read cart items from browser storage
let checkoutCart = JSON.parse(
    localStorage.getItem("becuCart")
) || [];

// Delivery fee: currently free delivery
// We can configure this later.
const deliveryFee = 0;


// =================================
// DISPLAY ORDER SUMMARY
// =================================

function displayCheckoutSummary() {

    const checkoutItems = document.getElementById("checkoutItems");

    const checkoutSubtotal = document.getElementById("checkoutSubtotal");
    const checkoutDelivery = document.getElementById("checkoutDelivery");
    const checkoutTotal = document.getElementById("checkoutTotal");

    if (checkoutCart.length === 0) {

        checkoutItems.innerHTML = `
            <p class="text-center text-muted">
                Your shopping cart is empty.
            </p>
            <a href="shop.html" class="btn btn-outline-primary w-100">
                Continue Shopping
            </a>
        `;

        document.getElementById("checkoutForm").querySelector(
            'button[type="submit"]'
        ).disabled = true;

        checkoutSubtotal.textContent = "0 Br";
        checkoutDelivery.textContent = "0 Br";
        checkoutTotal.textContent = "0 Br";

        return;
    }

    let subtotal = 0;

    checkoutItems.innerHTML = "";

    checkoutCart.forEach(item => {

        const itemTotal = item.price * item.quantity;

        subtotal += itemTotal;

        checkoutItems.innerHTML += `
            <div class="checkout-product">

                <img src="${item.image}" alt="${item.name}">

                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.name}</h6>
                    <small class="text-muted">
                        Quantity: ${item.quantity}
                    </small>
                </div>

                <strong>${itemTotal.toLocaleString("en-ET")} Br</strong>

            </div>
        `;

    });

    const total = subtotal + deliveryFee;

    checkoutSubtotal.textContent =
        subtotal.toLocaleString("en-ET") + " Br";

    checkoutDelivery.textContent =
        deliveryFee.toLocaleString("en-ET") + " Br";

    checkoutTotal.textContent =
        total.toLocaleString("en-ET") + " Br";
}


// =================================
// PLACE ORDER
// =================================

document.getElementById("checkoutForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        // Make sure the cart is not empty
        if (checkoutCart.length === 0) {
            alert("Your shopping cart is empty!");
            return;
        }

        // Get customer information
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
            document.querySelector(
                'input[name="paymentMethod"]:checked'
            ).value;

        // Calculate order total
        const subtotal = checkoutCart.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const total = subtotal + deliveryFee;

        // Create order
        const order = {

            orderId: "BECU-" + Date.now(),

            customer: {
                name: customerName,
                phone: customerPhone,
                city: customerCity,
                area: customerArea,
                address: customerAddress
            },

            products: checkoutCart,

            subtotal: subtotal,
            deliveryFee: deliveryFee,
            total: total,

            paymentMethod: paymentMethod,

            orderDate: new Date().toLocaleString(),

            status: "Pending"

        };

        // Save order in browser storage
        let orders = JSON.parse(
            localStorage.getItem("becuOrders")
        ) || [];

        orders.push(order);

        localStorage.setItem(
            "becuOrders",
            JSON.stringify(orders)
        );

        // Clear shopping cart
        localStorage.removeItem("becuCart");

        // Update shared cart badge
        if (typeof updateCartCount === "function") {
            updateCartCount();
        }

        alert(
            "Thank you, " + customerName +
            "! Your order has been placed successfully.\n\n" +
            "Order Number: " + order.orderId +
            "\nTotal: " + total.toLocaleString("en-ET") + " Br"
        );

        // Return to homepage
        window.location.href = "Index.html";

    }
);


// Display checkout information
displayCheckoutSummary();

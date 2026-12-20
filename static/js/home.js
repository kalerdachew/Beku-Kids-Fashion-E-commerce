
// ======================================
// BECU KIDS FASHION - HOMEPAGE CART
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const buttons = document.querySelectorAll(".home-add-to-cart");

    function updateHomeCartCount() {
        const cart = JSON.parse(localStorage.getItem("becuCart")) || [];

        const total = cart.reduce(
            (sum, item) => sum + Number(item.quantity),
            0
        );

        const badge = document.getElementById("cartCount");

        if (badge) {
            badge.textContent = total;
        }
    }

    buttons.forEach(button => {

        button.addEventListener("click", function () {

            const product = {
                id: Number(this.dataset.id),
                name: this.dataset.name,
                price: Number(this.dataset.price),
                image: this.dataset.image,
                quantity: 1
            };

            let cart = JSON.parse(
                localStorage.getItem("becuCart")
            ) || [];

            const existingProduct = cart.find(
                item => Number(item.id) === product.id
            );

            if (existingProduct) {
                existingProduct.quantity++;
            } else {
                cart.push(product);
            }

            localStorage.setItem(
                "becuCart",
                JSON.stringify(cart)
            );

            updateHomeCartCount();

            alert(product.name + " added to your cart!");
        });

    });

    updateHomeCartCount();

});

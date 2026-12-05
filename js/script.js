
// =================================
// BECU KIDS FASHION
// Main JavaScript
// =================================


// =================================
// 1. LANGUAGE SWITCHING
// =================================

const languageToggle = document.getElementById("languageToggle");

let currentLanguage = localStorage.getItem("becuLanguage") || "en";

function changeLanguage() {

    document.querySelectorAll("[data-en][data-am]").forEach(element => {

        const translation = currentLanguage === "en"
            ? element.getAttribute("data-en")
            : element.getAttribute("data-am");

        element.textContent = translation;

    });

    if (languageToggle) {
        languageToggle.textContent =
            currentLanguage === "en" ? "አማ" : "EN";
    }

    document.documentElement.lang = currentLanguage;

    localStorage.setItem("becuLanguage", currentLanguage);
}

if (languageToggle) {

    languageToggle.addEventListener("click", () => {

        currentLanguage = currentLanguage === "en" ? "am" : "en";

        changeLanguage();

    });

    changeLanguage();
}



// SHARED SHOPPING CART

let cart = JSON.parse(localStorage.getItem("becuCart")) || [];

// Save cart to browser storage
function saveCart() {
    localStorage.setItem("becuCart", JSON.stringify(cart));
    updateCartCount();
}

// Update cart badge
function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
}

// Add product
function addProductToCart(productId) {

    const product = products.find(
        item => item.id === Number(productId)
    );

    if (!product) {
        console.error("Product not found:", productId);
        return;
    }

    const existingProduct = cart.find(
        item => item.id === product.id
    );

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();

    alert(product.name + " added to your cart!");
}

updateCartCount();




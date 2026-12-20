// =================================
// BECU KIDS FASHION
// Main JavaScript
// =================================



// =================================
// BECU KIDS FASHION
// LANGUAGE SWITCHING
// =================================

const languageToggle = document.getElementById("languageToggle");

// Load saved language or use English
let currentLanguage = localStorage.getItem("becuLanguage") || "en";


// =================================
// CHANGE LANGUAGE FUNCTION
// =================================

function changeLanguage() {

    // Translate normal text elements
    document.querySelectorAll("[data-en][data-am]").forEach(element => {

        const translation = currentLanguage === "en"
            ? element.getAttribute("data-en")
            : element.getAttribute("data-am");

        element.textContent = translation;

    });


    // Translate input placeholders
    document.querySelectorAll(
        "[data-en-placeholder][data-am-placeholder]"
    ).forEach(element => {

        element.placeholder = currentLanguage === "en"
            ? element.getAttribute("data-en-placeholder")
            : element.getAttribute("data-am-placeholder");

    });


    // Update language button
    if (languageToggle) {

        languageToggle.textContent =
            currentLanguage === "en" ? "አማ" : "EN";

    }


    // Update HTML language
    document.documentElement.lang = currentLanguage;


    // Save selected language
    localStorage.setItem("becuLanguage", currentLanguage);

}


// =================================
// LANGUAGE BUTTON EVENT
// =================================

if (languageToggle) {

    languageToggle.addEventListener("click", function () {

        currentLanguage = currentLanguage === "en" ? "am" : "en";

        changeLanguage();

    });

}


// =================================
// APPLY SAVED LANGUAGE ON PAGE LOAD
// =================================

changeLanguage();



// =================================
// 2. SHARED SHOPPING CART
// =================================

let cart = JSON.parse(localStorage.getItem("becuCart")) || [];

// Save cart
function saveCart() {
    localStorage.setItem("becuCart", JSON.stringify(cart));
    updateCartCount();
}

// Update cart badge
function updateCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const totalItems = cart.reduce((total, item) => {
        return total + Number(item.quantity || 0);
    }, 0);

    cartCount.textContent = totalItems;
}


// Add a product object to the cart
function addProductToCart(product) {

    if (!product || !product.id) {
        console.error("Invalid product:", product);
        return;
    }

    const productId = Number(product.id);

    const existingProduct = cart.find(
        item => Number(item.id) === productId
    );

    if (existingProduct) {

        existingProduct.quantity =
            Number(existingProduct.quantity || 0) + 1;

    } else {

        cart.push({
            id: productId,
            name: product.name,
            price: Number(product.price),
            image: product.image || "",
            quantity: 1
        });
    }

    saveCart();

    alert(product.name + " added to your cart!");
}


// Update cart badge when page loads
updateCartCount();
// =================================
// BECU KIDS FASHION
// SHOP PAGE JAVASCRIPT
// =================================

document.addEventListener("DOMContentLoaded", function () {

    const productContainer = document.getElementById("productContainer");
    const searchInput = document.getElementById("searchInput");
    const noProductsMessage = document.getElementById("noProductsMessage");

    const productItems = document.querySelectorAll(".product-item");
    const categoryButtons = document.querySelectorAll(".category-filter");

    let selectedCategory = "all";


    // =================================
    // 1. FAVORITES
    // =================================

    let favorites = JSON.parse(
        localStorage.getItem("becuFavorites") || "[]"
    );

    // Normalize IDs
    favorites = favorites.map(id => Number(id));

    function saveFavorites() {
        localStorage.setItem(
            "becuFavorites",
            JSON.stringify(favorites)
        );
    }

    function updateFavoriteButtons() {

        document.querySelectorAll(".favorite-btn").forEach(button => {

            const productId = Number(button.dataset.id);
            const icon = button.querySelector("i");

            const isFavorite = favorites.includes(productId);

            button.classList.toggle("active", isFavorite);
            button.setAttribute("aria-pressed", String(isFavorite));

            if (icon) {
                icon.classList.toggle("bi-heart-fill", isFavorite);
                icon.classList.toggle("bi-heart", !isFavorite);
            }

            button.setAttribute(
                "aria-label",
                isFavorite ? "Remove from favorites" : "Add to favorites"
            );
        });
    }

    // Initialize favorite buttons
    updateFavoriteButtons();


    // =================================
    // 2. ADD / REMOVE FAVORITES
    // =================================

    if (productContainer) {

        productContainer.addEventListener("click", function (event) {

            const favoriteButton = event.target.closest(".favorite-btn");

            if (!favoriteButton) return;

            const productId = Number(favoriteButton.dataset.id);

            if (!productId) return;

            if (favorites.includes(productId)) {

                favorites = favorites.filter(
                    id => id !== productId
                );

            } else {

                favorites.push(productId);

            }

            saveFavorites();
            updateFavoriteButtons();
        });
    }


    // =================================
    // 3. ADD PRODUCTS TO CART
    // =================================

    if (productContainer) {

        productContainer.addEventListener("click", function (event) {

            const cartButton = event.target.closest(".add-to-cart-btn");

            if (!cartButton) return;

            const productCard = cartButton.closest(".product-item");

            if (!productCard) return;

            const productId = Number(cartButton.dataset.id);

            const productName =
                productCard.querySelector("h3")?.textContent.trim();

            const productPrice =
                Number(productCard.dataset.price);

            const productImage =
                productCard.querySelector(".product-image")?.src || "";

            if (!productId || !productName || !Number.isFinite(productPrice)) {
                console.error("Could not read product information.");
                alert("Sorry, this product could not be added.");
                return;
            }

            addProductToCart({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage
            });
        });
    }


    // =================================
    // 4. CATEGORY FILTERING
    // =================================

    function filterProducts() {

        const searchTerm = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        let visibleProducts = 0;

        productItems.forEach(item => {

            const category =
                (item.dataset.category || "").toLowerCase();

            const name =
                (item.dataset.name || "").toLowerCase();

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            const matchesSearch =
                name.includes(searchTerm);

            const shouldShow =
                matchesCategory && matchesSearch;

            item.hidden = !shouldShow;

            if (shouldShow) {
                visibleProducts++;
            }
        });

        if (noProductsMessage) {
            noProductsMessage.hidden = visibleProducts !== 0;
        }
    }


    categoryButtons.forEach(button => {

        button.addEventListener("click", function () {

            selectedCategory = button.dataset.category || "all";

            categoryButtons.forEach(btn => {

                btn.classList.remove("btn-shop", "active");
                btn.classList.add("btn-outline-secondary");

            });

            button.classList.add("btn-shop", "active");
            button.classList.remove("btn-outline-secondary");

            filterProducts();
        });
    });


    // =================================
    // 5. SEARCH
    // =================================

    if (searchInput) {
        searchInput.addEventListener("input", filterProducts);
    }


    // =================================
    // 6. INITIAL CATEGORY FROM URL
    // =================================

    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get("category");

    if (["boys", "girls", "babies"].includes(initialCategory)) {
        selectedCategory = initialCategory;
    }

    categoryButtons.forEach(button => {

        const isActive =
            button.dataset.category === selectedCategory;

        button.classList.toggle("active", isActive);
        button.classList.toggle("btn-shop", isActive);
        button.classList.toggle("btn-outline-secondary", !isActive);
    });


    // Initial filtering
    filterProducts();

});
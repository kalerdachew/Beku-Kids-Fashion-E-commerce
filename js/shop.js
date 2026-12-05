
// =================================
// BECU KIDS FASHION
// Dynamic Product Display
// =================================

const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");

let selectedCategory = "all";

// =================================
// DISPLAY PRODUCTS
// =================================

function displayProducts(productList) {

    productContainer.innerHTML = "";

    if (productList.length === 0) {

        productContainer.innerHTML = `
            <div class="col-12 text-center">
                <h4>No products found.</h4>
            </div>
        `;

        return;
    }

    productList.forEach(product => {

        const productCard = `
            <div class="col-6 col-md-4 col-lg-3">
                <div class="product-card">

                    <div class="product-image">
                        <img src="${product.image}" alt="${product.name}">
                    </div>

                    <div class="product-info">

                        <h5>${product.name}</h5>

                        <p class="price">
                            Br ${product.price.toLocaleString("en-ET")}
                        </p>

                        <p>${product.description}</p>

                        <button type="button"
                            class="btn btn-add add-to-cart"
                            data-id="${product.id}">

                            <i class="bi bi-cart-plus"></i>
                            Add to Cart

                        </button>

                    </div>
                </div>
            </div>
        `;

        productContainer.innerHTML += productCard;

    });
}

// =================================
// ADD TO CART EVENT LISTENER
// Register only once
// =================================

productContainer.addEventListener("click", function(event) {

    const button = event.target.closest(".add-to-cart");

    if (!button) return;

    const productId = Number(button.dataset.id);

    console.log("Clicked product ID:", productId);

    addProductToCart(productId);

});

// =================================
// CATEGORY FILTER
// =================================

document.querySelectorAll(".category-filter").forEach(button => {

    button.addEventListener("click", () => {

        selectedCategory = button.dataset.category;

        document.querySelectorAll(".category-filter").forEach(btn => {
            btn.classList.remove("btn-shop", "active");
            btn.classList.add("btn-outline-secondary");
        });

        button.classList.add("btn-shop", "active");
        button.classList.remove("btn-outline-secondary");

        filterProducts();

    });

});

// =================================
// SEARCH PRODUCTS
// =================================

searchInput.addEventListener("input", filterProducts);

function filterProducts() {

    const searchTerm = searchInput.value.toLowerCase();

    const filteredProducts = getProducts().filter(product => {

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;

    });

    displayProducts(filteredProducts);

}

// =================================
// INITIAL DISPLAY
// =================================

const params = new URLSearchParams(window.location.search);
const initialCategory = params.get("category");

if (["boys", "girls", "babies"].includes(initialCategory)) {
    selectedCategory = initialCategory;
}

document.querySelectorAll(".category-filter").forEach(button => {

    const active = button.dataset.category === selectedCategory;

    button.classList.toggle("active", active);
    button.classList.toggle("btn-shop", active);
    button.classList.toggle("btn-outline-secondary", !active);

});

displayProducts(
    getProducts().filter(product =>
        selectedCategory === "all" ||
        product.category === selectedCategory
    )
);

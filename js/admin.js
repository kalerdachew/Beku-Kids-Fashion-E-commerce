
// =================================
// BECU KIDS FASHION
// ADMIN DASHBOARD
// =================================


// =================================
// PRODUCT STORAGE
// =================================

function getAdminProducts() {

    const savedProducts = localStorage.getItem("becuProducts");

    return savedProducts
        ? JSON.parse(savedProducts)
        : [...products];
}

function saveAdminProducts(productList) {

    localStorage.setItem(
        "becuProducts",
        JSON.stringify(productList)
    );

}


// =================================
// DASHBOARD STATISTICS
// =================================

function updateDashboardStats() {

    const productList = getAdminProducts();

    const orders = JSON.parse(
        localStorage.getItem("becuOrders")
    ) || [];

    document.getElementById("totalProducts").textContent =
        productList.length;

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(order => order.status === "Pending").length;

}


// =================================
// DISPLAY PRODUCTS
// =================================

function displayAdminProducts() {

    const productList = getAdminProducts();

    const table = document.getElementById("adminProductTable");

    table.innerHTML = "";

    if (productList.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    No products available.
                </td>
            </tr>
        `;

        return;
    }

    productList.forEach(product => {

        table.innerHTML += `
            <tr>

                <td>
                    <img src="${product.image}"
                         class="product-thumb"
                         alt="${product.name}">
                </td>

                <td>${product.name}</td>

                <td>${product.category}</td>

                <td>${Number(product.price).toLocaleString("en-ET")} Br</td>

                <td>
                    <button class="btn btn-sm btn-warning edit-product"
                            data-id="${product.id}">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-danger delete-product"
                            data-id="${product.id}">
                        Delete
                    </button>
                </td>

            </tr>
        `;

    });

}


// =================================
// PRODUCT FORM
// =================================

const productForm = document.getElementById("adminProductForm");

const productFormContainer =
    document.getElementById("productFormContainer");

const addProductButton =
    document.getElementById("addProductButton");

const cancelProductButton =
    document.getElementById("cancelProductButton");


function resetProductForm() {

    productForm.reset();

    document.getElementById("editProductId").value = "";

    document.getElementById("productFormTitle").textContent =
        "Add New Product";

    productFormContainer.classList.add("d-none");

}


// OPEN ADD PRODUCT FORM

addProductButton.addEventListener("click", () => {

    resetProductForm();

    document.getElementById("productFormTitle").textContent =
        "Add New Product";

    productFormContainer.classList.remove("d-none");

});


// CANCEL PRODUCT FORM

cancelProductButton.addEventListener("click", resetProductForm);


// SAVE NEW OR EDITED PRODUCT

productForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const productId =
        document.getElementById("editProductId").value;

    const productName =
        document.getElementById("productName").value.trim();

    const productPrice =
        Number(document.getElementById("productPrice").value);

    const productCategory =
        document.getElementById("productCategory").value;

    const productImage =
        document.getElementById("productImage").value.trim();

    const productDescription =
        document.getElementById("productDescription").value.trim();

    if (!productName || !productPrice || !productImage ||
        !productCategory || !productDescription) {

        alert("Please complete all product fields.");
        return;

    }

    const productList = getAdminProducts();

    if (productId) {

        const index = productList.findIndex(
            product => String(product.id) === String(productId)
        );

        if (index === -1) {
            alert("Product not found.");
            return;
        }

        productList[index] = {
            ...productList[index],
            name: productName,
            price: productPrice,
            category: productCategory,
            image: productImage,
            description: productDescription
        };

        alert("Product updated successfully!");

    } else {

        const newProduct = {

            id: Date.now(),

            name: productName,

            price: productPrice,

            category: productCategory,

            image: productImage,

            description: productDescription

        };

        productList.push(newProduct);

        alert("New product added successfully!");

    }

    saveAdminProducts(productList);

    displayAdminProducts();

    updateDashboardStats();

    resetProductForm();

});


// =================================
// EDIT AND DELETE PRODUCTS
// =================================

document.getElementById("adminProductTable").addEventListener(
    "click",
    function(event) {

        const editButton = event.target.closest(".edit-product");

        const deleteButton = event.target.closest(".delete-product");

        const productId = editButton
            ? editButton.dataset.id
            : deleteButton?.dataset.id;

        if (!productId) return;

        const productList = getAdminProducts();

        if (editButton) {

            const product = productList.find(
                item => String(item.id) === String(productId)
            );

            if (!product) return;

            document.getElementById("editProductId").value =
                product.id;

            document.getElementById("productName").value =
                product.name;

            document.getElementById("productPrice").value =
                product.price;

            document.getElementById("productCategory").value =
                product.category;

            document.getElementById("productImage").value =
                product.image;

            document.getElementById("productDescription").value =
                product.description;

            document.getElementById("productFormTitle").textContent =
                "Edit Product";

            productFormContainer.classList.remove("d-none");

            window.scrollTo({
                top: productFormContainer.offsetTop,
                behavior: "smooth"
            });

        }


        if (deleteButton) {

            const confirmed = confirm(
                "Are you sure you want to delete this product?"
            );

            if (!confirmed) return;

            const updatedProducts = productList.filter(
                item => String(item.id) !== String(productId)
            );

            saveAdminProducts(updatedProducts);

            displayAdminProducts();

            updateDashboardStats();

            alert("Product deleted successfully!");

        }

    }
);


// =================================
// DISPLAY CUSTOMER ORDERS
// =================================

function displayAdminOrders() {

    const orders = JSON.parse(
        localStorage.getItem("becuOrders")
    ) || [];

    const table = document.getElementById("adminOrderTable");

    table.innerHTML = "";

    if (orders.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No customer orders yet.
                </td>
            </tr>
        `;

        return;
    }

    orders.forEach((order, index) => {

        table.innerHTML += `
            <tr>

                <td>${order.orderId}</td>

                <td>${order.customer.name}</td>

                <td>${order.customer.phone}</td>

                <td>${Number(order.total).toLocaleString("en-ET")} Br</td>

                <td>${order.orderDate}</td>

                <td>
                    <select class="form-select form-select-sm order-status"
                            data-index="${index}">

                        <option value="Pending"
                            ${order.status === "Pending" ? "selected" : ""}>
                            Pending
                        </option>

                        <option value="Confirmed"
                            ${order.status === "Confirmed" ? "selected" : ""}>
                            Confirmed
                        </option>

                        <option value="Delivered"
                            ${order.status === "Delivered" ? "selected" : ""}>
                            Delivered
                        </option>

                        <option value="Cancelled"
                            ${order.status === "Cancelled" ? "selected" : ""}>
                            Cancelled
                        </option>

                    </select>
                </td>

                <td>
                    <button class="btn btn-sm btn-outline-primary view-order"
                            data-index="${index}">
                        View
                    </button>
                </td>

            </tr>
        `;

    });

}


// =================================
// UPDATE ORDER STATUS
// =================================

document.getElementById("adminOrderTable").addEventListener(
    "change",
    function(event) {

        if (!event.target.classList.contains("order-status")) return;

        const index = Number(event.target.dataset.index);

        const orders = JSON.parse(
            localStorage.getItem("becuOrders")
        ) || [];

        if (!orders[index]) return;

        orders[index].status = event.target.value;

        localStorage.setItem(
            "becuOrders",
            JSON.stringify(orders)
        );

        updateDashboardStats();

        alert("Order status updated successfully!");

    }
);


// =================================
// VIEW ORDER DETAILS
// =================================

document.getElementById("adminOrderTable").addEventListener(
    "click",
    function(event) {

        const button = event.target.closest(".view-order");

        if (!button) return;

        const orders = JSON.parse(
            localStorage.getItem("becuOrders")
        ) || [];

        const order = orders[Number(button.dataset.index)];

        if (!order) return;

        const productDetails = order.products.map(item =>
            `${item.name} x ${item.quantity}`
        ).join("\n");

        alert(
            "ORDER DETAILS\n\n" +
            "Order Number: " + order.orderId + "\n" +
            "Customer: " + order.customer.name + "\n" +
            "Phone: " + order.customer.phone + "\n" +
            "City: " + order.customer.city + "\n" +
            "Area: " + order.customer.area + "\n" +
            "Address: " + order.customer.address + "\n\n" +
            "PRODUCTS:\n" + productDetails + "\n\n" +
            "Payment: " + order.paymentMethod + "\n" +
            "Total: " + order.total + " Br\n" +
            "Status: " + order.status
        );

    }
);


// =================================
// INITIALIZE DASHBOARD
// =================================

displayAdminProducts();

displayAdminOrders();

updateDashboardStats();

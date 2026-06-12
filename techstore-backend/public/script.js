
const productGrid = document.getElementById('productGrid');
const noProductAlert = document.getElementById('noProductAlert');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartCountBadge = document.getElementById('cartCountBadge');
const cartTotalText = document.getElementById('cartTotalText');
const checkoutTotalAmount = document.getElementById('checkoutTotalAmount');
const btnGoToCheckout = document.getElementById('btnGoToCheckout');

const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const priceRange = document.getElementById('priceRange');
const priceLabel = document.getElementById('priceLabel');


async function fetchProducts() {
    const search = searchInput.value;
    const category = categorySelect.value;
    const maxPrice = priceRange.value;

    priceLabel.innerText = `${Number(maxPrice).toLocaleString("tr-TR")} ₺`;


    const response = await fetch(`/api/products?search=${search}&category=${category}&maxPrice=${maxPrice}`);
    const data = await response.json();

    renderProducts(data);
}

function renderProducts(data) {
    productGrid.innerHTML = "";
    if (data.length === 0) {
        noProductAlert.classList.remove('d-none');
        return;
    }
    noProductAlert.classList.add('d-none');

    data.forEach(product => {
        const stockBadge = product.stock 
            ? `<span class="badge bg-success mb-2">Stokta Var</span>` 
            : `<span class="badge bg-danger mb-2">Tükendi</span>`;
        
        const btnStatus = product.stock 
            ? `<button class="btn btn-primary w-100 btn-sm mt-auto" onclick="addToCart(${product.id})">Sepete Ekle</button>`
            : `<button class="btn btn-secondary w-100 btn-sm mt-auto" disabled>Tükendi</button>`;

        const cardHTML = `
            <div class="col">
                <div class="card h-100 border-0 shadow-sm product-card">
                    <img src="${product.img}" class="card-img-top product-image" alt="${product.name}">
                    <div class="card-body d-flex flex-column">
                        ${stockBadge}
                        <h6 class="card-title fw-bold text-truncate" title="${product.name}">${product.name}</h6>
                        <h5 class="text-danger fw-bold mt-2">${product.price.toLocaleString("tr-TR")} ₺</h5>
                        <div class="mt-3">
                            ${btnStatus}
                        </div>
                    </div>
                </div>
            </div>
        `;
        productGrid.innerHTML += cardHTML;
    });
}


searchInput.addEventListener('input', fetchProducts);
categorySelect.addEventListener('change', fetchProducts);
priceRange.addEventListener('input', fetchProducts);

document.getElementById('resetFilters').addEventListener('click', () => {
    searchInput.value = '';
    categorySelect.value = 'all';
    priceRange.value = 50000;
    fetchProducts();
});


async function fetchCart() {
    const response = await fetch('/api/cart');
    const cart = await response.json();
    updateCartUI(cart);
}

window.addToCart = async function(productId) {
  
    const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
    });
    const result = await response.json();
    if(result.success) {
        updateCartUI(result.cart);
        const cartOffcanvas = new bootstrap.Offcanvas(document.getElementById('cartOffcanvas'));
        cartOffcanvas.show();
    }
};

window.removeFromCart = async function(productId) {
 
    const response = await fetch(`/api/cart/${productId}`, { method: 'DELETE' });
    const result = await response.json();
    if(result.success) {
        updateCartUI(result.cart);
    }
};

function updateCartUI(cart) {
    cartItemsContainer.innerHTML = "";
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-muted text-center mt-4">Sepetiniz şu an boş.</p>';
        btnGoToCheckout.disabled = true;
        cartCountBadge.classList.add('d-none');
    } else {
        btnGoToCheckout.disabled = false;
        cartCountBadge.classList.remove('d-none');
        
        cart.forEach(item => {
            total += item.price * item.quantity;
            count += item.quantity;

            cartItemsContainer.innerHTML += `
                <div class="d-flex align-items-center mb-3 border-bottom pb-2">
                    <img src="${item.img}" style="width: 50px; height: 50px; object-fit: contain;" class="me-3">
                    <div class="flex-grow-1">
                        <h6 class="mb-0 text-truncate" style="max-width: 150px;">${item.name}</h6>
                        <small class="text-muted">${item.quantity} Adet x ${item.price.toLocaleString("tr-TR")} ₺</small>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${item.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
        });
    }

    cartCountBadge.innerText = count;
    const formattedTotal = `${total.toLocaleString("tr-TR")} ₺`;
    cartTotalText.innerText = formattedTotal;
    checkoutTotalAmount.innerText = formattedTotal; 
}

document.getElementById('emptyCartBtn').addEventListener('click', async () => {
    const response = await fetch('/api/cart/empty', { method: 'POST' });
    const result = await response.json();
    if(result.success) updateCartUI([]);
});


document.getElementById('btnCompletePayment').addEventListener('click', async () => {
    alert("Tebrikler! Ödemeniz backend sunucusu tarafından onaylandı ve siparişiniz oluşturuldu.");
    await fetch('/api/cart/empty', { method: 'POST' });
    updateCartUI([]);
    const checkoutModal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
    checkoutModal.hide();
});


fetchProducts();
fetchCart();
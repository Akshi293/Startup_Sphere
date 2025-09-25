// Complete, copy-paste replacement for your partial file

document.addEventListener('DOMContentLoaded', () => {
    // ========== Sample Products Data (Updated with local images) ==========
    const products = [
        { id: 1, name: 'Python Programming Book', price: 25.99, category: 'books', image: 'assets/product-book.jpg' },
        { id: 2, name: 'Wireless Earbuds', price: 49.99, category: 'gadgets', image: 'assets/product-earbuds.jpg' },
        { id: 3, name: 'Notebook Set', price: 12.99, category: 'stationery', image: 'assets/product-notebook.jpg' },
        { id: 4, name: 'Data Structures Book', price: 35.99, category: 'books', image: 'assets/product-datastructures.jpg' },
        { id: 5, name: 'Laptop Stand', price: 29.99, category: 'gadgets', image: 'assets/product-laptopstand.jpg' },
        { id: 6, name: 'Pens Pack', price: 8.99, category: 'stationery', image: 'assets/product-pens.jpg' }
    ];

    // ========== Cart Management (persisted) ==========
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let currentProducts = [...products]; // To hold the currently displayed/sorted list

    // ========== DOM Elements ==========
    const productGrid = document.getElementById('product-grid');
    const categoryBtns = document.querySelectorAll('.category-btn');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const mobileSearchInput = document.getElementById('mobile-search-input');
    const mobileSearchBtn = document.getElementById('mobile-search-btn');
    const cartLink = document.getElementById('cart-link');
    const cartModal = document.getElementById('cart-modal');
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const closeModal = document.querySelector('.close');
    const checkoutBtn = document.querySelector('.checkout-btn');
    const sortBtns = document.querySelectorAll('.sort-btn');

    // ========== Helpers ==========
    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function showToast(message, ms = 2000) {
        const t = document.createElement('div');
        t.textContent = message;
        Object.assign(t.style, {
            position: 'fixed',
            right: '20px',
            bottom: '20px',
            background: '#4f46e5',
            color: 'white',
            padding: '10px 15px',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 9999,
            fontSize: '14px',
            transition: 'opacity 0.3s, transform 0.3s',
            opacity: '0',
            transform: 'translateY(10px)'
        });
        document.body.appendChild(t);
        setTimeout(() => {
            t.style.opacity = '1';
            t.style.transform = 'translateY(0)';
        }, 10);
        setTimeout(() => {
             t.style.opacity = '0';
             t.style.transform = 'translateY(10px)';
             setTimeout(() => t.remove(), 300);
        }, ms);
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
    }

    // ========== Render Products ==========
    function renderProducts(productsToRender) {
        if (!productGrid) return;
        productGrid.innerHTML = '';

        if (!Array.isArray(productsToRender) || productsToRender.length === 0) {
            productGrid.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding: 20px;">No products found.</p>`;
            return;
        }

        productsToRender.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${product.image}" alt="${escapeHtml(product.name)}" class="product-card-img">
                <div class="p-6">
                    <h3 class="font-semibold text-lg text-slate-800 truncate">${escapeHtml(product.name)}</h3>
                    <p class="text-gray-600 mt-1">$${product.price.toFixed(2)}</p>
                    <button class="add-to-cart w-full mt-4 bg-indigo-100 text-indigo-700 font-semibold py-2 rounded-lg hover:bg-indigo-200 transition" data-id="${product.id}">Add to Cart</button>
                </div>
            `;
            productGrid.appendChild(card);
        });
    }

    // ========== Cart functions ==========
    function updateCartUI() {
        if (!cartCount) return;
        cartCount.textContent = cart.length;
        renderCart();
    }

    function addToCart(productId) {
        const prod = products.find(p => p.id === Number(productId));
        if (!prod) return;
        cart.push(prod);
        saveCart();
        updateCartUI();
        showToast(`${prod.name} added to cart`);
    }

    function renderCart() {
        if (!cartItems || !cartTotal) return;
        cartItems.innerHTML = '';
        if (cart.length === 0) {
            cartItems.innerHTML = `<p class="text-center text-gray-500">Your cart is empty.</p>`;
            cartTotal.textContent = '0.00';
            return;
        }

        let total = 0;
        cart.forEach((item, index) => {
            total += item.price;
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between';
            row.innerHTML = `
                <div class="flex items-center gap-4">
                     <img src="${item.image}" alt="${escapeHtml(item.name)}" class="w-16 h-16 object-cover rounded-md">
                     <div>
                         <strong class="text-gray-800">${escapeHtml(item.name)}</strong>
                         <div class="text-sm text-gray-500">$${item.price.toFixed(2)}</div>
                     </div>
                </div>
                <button class="remove-btn text-red-500 hover:text-red-700 font-semibold text-sm" data-index="${index}">Remove</button>
            `;
            cartItems.appendChild(row);
        });

        cartTotal.textContent = total.toFixed(2);
    }

    function removeFromCart(index) {
        index = Number(index);
        if (Number.isNaN(index) || index < 0 || index >= cart.length) return;
        const removed = cart.splice(index, 1)[0];
        saveCart();
        updateCartUI();
        showToast(`${removed.name} removed`);
    }
    
    // ========== Filtering, Sorting, and Searching ==========
    
    function updateProductView() {
        let filtered = [...products];

        // Filter by category
        const activeCategory = document.querySelector('.category-btn.active')?.dataset.category;
        if (activeCategory && activeCategory !== 'all') {
            filtered = filtered.filter(p => p.category === activeCategory);
        }

        // Sort
        const activeSort = document.querySelector('.sort-btn.active')?.dataset.sort;
        if (activeSort === 'price-asc') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (activeSort === 'price-desc') {
            filtered.sort((a, b) => b.price - a.price);
        }
        
        currentProducts = filtered; // Update current view for search
        renderProducts(currentProducts);
    }

    // ========== Event Listeners ==========
    // Event delegation for adding to cart
    productGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart');
        if (btn) addToCart(btn.dataset.id);
    });

    // Event delegation for removing from cart
    cartItems?.addEventListener('click', (e) => {
        const btn = e.target.closest('.remove-btn');
        if (btn) removeFromCart(btn.dataset.index);
    });
    
    // Checkout
    checkoutBtn?.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty.');
            return;
        }
        const total = cart.reduce((s, it) => s + it.price, 0).toFixed(2);
        alert(`Checkout - Total: $${total}\n(This is a demo. No payment will be processed.)`);
        cart = [];
        saveCart();
        updateCartUI();
    });

    // Category filter buttons
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateProductView();
        });
    });

    // Sort buttons
    sortBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sortBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateProductView();
        });
    });
    
    // Search functionality
    function performSearch(query) {
        const q = query.trim().toLowerCase();
        if (!q) {
            renderProducts(currentProducts); // Show currently filtered/sorted list if search is cleared
            return;
        }
        const matched = currentProducts.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
        renderProducts(matched);
    }
    
    searchBtn?.addEventListener('click', () => performSearch(searchInput.value));
    searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') performSearch(searchInput.value);
    });

    mobileSearchBtn?.addEventListener('click', () => performSearch(mobileSearchInput.value));
    mobileSearchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') performSearch(mobileSearchInput.value);
    });

    // Initialize UI on load
    updateProductView();
    updateCartUI();
});


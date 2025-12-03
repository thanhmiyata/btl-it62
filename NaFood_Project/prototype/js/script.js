
document.addEventListener('DOMContentLoaded', () => {
    // State
    let cart = [];

    // DOM Elements
    const views = document.querySelectorAll('.view');
    const navItems = document.querySelectorAll('.nav-item');
    const badge = document.querySelector('.badge');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');

    // Toast Notification
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // Navigation Logic
    window.showView = (viewId) => {
        // Hide all views
        views.forEach(view => view.classList.remove('active'));
        // Show target view
        document.getElementById(viewId).classList.add('active');

        // Update Bottom Nav
        navItems.forEach(item => {
            if (item.dataset.target === viewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // If switching to cart, render it
        if (viewId === 'cart-view') {
            renderCart();
        }
    };

    // Bottom Nav Click
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.dataset.target;
            showView(targetId);
        });
    });

    // Add to Cart Logic
    const addBtns = document.querySelectorAll('.add-btn');
    addBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const name = btn.dataset.name;
            const price = parseInt(btn.dataset.price);

            // Animation
            btn.style.transform = 'scale(1.2)';
            setTimeout(() => btn.style.transform = 'scale(1)', 200);

            addToCart(name, price);
        });
    });

    function addToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ name, price, quantity: 1 });
        }
        updateBadge();
        showToast(`Đã thêm "${name}" vào giỏ! 😋`);
    }

    function updateBadge() {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalQty;
        badge.style.display = totalQty > 0 ? 'block' : 'none';
    }

    // Render Cart
    function renderCart() {
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="content-placeholder"><p>Giỏ hàng trống trơn! 😢</p><button class="cta-btn" onclick="showView(\'home-view\')">Đặt món ngay</button></div>';
            cartTotalElement.textContent = '0đ';
            return;
        }

        cart.forEach((item, index) => {
            total += item.price * item.quantity;
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price.toLocaleString()}đ</p>
                </div>
                <div class="cart-controls">
                    <button class="qty-btn" onclick="updateItem(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateItem(${index}, 1)">+</button>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartTotalElement.textContent = total.toLocaleString() + 'đ';
    }

    // Global functions for inline onclicks
    window.updateItem = (index, change) => {
        if (cart[index].quantity + change <= 0) {
            if (confirm('Xóa món này khỏi giỏ?')) {
                cart.splice(index, 1);
            }
        } else {
            cart[index].quantity += change;
        }
        updateBadge();
        renderCart();
    };

    window.clearCart = () => {
        if (confirm('Bạn chắc chắn muốn xóa hết giỏ hàng?')) {
            cart = [];
            updateBadge();
            renderCart();
        }
    };

    // Category selection
    const categories = document.querySelectorAll('.category-item');
    categories.forEach(cat => {
        cat.addEventListener('click', () => {
            categories.forEach(c => c.classList.remove('active'));
            cat.classList.add('active');
        });
    });

    // Initialize
    updateBadge();
});


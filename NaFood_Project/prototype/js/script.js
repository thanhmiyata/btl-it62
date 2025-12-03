document.addEventListener('DOMContentLoaded', () => {
    // State
    let cart = [];
    let favorites = []; // Store favorite items
    let orders = [
        {
            id: 'DH12345',
            items: [{ name: 'Cơm Tấm Sườn Bì', price: 40000, quantity: 2 }],
            total: 85000,
            status: 'completed',
            date: '10:30 - 03/12/2025',
            rating: 5,
            comment: 'Ngon tuyệt!'
        }
    ];
    let currentModalItem = null;
    let modalQty = 1;
    let currentOrderId = null; // Track which order is being viewed/tracked

    // ... (DOM Elements and Toast - Keep existing) ...

    // Navigation Logic
    window.showView = (viewId) => {
        views.forEach(view => view.classList.remove('active'));
        document.getElementById(viewId).classList.add('active');

        navItems.forEach(item => {
            if (item.dataset.target === viewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        if (viewId === 'cart-view') renderCart();
        if (viewId === 'payment-view') renderBillSummary();
        if (viewId === 'orders-view') renderOrders();
        if (viewId === 'favorites-view') renderFavorites();
    };

    // ... (Keep existing Nav Items, Modal Logic, Cart Logic) ...

    window.processPayment = () => {
        showToast('Đang xử lý đơn hàng...');

        // Create new order
        const newOrder = {
            id: 'DH' + Math.floor(Math.random() * 100000),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0) + 15000, // + shipping
            status: 'active',
            date: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }),
            rating: 0,
            comment: ''
        };

        orders.unshift(newOrder); // Add to beginning of list
        currentOrderId = newOrder.id;

        setTimeout(() => {
            cart = []; // Clear cart after order
            updateBadge();
            showView('tracking-view');
            startTrackingSimulation();
        }, 1500);
    };

    // ... (Keep Tracking Simulation Logic) ...

    // Update finishTracking to update order status
    window.finishTracking = () => {
        clearInterval(trackingInterval);
        document.getElementById('tracking-progress').style.width = '100%';
        updateStatusStep(4, true);

        // Update order status
        const order = orders.find(o => o.id === currentOrderId);
        if (order) order.status = 'completed';

        setTimeout(() => showView('rating-view'), 500);
    };

    // ... (Keep Rating Logic) ...

    window.submitRating = () => {
        const order = orders.find(o => o.id === currentOrderId);
        if (order) {
            // Save rating (mock)
            const driverStars = document.querySelectorAll('#driver-stars .active').length;
            const foodStars = document.querySelectorAll('#food-stars .active').length;
            const comment = document.querySelector('.rating-comment textarea').value;

            order.rating = (driverStars + foodStars) / 2;
            order.comment = comment;
        }

        showToast('Cảm ơn đánh giá của bạn! ❤️');
        setTimeout(() => {
            showView('orders-view'); // Go to orders view instead of home
        }, 1500);
    };

    // --- ORDERS LOGIC ---
    function renderOrders() {
        const container = document.querySelector('.order-list');
        container.innerHTML = '';

        if (orders.length === 0) {
            container.innerHTML = '<div class="content-placeholder"><p>Chưa có đơn hàng nào.</p></div>';
            return;
        }

        orders.forEach(order => {
            const isCompleted = order.status === 'completed';
            const statusText = isCompleted ? 'Đã giao' : 'Đang giao';
            const statusClass = isCompleted ? 'completed' : 'active';
            const totalItems = order.items.reduce((sum, i) => sum + i.quantity, 0);
            const firstItemName = order.items[0].name;
            const summary = order.items.length > 1 ? `${firstItemName} và ${order.items.length - 1} món khác` : firstItemName;

            const card = document.createElement('div');
            card.className = 'order-card';
            card.onclick = () => viewOrder(order.id); // Add click handler
            card.innerHTML = `
                <div class="order-header">
                    <span class="order-id">#${order.id}</span>
                    <span class="order-status ${statusClass}">${statusText}</span>
                </div>
                <div class="order-body">
                    <h4>${summary}</h4>
                    <p>${totalItems} món • ${order.total.toLocaleString()}đ</p>
                    <p style="font-size: 0.8rem; color: #888; margin-top: 5px;">${order.date}</p>
                </div>
                <div class="order-footer">
                    ${isCompleted ? '<button class="reorder-btn" onclick="event.stopPropagation(); showToast(\'Tính năng đang phát triển\')">Đặt lại</button>' : '<button class="track-btn" style="background: #E3F2FD; color: #1565C0; border: none; padding: 5px 10px; border-radius: 5px;">Theo dõi</button>'}
                </div>
            `;
            container.appendChild(card);
        });
    }

    window.viewOrder = (orderId) => {
        currentOrderId = orderId;
        const order = orders.find(o => o.id === orderId);

        if (order.status === 'active') {
            showView('tracking-view');
            // In a real app, we would restore the tracking state here
            // For prototype, we might just show the tracking view (it might restart simulation or show current state)
            // Since simulation is simple, let's just show view. 
            // Ideally, startTrackingSimulation should check if it's already running for this order.
        } else {
            showView('rating-view');
            // Populate rating view with order details if needed
            // For now, just showing the rating view is enough as per request
        }
    };

    // DOM Elements
    const views = document.querySelectorAll('.view');
    const navItems = document.querySelectorAll('.nav-item');
    const badge = document.querySelector('.badge');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');

    // Modal Elements
    const modal = document.getElementById('product-modal');
    const modalImg = document.getElementById('modal-food-icon');
    const modalName = document.getElementById('modal-food-name');
    const modalPrice = document.getElementById('modal-food-price');
    const modalQtyDisplay = document.getElementById('modal-qty');
    const modalTotalPrice = document.getElementById('modal-total-price');

    // Toast Notification
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // Navigation Logic
    window.showView = (viewId) => {
        views.forEach(view => view.classList.remove('active'));
        document.getElementById(viewId).classList.add('active');

        navItems.forEach(item => {
            if (item.dataset.target === viewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        if (viewId === 'cart-view') renderCart();
        if (viewId === 'payment-view') renderBillSummary();
    };

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            showView(item.dataset.target);
        });
    });

    // --- PRODUCT MODAL LOGIC ---

    // Open Modal when clicking Food Card (instead of just + button)
    const foodCards = document.querySelectorAll('.food-card');
    foodCards.forEach(card => {
        card.addEventListener('click', (e) => {
            // Prevent opening modal if clicking favorite button
            if (e.target.closest('.fav-btn')) return;

            // Prevent triggering if clicking specific elements if needed, but here we want the whole card
            const btn = card.querySelector('.add-btn');
            const name = btn.dataset.name;
            const price = parseInt(btn.dataset.price);
            const icon = card.querySelector('.food-img').innerText.trim(); // Get emoji

            openModal({ name, price, icon });
        });
    });

    function openModal(item) {
        currentModalItem = item;
        modalQty = 1;

        modalName.textContent = item.name;
        modalPrice.textContent = item.price.toLocaleString() + 'đ';
        modalImg.textContent = item.icon;

        // Reset Options
        document.querySelector('input[name="size"][value="S"]').checked = true;
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);

        updateModalCalculations();
        modal.classList.add('show');
    }

    window.closeModal = () => {
        modal.classList.remove('show');
    };

    window.adjustModalQty = (change) => {
        if (modalQty + change >= 1) {
            modalQty += change;
            updateModalCalculations();
        }
    };

    // Add event listeners for options
    const modalOptions = modal.querySelectorAll('input[name="size"], input[type="checkbox"]');
    modalOptions.forEach(option => {
        option.addEventListener('change', updateModalCalculations);
    });

    function updateModalCalculations() {
        if (!currentModalItem) return;

        let unitPrice = currentModalItem.price;

        // Add Size Price
        const size = document.querySelector('input[name="size"]:checked').value;
        if (size === 'M') unitPrice += 5000;
        if (size === 'L') unitPrice += 10000;

        // Add Topping Price
        const toppings = document.querySelectorAll('input[type="checkbox"]:checked');
        toppings.forEach(t => {
            if (t.value === 'cheese') unitPrice += 5000;
            if (t.value === 'bacon') unitPrice += 10000;
        });

        modalQtyDisplay.textContent = modalQty;
        const total = unitPrice * modalQty;
        modalTotalPrice.textContent = total.toLocaleString() + 'đ';
    }

    window.addModalToCart = () => {
        // Calculate final unit price
        let unitPrice = currentModalItem.price;
        const size = document.querySelector('input[name="size"]:checked').value;
        if (size === 'M') unitPrice += 5000;
        if (size === 'L') unitPrice += 10000;

        const toppings = document.querySelectorAll('input[type="checkbox"]:checked');
        toppings.forEach(t => {
            if (t.value === 'cheese') unitPrice += 5000;
            if (t.value === 'bacon') unitPrice += 10000;
        });

        // Create a unique name for the cart item to distinguish variations
        let finalName = currentModalItem.name;
        if (size !== 'S') finalName += ` (${size})`;
        // We could add toppings to name too, but let's keep it simple for now or append them

        addToCart(finalName, unitPrice, modalQty);
        closeModal();
    };

    // --- CART & CHECKOUT LOGIC ---

    function addToCart(name, price, quantity = 1) {
        // Check if item with same name AND price exists (to group same custom items)
        const existingItem = cart.find(item => item.name === name && item.price === price);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ name, price, quantity });
        }
        updateBadge();
        showToast(`Đã thêm ${quantity} "${name}" vào giỏ! 😋`);
    }

    function updateBadge() {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalQty;
        badge.style.display = totalQty > 0 ? 'block' : 'none';
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="content-placeholder"><p>Giỏ hàng trống trơn! 😢</p><button class="cta-btn" onclick="showView(\'home-view\')">Đặt món ngay</button></div>';
            cartTotalElement.textContent = '0đ';
            // Disable checkout button if empty? For now just alert in onclick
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

    // Checkout Flow
    const checkoutBtn = document.querySelector('.checkout-btn');
    // Note: The checkout button in cart-view needs to call goToPayment()
    // We need to update the onclick in HTML or add listener here.
    // Let's update the HTML onclick to goToPayment() in the next step or handle it here if we can select it.
    // Actually, the HTML currently says onclick="alert(...)". I should change that in HTML or override it here.
    // I will override it by selecting it.

    // Wait, there are multiple checkout-btns now (one in cart, one in payment).
    // Let's rely on specific functions.

    window.goToPayment = () => {
        if (cart.length === 0) {
            showToast('Giỏ hàng trống, không thể thanh toán!');
            return;
        }
        showView('payment-view');
    };

    function renderBillSummary() {
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const shipping = 15000;
        const total = subtotal + shipping;

        document.getElementById('bill-subtotal').textContent = subtotal.toLocaleString() + 'đ';
        document.getElementById('bill-total').textContent = total.toLocaleString() + 'đ';
    }

    // Payment Method Selection
    const paymentMethods = document.querySelectorAll('.method-item');
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => m.classList.remove('selected'));
            method.classList.add('selected');
        });
    });

    window.processPayment = () => {
        showToast('Đang xử lý đơn hàng...');
        setTimeout(() => {
            cart = []; // Clear cart after order
            updateBadge();
            showView('tracking-view');
            startTrackingSimulation();
        }, 1500);
    };

    // Tracking Simulation
    let trackingInterval;

    function startTrackingSimulation() {
        const totalTime = 300; // 5 minutes in seconds (fake)
        let currentTime = 0;
        const progressBar = document.getElementById('tracking-progress');
        const shipperIcon = document.getElementById('shipper-icon');

        // Reset UI
        document.querySelectorAll('.status-step').forEach(step => {
            step.classList.remove('active', 'completed');
            step.querySelector('.time').textContent = '--:--';
        });
        progressBar.style.width = '0%';
        shipperIcon.style.left = '20%';

        // Set initial status
        updateStatusStep(1, true);

        clearInterval(trackingInterval);
        trackingInterval = setInterval(() => {
            currentTime++;
            const progress = (currentTime / totalTime) * 100;
            progressBar.style.width = `${progress}%`;

            // Move shipper icon
            const iconPos = 20 + (progress * 0.6); // Move from 20% to 80%
            shipperIcon.style.left = `${iconPos}%`;

            // Update Status Steps based on time
            if (currentTime === 10) updateStatusStep(2, true); // Driver picking up
            if (currentTime === 100) updateStatusStep(3, true); // Delivering
            if (currentTime >= totalTime) {
                clearInterval(trackingInterval);
                updateStatusStep(4, true); // Delivered
                setTimeout(() => {
                    showToast('Đơn hàng đã giao thành công! 🎉');
                    showView('rating-view');
                }, 1000);
            }

        }, 1000); // Update every second
    }

    function updateStatusStep(stepIndex, isActive) {
        const step = document.getElementById(`step-${stepIndex}`);
        const now = new Date();
        const timeString = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

        if (isActive) {
            // Mark previous steps as completed
            for (let i = 1; i < stepIndex; i++) {
                document.getElementById(`step-${i}`).classList.add('completed');
                document.getElementById(`step-${i}`).classList.remove('active');
            }
            step.classList.add('active');
            step.querySelector('.time').textContent = timeString;
        }
    }

    window.finishTracking = () => {
        clearInterval(trackingInterval);
        document.getElementById('tracking-progress').style.width = '100%';
        updateStatusStep(4, true);
        setTimeout(() => showView('rating-view'), 500);
    };

    // Rating Logic
    const starContainers = document.querySelectorAll('.stars');
    starContainers.forEach(container => {
        const stars = container.querySelectorAll('span');
        stars.forEach(star => {
            star.addEventListener('click', () => {
                const value = parseInt(star.dataset.value);
                // Reset
                stars.forEach(s => s.classList.remove('active'));
                // Set active up to clicked star
                stars.forEach(s => {
                    if (parseInt(s.dataset.value) <= value) {
                        s.classList.add('active');
                    }
                });
            });
        });
    });

    window.submitRating = () => {
        showToast('Cảm ơn đánh giá của bạn! ❤️');
        setTimeout(() => {
            showView('home-view');
        }, 1500);
    };

    // --- FAVORITES LOGIC ---
    window.toggleFavorite = (event, btn, name, price, icon) => {
        event.stopPropagation(); // Prevent opening modal

        const index = favorites.findIndex(f => f.name === name);
        if (index === -1) {
            favorites.push({ name, price, icon });
            btn.classList.add('active');
            showToast(`Đã thêm "${name}" vào Yêu thích ❤️`);
        } else {
            favorites.splice(index, 1);
            btn.classList.remove('active');
            showToast(`Đã bỏ "${name}" khỏi Yêu thích 💔`);
        }
    };

    // ... (renderFavorites is missing, need to add it back if it was lost, but let's focus on what's here)
    // Wait, renderFavorites IS missing from the current file view! I need to add it back.

    function renderFavorites() {
        const container = document.getElementById('favorites-view');
        const header = container.querySelector('header');
        container.innerHTML = '';
        container.appendChild(header);

        if (favorites.length === 0) {
            const placeholder = document.createElement('div');
            placeholder.className = 'content-placeholder';
            placeholder.innerHTML = `
                <p>Bạn chưa có món ăn yêu thích nào.</p>
                <button class="cta-btn" onclick="showView('home-view')">Khám phá ngay</button>
            `;
            container.appendChild(placeholder);
            return;
        }

        const list = document.createElement('div');
        list.className = 'food-list';
        list.style.padding = '20px';

        favorites.forEach(item => {
            const card = document.createElement('div');
            card.className = 'food-card';
            card.onclick = () => openModal(item);
            card.innerHTML = `
                <div class="food-img" style="background-color: #f5f5f5;">${item.icon}</div>
                <div class="food-info">
                    <h4>${item.name}</h4>
                    <div class="price-row">
                        <span class="price">${item.price.toLocaleString()}đ</span>
                        <button class="add-btn" onclick="event.stopPropagation(); addToCart('${item.name}', ${item.price})">+</button>
                    </div>
                </div>
                <div class="fav-btn active" onclick="toggleFavorite(event, this, '${item.name}', ${item.price}, '${item.icon}'); renderFavorites();">❤</div>
            `;
            list.appendChild(card);
        });
        container.appendChild(list);
    }

    // Category selection & Filtering
    const categories = document.querySelectorAll('.category-item');
    categories.forEach(cat => {
        cat.addEventListener('click', () => {
            // Active state
            categories.forEach(c => c.classList.remove('active'));
            cat.classList.add('active');

            // Filtering
            const selectedCategory = cat.dataset.category;
            const foodCards = document.querySelectorAll('.food-list .food-card');

            foodCards.forEach(card => {
                // Only filter items in home-view
                if (!card.closest('#home-view')) return;

                const cardCategory = card.dataset.category;
                if (selectedCategory === 'All' || cardCategory === selectedCategory) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    updateBadge();
});

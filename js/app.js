// Config & Settings
let SETTINGS = {
    whatsapp: "213796166456",
    mode: "whatsapp",
    webhook: ""
};

const STORE_NAME = "Yahia Store";

// Load settings from LocalStorage
const savedSettings = localStorage.getItem('yahia_settings');
if (savedSettings) {
    SETTINGS = JSON.parse(savedSettings);
}

// State
let currentProduct = null;
let quantity = 1;
let storeProducts = [...products];

// Load products from LocalStorage
const savedProducts = localStorage.getItem('yahia_products');
if (savedProducts) {
    storeProducts = JSON.parse(savedProducts);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    initEventListeners();
});

function renderProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;

    if (storeProducts.length === 0) {
        container.innerHTML = '<div class="col-span-full text-center py-12 text-gray-400">لا توجد منتجات حالياً.</div>';
        return;
    }

    container.innerHTML = storeProducts.map(product => `
        <div class="product-card bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer" onclick="openProduct(${product.id})">
            <div class="relative aspect-square overflow-hidden bg-gray-50">
                <img src="${product.image}" alt="${product.name}" class="product-image w-full h-full object-cover" loading="lazy">
                ${product.badge ? `<span class="absolute top-4 right-4 bg-black text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">${product.badge}</span>` : ''}
            </div>
            <div class="p-6">
                <h3 class="font-bold text-lg mb-2 text-gray-800 line-clamp-1">${product.name}</h3>
                <div class="flex items-center gap-3 mb-4">
                    <span class="text-xl font-black text-black">${product.price} د.ج</span>
                    ${product.oldPrice ? `<span class="text-sm text-gray-300 line-through">${product.oldPrice} د.ج</span>` : ''}
                </div>
                <button class="w-full bg-black text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 group-hover:bg-gray-800 transition-all active:scale-95">
                    <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                    اطلب الآن
                </button>
            </div>
        </div>
    `).join('');
    
    // Refresh icons
    lucide.createIcons();
}

function openProduct(id) {
    currentProduct = storeProducts.find(p => p.id === id);
    if (!currentProduct) return;
    
    quantity = 1;
    
    const modal = document.getElementById('product-modal');
    const content = document.getElementById('modal-content');
    
    content.innerHTML = `
        <div class="flex flex-col md:flex-row max-h-[90vh] overflow-y-auto md:overflow-hidden">
            <div class="w-full md:w-1/2 aspect-square bg-gray-50">
                <img src="${currentProduct.image}" class="w-full h-full object-cover" alt="${currentProduct.name}" loading="lazy">
            </div>
            <div class="p-6 md:p-8 w-full md:w-1/2 flex flex-col justify-between bg-white">
                <div>
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-2xl font-black text-gray-900 leading-tight">${currentProduct.name}</h2>
                    </div>
                    <p class="text-gray-500 text-sm mb-6 leading-relaxed">${currentProduct.description || 'لا يوجد وصف متوفر لهذا المنتج.'}</p>
                    
                    <div class="flex items-center gap-4 mb-8">
                        <span class="text-3xl font-black text-black">${currentProduct.price} د.ج</span>
                        ${currentProduct.oldPrice ? `<span class="text-lg text-gray-300 line-through">${currentProduct.oldPrice} د.ج</span>` : ''}
                    </div>

                    <div class="flex items-center gap-4 mb-8">
                        <span class="font-bold text-sm">الكمية:</span>
                        <div class="flex items-center border border-gray-100 rounded-2xl bg-gray-50 p-1">
                            <button onclick="updateQty(-1)" class="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm hover:text-gray-500 transition-colors"><i data-lucide="minus" class="w-4 h-4"></i></button>
                            <span id="qty-display" class="w-12 text-center font-bold text-lg">${quantity}</span>
                            <button onclick="updateQty(1)" class="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm hover:text-gray-500 transition-colors"><i data-lucide="plus" class="w-4 h-4"></i></button>
                        </div>
                    </div>
                </div>

                <div class="space-y-4 pt-4 border-t border-gray-50">
                    <div id="order-form-container" class="hidden space-y-3 mb-4 animate-in slide-in-from-bottom duration-300">
                        <input type="text" id="cust-name" placeholder="الاسم الكامل" class="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:border-black transition-all">
                        <input type="tel" id="cust-phone" placeholder="رقم الهاتف" class="w-full p-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:border-black transition-all">
                    </div>
                    
                    <button id="main-order-btn" onclick="processOrder()" class="w-full bg-black text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-gray-800 active:scale-95 transition-all shadow-xl shadow-gray-100">
                        <i data-lucide="zap" class="w-5 h-5"></i>
                        <span>تأكيد الطلب الآن</span>
                    </button>
                    <p class="text-[10px] text-center text-gray-400 uppercase tracking-widest">توصيل سريع • دفع عند الاستلام</p>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    lucide.createIcons();
}

function closeModal() {
    const modal = document.getElementById('product-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = 'auto';
}

window.updateQty = function(val) {
    quantity = Math.max(1, quantity + val);
    const display = document.getElementById('qty-display');
    if (display) display.innerText = quantity;
}

window.processOrder = function() {
    if (!currentProduct) return;

    const formContainer = document.getElementById('order-form-container');
    const orderBtn = document.getElementById('main-order-btn');

    // If Google Sheets mode, we need customer info
    if (SETTINGS.mode === 'sheets' && formContainer.classList.contains('hidden')) {
        formContainer.classList.remove('hidden');
        orderBtn.innerHTML = '<i data-lucide="check-circle" class="w-5 h-5"></i> إرسال الطلب';
        lucide.createIcons();
        return;
    }

    // Validation for Sheets Mode
    let customerName = "";
    let customerPhone = "";
    if (SETTINGS.mode === 'sheets') {
        customerName = document.getElementById('cust-name').value.trim();
        customerPhone = document.getElementById('cust-phone').value.trim();
        if (!customerName || !customerPhone) {
            alert("يرجى ملء جميع الخانات");
            return;
        }
    }

    // Anti-spam protection
    const lastOrder = localStorage.getItem('last_order_time');
    const now = Date.now();
    if (lastOrder && (now - lastOrder < 10000)) { // 10 seconds cooldown
        alert("يرجى الانتظار قليلاً قبل إرسال طلب آخر.");
        return;
    }

    orderBtn.disabled = true;
    orderBtn.classList.add('opacity-50', 'cursor-not-allowed');

    if (SETTINGS.mode === 'sheets') {
        sendToGoogleSheets(customerName, customerPhone);
    } else {
        orderViaWhatsApp();
    }
}

function orderViaWhatsApp() {
    localStorage.setItem('last_order_time', Date.now());
    
    const message = `مرحباً ${STORE_NAME}،
أريد طلب المنتج التالي:
- المنتج: ${currentProduct.name}
- السعر: ${currentProduct.price} د.ج
- الكمية: ${quantity}
- المجموع: ${currentProduct.price * quantity} د.ج

شكراً!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${SETTINGS.whatsapp}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    
    setTimeout(() => {
        closeModal();
        resetOrderButton();
    }, 1000);
}

function sendToGoogleSheets(name, phone) {
    if (!SETTINGS.webhook) {
        alert("خطأ: لم يتم ضبط عنوان Webhook في الإعدادات.");
        resetOrderButton();
        return;
    }

    const data = {
        date: new Date().toLocaleString('ar-DZ'),
        product: currentProduct.name,
        price: currentProduct.price,
        qty: quantity,
        total: currentProduct.price * quantity,
        customer: name,
        phone: phone
    };

    fetch(SETTINGS.webhook, {
        method: 'POST',
        mode: 'no-cors', // Apps Script often requires no-cors for simple posts
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(() => {
        localStorage.setItem('last_order_time', Date.now());
        alert("تم إرسال طلبك بنجاح! سنتصل بك قريباً.");
        closeModal();
    })
    .catch(err => {
        console.error(err);
        alert("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة لاحقاً.");
    })
    .finally(() => {
        resetOrderButton();
    });
}

function resetOrderButton() {
    const orderBtn = document.getElementById('main-order-btn');
    if (orderBtn) {
        orderBtn.disabled = false;
        orderBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        orderBtn.innerHTML = '<i data-lucide="zap" class="w-5 h-5"></i> <span>تأكيد الطلب الآن</span>';
        lucide.createIcons();
    }
}

function initEventListeners() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

const cartStorageKey = 'hoyoshop-cart';
const cart = JSON.parse(localStorage.getItem(cartStorageKey) || '{}');
const totalElements = document.querySelectorAll('.total-sum, .order-total');

function updateTotal() {
    const total = Object.values(cart).reduce((sum, item) => {
        return sum + item.quantity * item.price;
    }, 0);

    document.querySelectorAll('.total-sum').forEach((element) => {
        element.textContent = String(total);
    });
    document.querySelectorAll('.order-total').forEach((element) => {
        element.textContent = `${total} руб.`;
    });
}

function setProductQuantity(card, quantity) {
    const productId = card.dataset.productId;
    const price = Number(card.dataset.price);
    const quantityControl = card.querySelector('.quantity-control');
    const buyButton = card.querySelector('.buy-button');

    card.querySelector('.quantity-value').textContent = String(quantity);
    quantityControl.hidden = quantity === 0;
    buyButton.hidden = quantity > 0;

    if (quantity === 0) {
        delete cart[productId];
    } else {
        cart[productId] = { quantity, price };
    }

    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    updateTotal();
}

const productCards = document.querySelectorAll('.product-card');

productCards.forEach((card) => {
    const quantityControl = card.querySelector('.quantity-control');
    const buyButton = document.createElement('button');
    buyButton.type = 'button';
    buyButton.className = 'buy-button';
    buyButton.dataset.addToCart = '';
    buyButton.textContent = 'Купить';
    buyButton.setAttribute('aria-label', 'Купить товар');

    if (quantityControl) {
        card.insertBefore(buyButton, quantityControl);
    } else {
        card.appendChild(buyButton);
    }

    const quantity = cart[card.dataset.productId]?.quantity || 0;
    if (quantityControl) {
        quantityControl.hidden = quantity === 0;
    }
    buyButton.hidden = quantity > 0;
    const quantityElement = card.querySelector('.quantity-value');
    if (quantityElement) {
        quantityElement.textContent = String(quantity);
    }
});

const productsGrid = document.querySelector('.products-grid');
if (productsGrid) {
    productsGrid.addEventListener('click', (event) => {
        const button = event.target.closest('[data-add-to-cart], [data-quantity-change]');
        if (!button) {
            return;
        }

        const card = button.closest('.product-card');
        const currentQuantity = cart[card.dataset.productId]?.quantity || 0;
        const change = button.hasAttribute('data-add-to-cart')
            ? 1
            : Number(button.dataset.quantityChange);
        setProductQuantity(card, Math.max(0, currentQuantity + change));
    });
}

const cancelButton = document.querySelector('.btn-cancel');
if (cancelButton) {
    cancelButton.addEventListener('click', () => {
        Object.keys(cart).forEach((productId) => {
            delete cart[productId];
        });
        productCards.forEach((card) => {
            if (card.querySelector('.quantity-value')) {
                card.querySelector('.quantity-value').textContent = '0';
            }
            if (card.querySelector('.quantity-control')) {
                card.querySelector('.quantity-control').hidden = true;
            }
            if (card.querySelector('.buy-button')) {
                card.querySelector('.buy-button').hidden = false;
            }
        });
        localStorage.removeItem(cartStorageKey);
        updateTotal();
    });
}

updateTotal();

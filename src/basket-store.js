(function () {
    const STORAGE_KEY = 'peaky_basket_v1';
    const COUPON_KEY = 'peaky_coupon_v1';

    function getItems() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = JSON.parse(raw || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveItems(items) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (e) {}
        syncBadge();
    }

    function addItem(newItem) {
        const items = getItems();
        const normColor = (newItem.color || '').toLowerCase();
        const normSize = (newItem.size || '').toLowerCase();
        const existingIdx = items.findIndex(it =>
            it.id === newItem.id &&
            (it.color || '').toLowerCase() === normColor &&
            (it.size || '').toLowerCase() === normSize
        );
        const addQty = Math.max(1, Number(newItem.qty) || 1);
        if (existingIdx !== -1) {
            items[existingIdx].qty = Math.min(10, (Number(items[existingIdx].qty) || 1) + addQty);
        } else {
            items.push({
                id: newItem.id,
                name: newItem.name,
                image: newItem.image,
                color: newItem.color || '',
                size: newItem.size || '',
                price: Number(newItem.price) || 0,
                regularPrice: Number(newItem.regularPrice || newItem.price) || 0,
                onSale: Boolean(newItem.onSale),
                qty: addQty
            });
        }
        saveItems(items);
        return items;
    }

    function updateQty(index, qty) {
        const items = getItems();
        if (index < 0 || index >= items.length) return items;
        const cleanQty = Math.max(1, Math.min(10, Number(qty) || 1));
        items[index].qty = cleanQty;
        saveItems(items);
        return items;
    }

    function removeItem(index) {
        const items = getItems();
        if (index < 0 || index >= items.length) return items;
        items.splice(index, 1);
        saveItems(items);
        return items;
    }

    function clear() {
        saveItems([]);
        setCoupon('');
    }

    function getTotalCount() {
        return getItems().reduce((sum, it) => sum + (Number(it.qty) || 1), 0);
    }

    function getSubtotal() {
        return getItems().reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);
    }

    function getCoupon() {
        try {
            return (localStorage.getItem(COUPON_KEY) || '').trim().toUpperCase();
        } catch (e) {
            return '';
        }
    }

    function setCoupon(code) {
        try {
            localStorage.setItem(COUPON_KEY, (code || '').trim().toUpperCase());
        } catch (e) {}
    }

    function getDiscountAmount() {
        const code = getCoupon();
        if (code !== 'TAKE10') return 0;
        const eligible = getItems().reduce((sum, it) => {
            if (it.onSale) return sum;
            return sum + (Number(it.price) || 0) * (Number(it.qty) || 1);
        }, 0);
        return Number((eligible * 0.1).toFixed(2));
    }

    function syncBadge() {
        const count = getTotalCount();
        const badge = document.getElementById('bag-count');
        if (!badge) return;
        badge.textContent = String(count);
        if (count > 0) {
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    window.PeakyBasket = {
        getItems,
        saveItems,
        addItem,
        updateQty,
        removeItem,
        clear,
        getTotalCount,
        getSubtotal,
        getCoupon,
        setCoupon,
        getDiscountAmount,
        syncBadge
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncBadge);
    } else {
        syncBadge();
    }
})();

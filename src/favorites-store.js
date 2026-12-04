(function () {
    const STORAGE_KEY = 'peaky_favorites_v1';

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
        syncUI();
    }

    function hasItem(id) {
        if (!id) return false;
        return getItems().some(it => it.id === id);
    }

    function toggleItem(item) {
        if (!item || !item.id) return { added: false, items: getItems() };
        const items = getItems();
        const existingIdx = items.findIndex(it => it.id === item.id);
        let added = false;
        if (existingIdx !== -1) {
            items.splice(existingIdx, 1);
            added = false;
        } else {
            items.push({
                id: item.id,
                name: item.name || '',
                image: item.image || '',
                color: item.color || '',
                price: Number(item.price) || 0,
                regularPrice: Number(item.regularPrice || item.price) || 0,
                onSale: Boolean(item.onSale)
            });
            added = true;
        }
        saveItems(items);
        return { added, items };
    }

    function removeItem(id) {
        const next = getItems().filter(it => it.id !== id);
        saveItems(next);
        return next;
    }

    function clear() {
        saveItems([]);
    }

    function getCount() {
        return getItems().length;
    }

    function showToast(msg) {
        let toast = document.getElementById('bag-toast') || document.getElementById('peaky-fav-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'peaky-fav-toast';
            toast.className = 'hidden fixed bottom-6 right-6 z-50 bg-black text-white px-5 py-3 text-xs font-courier-prime shadow-lg border border-neutral-700';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.remove('hidden');
        clearTimeout(window._favToastTimer);
        window._favToastTimer = setTimeout(() => toast.classList.add('hidden'), 2500);
    }

    function syncBadge() {
        const count = getCount();
        const badge = document.getElementById('fav-count');
        if (!badge) return;
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.textContent = '0';
            badge.classList.add('hidden');
        }
    }

    function applyHeartVisual(btn, active) {
        const icon = btn.querySelector('i');
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (icon) {
            if (active) {
                icon.classList.remove('fa-regular', 'text-black');
                icon.classList.add('fa-solid', 'text-brand-topbar');
            } else {
                icon.classList.remove('fa-solid', 'text-brand-topbar');
                icon.classList.add('fa-regular', 'text-black');
            }
        }
    }

    function syncButtons() {
        document.querySelectorAll('[data-fav-toggle]').forEach(btn => {
            const id = btn.getAttribute('data-fav-id');
            applyHeartVisual(btn, hasItem(id));
        });
    }

    function syncUI() {
        syncBadge();
        syncButtons();
        window.dispatchEvent(new CustomEvent('peaky:favorites-changed', { detail: { items: getItems() } }));
    }

    document.addEventListener('click', e => {
        const btn = e.target.closest('[data-fav-toggle]');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-fav-id') || '';
        const name = btn.getAttribute('data-fav-name') || 'Item';
        const image = btn.getAttribute('data-fav-image') || '';
        const color = btn.getAttribute('data-fav-color') || '';
        const price = Number(btn.getAttribute('data-fav-price') || 0);
        const regularPrice = Number(btn.getAttribute('data-fav-regular-price') || price || 0);
        const onSale = btn.getAttribute('data-fav-on-sale') === 'true';
        const res = toggleItem({ id, name, image, color, price, regularPrice, onSale });
        showToast(res.added ? `Added ${name} to favourites` : `Removed ${name} from favourites`);
    });

    window.PeakyFavorites = {
        getItems,
        saveItems,
        hasItem,
        toggleItem,
        removeItem,
        clear,
        getCount,
        syncBadge,
        syncButtons,
        applyHeartVisual,
        showToast
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncUI);
    } else {
        syncUI();
    }
})();

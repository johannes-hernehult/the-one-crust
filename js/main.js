(() => {
    "use strict";

    const CART_STORAGE_KEY = "the-one-crust-cart";
    const THEME_STORAGE_KEY = "the-one-crust-theme";

    function isValidCartItem(item) {
        if (!item || typeof item !== "object") return false;

        const price = Number(item.price);
        const quantity = Number(item.quantity);
        return (
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            Number.isFinite(price) &&
            price >= 0 &&
            Number.isInteger(quantity) &&
            quantity > 0
        );
    }

    function readCart() {
        try {
            const rawCart = JSON.parse(
                localStorage.getItem(CART_STORAGE_KEY) ?? "[]",
            );
            if (!Array.isArray(rawCart)) return [];

            return rawCart.filter(isValidCartItem).map((item) => ({
                id: item.id,
                name: item.name,
                price: Number(item.price),
                quantity: Number(item.quantity),
            }));
        } catch {
            return [];
        }
    }

    function writeCart(cart) {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
            return true;
        } catch {
            return false;
        }
    }

    function getCartItemCount(cart = readCart()) {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    window.TheOneCrust = {
        cart: {
            storageKey: CART_STORAGE_KEY,
            read: readCart,
            write: writeCart,
            getItemCount: getCartItemCount,
        },
    };

    function initCartCount() {
        const cartCountElement = document.querySelector("[data-cart-count]");
        if (!cartCountElement) return;

        const cartLink = cartCountElement.closest("a");

        function renderCartCount(count = getCartItemCount()) {
            const safeCount =
                Number.isInteger(count) && count >= 0
                    ? count
                    : getCartItemCount();
            cartCountElement.textContent = String(safeCount);
            cartLink?.setAttribute(
                "aria-label",
                `Cart, ${safeCount} ${safeCount === 1 ? "item" : "items"}`,
            );
        }

        renderCartCount();

        document.addEventListener("cartchange", (event) => {
            renderCartCount(event.detail?.count);
        });

        window.addEventListener("storage", (event) => {
            if (event.key === CART_STORAGE_KEY) renderCartCount();
        });
    }

    function initCopyright() {
        const yearElement = document.getElementById("copyright-year");
        if (!yearElement) return;

        yearElement.textContent = String(new Date().getFullYear());
    }

    function initTheme() {
        const themeToggle = document.querySelector(".navbar__theme-toggle");
        if (!themeToggle) return;

        const root = document.documentElement;

        function applyTheme(isDark) {
            if (isDark) {
                root.dataset.theme = "dark";
            } else {
                delete root.dataset.theme;
            }
            themeToggle.textContent = isDark ? "Dark mode" : "Light mode";
            themeToggle.setAttribute("aria-pressed", String(isDark));
            themeToggle.setAttribute(
                "aria-label",
                isDark
                    ? "Dark mode: Mordor theme active. Switch to light mode"
                    : "Light mode: Bree theme active. Switch to dark mode",
            );
        }

        function persistTheme(isDark) {
            try {
                localStorage.setItem(
                    THEME_STORAGE_KEY,
                    isDark ? "dark" : "light",
                );
            } catch {
                // Theme still applies for the current page view.
            }
        }

        // The inline head script sets the initial theme; sync button state to match.
        applyTheme(root.dataset.theme === "dark");

        themeToggle.addEventListener("click", () => {
            const nextIsDark = root.dataset.theme !== "dark";
            applyTheme(nextIsDark);
            persistTheme(nextIsDark);
        });

        // Keep other open tabs in sync.
        window.addEventListener("storage", (event) => {
            if (event.key === THEME_STORAGE_KEY) {
                applyTheme(event.newValue === "dark");
            }
        });
    }

    function initNavigation() {
        const navbar = document.querySelector(".navbar");
        const menuToggle = navbar?.querySelector(".navbar__toggle");
        const navbarMenu = navbar?.querySelector(".navbar__menu");
        if (!navbar || !menuToggle || !navbarMenu) return;

        function isMenuOpen() {
            return menuToggle.getAttribute("aria-expanded") === "true";
        }

        function setNavigationOpen(isOpen) {
            navbarMenu.classList.toggle("is-open", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation menu" : "Open navigation menu",
            );
        }

        navbar.classList.add("navbar--enhanced");
        menuToggle.hidden = false;

        menuToggle.addEventListener("click", () => {
            setNavigationOpen(!isMenuOpen());
        });

        navbarMenu.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                setNavigationOpen(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && isMenuOpen()) {
                setNavigationOpen(false);
                menuToggle.focus();
            }
        });
    }

    initCopyright();
    initCartCount();
    initTheme();
    initNavigation();
})();

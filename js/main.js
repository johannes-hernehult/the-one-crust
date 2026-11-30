function initCopyright() {
    const yearEl = document.getElementById("copyright-year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

function initTheme() {
    const themeToggle = document.querySelector(".navbar__theme-toggle");
    if (!themeToggle) return;

    const root = document.documentElement;
    const storageKey = "the-one-crust-theme";

    function applyTheme(isDark) {
        if (isDark) {
            root.dataset.theme = "dark";
        } else {
            delete root.dataset.theme;
        }
        themeToggle.textContent = isDark ? "Dark mode" : "Light mode";
        themeToggle.setAttribute("aria-pressed", String(isDark));
    }

    // The head script already set the theme; just sync the button state.
    applyTheme(root.dataset.theme === "dark");

    themeToggle.addEventListener("click", () => {
        const isDark = root.dataset.theme !== "dark";
        applyTheme(isDark);
        try {
            localStorage.setItem(storageKey, isDark ? "dark" : "light");
        } catch {
            // Theme still applies for this page view.
        }
    });

    // Keep other open tabs in sync.
    window.addEventListener("storage", (event) => {
        if (event.key === storageKey) applyTheme(event.newValue === "dark");
    });
}

function initNavigation() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    const menuToggle = navbar.querySelector(".navbar__toggle");
    const navbarMenu = navbar.querySelector(".navbar__menu");
    if (!menuToggle || !navbarMenu) return;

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
        setNavigationOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    navbarMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setNavigationOpen(false));
    });

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            menuToggle.getAttribute("aria-expanded") === "true"
        ) {
            setNavigationOpen(false);
            menuToggle.focus();
        }
    });
}

initCopyright();
initTheme();
initNavigation();

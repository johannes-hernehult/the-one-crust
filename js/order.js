function initOrderForm() {
    const menuGrid = document.querySelector(".menu__grid");
    const cartList = document.getElementById("cart-items");
    const emptyMessage = document.getElementById("cart-empty");
    const cartTotal = document.getElementById("cart-total");
    const orderForm = document.getElementById("order-form");
    const submitButton = document.getElementById("order-submit");
    const orderStatus = document.getElementById("order-status");
    const pickupFields = document.getElementById("pickup-fields");
    const tableFields = document.getElementById("table-fields");

    if (
        !menuGrid ||
        !cartList ||
        !emptyMessage ||
        !cartTotal ||
        !orderForm ||
        !submitButton ||
        !orderStatus ||
        !pickupFields ||
        !tableFields
    ) {
        return;
    }

    const storageKey = "the-one-crust-cart";
    const minimumDateTime = new Date(
        Date.now() - new Date().getTimezoneOffset() * 60_000,
    )
        .toISOString()
        .slice(0, 16);
    orderForm.querySelectorAll('input[type="datetime-local"]').forEach((input) => {
        input.min = minimumDateTime;
    });

    let cart = loadCart();

    function loadCart() {
        try {
            const savedCart = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
            if (!Array.isArray(savedCart)) return [];

            return savedCart.filter(
                (item) =>
                    item &&
                    typeof item.id === "string" &&
                    typeof item.name === "string" &&
                    Number.isFinite(Number(item.price)) &&
                    Number(item.price) >= 0 &&
                    Number.isInteger(Number(item.quantity)) &&
                    Number(item.quantity) > 0,
            ).map((item) => ({
                id: item.id,
                name: item.name,
                price: Number(item.price),
                quantity: Number(item.quantity),
            }));
        } catch {
            return [];
        }
    }

    function getItemCount() {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    function formatPrice(price) {
        return `${price}kr`;
    }

    function saveCart() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(cart));
        } catch {
            orderStatus.textContent =
                "Your cart is available for this visit, but could not be saved on this device.";
        }
        document.dispatchEvent(
            new CustomEvent("cartchange", { detail: { count: getItemCount() } }),
        );
    }

    function createCartItem(item) {
        const listItem = document.createElement("li");
        listItem.className = "order__item";

        const details = document.createElement("div");
        details.className = "order__item-details";
        const name = document.createElement("strong");
        name.textContent = item.name;
        const unitPrice = document.createElement("span");
        unitPrice.textContent = `${formatPrice(item.price)} each`;
        details.append(name, unitPrice);

        const controls = document.createElement("div");
        controls.className = "order__item-controls";
        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.dataset.cartAction = "decrease";
        decreaseButton.dataset.itemId = item.id;
        decreaseButton.setAttribute("aria-label", `Decrease ${item.name} quantity`);
        decreaseButton.textContent = "−";

        const quantity = document.createElement("span");
        quantity.className = "order__quantity";
        quantity.setAttribute("aria-label", `Quantity: ${item.quantity}`);
        quantity.textContent = String(item.quantity);

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.dataset.cartAction = "increase";
        increaseButton.dataset.itemId = item.id;
        increaseButton.setAttribute("aria-label", `Increase ${item.name} quantity`);
        increaseButton.textContent = "+";

        controls.append(decreaseButton, quantity, increaseButton);

        const lineTotal = document.createElement("strong");
        lineTotal.className = "order__item-total";
        lineTotal.textContent = formatPrice(item.price * item.quantity);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "order__remove";
        removeButton.dataset.cartAction = "remove";
        removeButton.dataset.itemId = item.id;
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);

        listItem.append(details, controls, lineTotal, removeButton);
        return listItem;
    }

    function renderCart() {
        cartList.replaceChildren(...cart.map(createCartItem));
        emptyMessage.hidden = cart.length > 0;
        cartList.hidden = cart.length === 0;
        cartTotal.textContent = formatPrice(
            cart.reduce((total, item) => total + item.price * item.quantity, 0),
        );
        submitButton.disabled = cart.length === 0;
    }

    function setOrderMethod(method) {
        const isPickup = method === "pickup";
        pickupFields.hidden = !isPickup;
        tableFields.hidden = isPickup;

        [pickupFields, tableFields].forEach((fields) => {
            const isActive = fields === (isPickup ? pickupFields : tableFields);
            fields.querySelectorAll("input, select").forEach((input) => {
                input.disabled = !isActive;
                input.required = isActive;
            });
        });
        orderStatus.textContent = "";
    }

    menuGrid.addEventListener("click", (event) => {
        const addButton = event.target.closest(".item__add-button");
        if (!addButton) return;

        const product = addButton.closest(".menu__item");
        const name = product?.querySelector("h3")?.textContent.trim();
        const priceText = product?.querySelector(".item__price")?.textContent ?? "";
        const price = Number.parseInt(priceText.replace(/[^\d]/g, ""), 10);
        if (!name || !Number.isFinite(price)) return;

        const id = name.toLocaleLowerCase();
        const existingItem = cart.find((item) => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }

        orderStatus.textContent = `${name} added to your cart.`;
        renderCart();
        saveCart();
    });

    cartList.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-cart-action]");
        if (!button) return;

        const item = cart.find((cartItem) => cartItem.id === button.dataset.itemId);
        if (!item) return;

        if (button.dataset.cartAction === "remove" ||
            (button.dataset.cartAction === "decrease" && item.quantity === 1)) {
            cart = cart.filter((cartItem) => cartItem.id !== item.id);
        } else if (button.dataset.cartAction === "decrease") {
            item.quantity -= 1;
        } else if (button.dataset.cartAction === "increase") {
            item.quantity += 1;
        }

        orderStatus.textContent = "Your cart has been updated.";
        renderCart();
        saveCart();
    });

    orderForm.querySelectorAll('input[name="orderMethod"]').forEach((input) => {
        input.addEventListener("change", () => setOrderMethod(input.value));
    });

    orderForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (cart.length === 0) {
            orderStatus.textContent = "Add an item to your cart before continuing.";
            return;
        }

        const method = new FormData(orderForm).get("orderMethod");
        const methodLabel = method === "table" ? "table booking" : "pickup order";
        orderStatus.textContent =
            `Your ${methodLabel} request is ready, but this website is not connected to an ordering service yet. Please contact us to confirm it.`;
    });

    window.addEventListener("storage", (event) => {
        if (event.key !== storageKey) return;
        cart = loadCart();
        renderCart();
    });

    setOrderMethod(orderForm.querySelector('input[name="orderMethod"]:checked')?.value);
    renderCart();
}

initOrderForm();

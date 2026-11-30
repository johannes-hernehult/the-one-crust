(() => {
    "use strict";

    function formatPrice(price) {
        return `${price}kr`;
    }

    function getLocalDateTimeMin() {
        const now = new Date();
        return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
            .toISOString()
            .slice(0, 16);
    }

    function createCartActionButton({
        action,
        itemId,
        label,
        text,
        className = "",
    }) {
        const button = document.createElement("button");
        button.type = "button";
        if (className) button.className = className;
        button.dataset.cartAction = action;
        button.dataset.itemId = itemId;
        button.setAttribute("aria-label", label);
        button.textContent = text;
        return button;
    }

    function createCartItemElement(item) {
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

        const decreaseButton = createCartActionButton({
            action: "decrease",
            itemId: item.id,
            label: `Decrease ${item.name} quantity`,
            text: "−",
        });

        const quantity = document.createElement("span");
        quantity.className = "order__quantity";
        quantity.setAttribute("aria-label", `Quantity: ${item.quantity}`);
        quantity.textContent = String(item.quantity);

        const increaseButton = createCartActionButton({
            action: "increase",
            itemId: item.id,
            label: `Increase ${item.name} quantity`,
            text: "+",
        });

        controls.append(decreaseButton, quantity, increaseButton);

        const lineTotal = document.createElement("strong");
        lineTotal.className = "order__item-total";
        lineTotal.textContent = formatPrice(item.price * item.quantity);

        const removeButton = createCartActionButton({
            action: "remove",
            itemId: item.id,
            label: `Remove ${item.name} from cart`,
            text: "Remove",
            className: "order__remove",
        });

        listItem.append(details, controls, lineTotal, removeButton);
        return listItem;
    }

    function parseMenuItem(menuItem) {
        const name = menuItem?.querySelector("h3")?.textContent.trim();
        const priceText =
            menuItem?.querySelector(".item__price")?.textContent ?? "";
        const price = Number.parseInt(priceText.replace(/[^\d]/g, ""), 10);
        if (!name || !Number.isFinite(price)) return null;

        return {
            id: name.toLocaleLowerCase(),
            name,
            price,
        };
    }

    function initOrderForm() {
        const cartStore = window.TheOneCrust?.cart;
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
            !cartStore ||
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

        const minimumDateTime = getLocalDateTimeMin();
        orderForm
            .querySelectorAll('input[type="datetime-local"]')
            .forEach((input) => {
                input.min = minimumDateTime;
            });

        let cart = cartStore.read();

        function renderCart() {
            const isEmpty = cart.length === 0;
            cartList.replaceChildren(...cart.map(createCartItemElement));
            emptyMessage.hidden = !isEmpty;
            cartList.hidden = isEmpty;

            const total = cart.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0,
            );
            cartTotal.textContent = formatPrice(total);
            submitButton.disabled = isEmpty;
        }

        function saveCart() {
            const saved = cartStore.write(cart);
            if (!saved) {
                orderStatus.textContent =
                    "Your cart is available for this visit, but could not be saved on this device.";
            }
            document.dispatchEvent(
                new CustomEvent("cartchange", {
                    detail: { count: cartStore.getItemCount(cart) },
                }),
            );
        }

        function syncOrderMethod(method) {
            const isPickup = method === "pickup";
            pickupFields.hidden = !isPickup;
            tableFields.hidden = isPickup;

            [pickupFields, tableFields].forEach((fieldGroup) => {
                const isActive =
                    fieldGroup === (isPickup ? pickupFields : tableFields);
                fieldGroup
                    .querySelectorAll("input, select")
                    .forEach((input) => {
                        input.disabled = !isActive;
                        input.required = isActive;
                    });
            });

            orderStatus.textContent = "";
        }

        function handleMenuClick(event) {
            const addButton = event.target.closest(".item__add-button");
            if (!addButton) return;

            const itemData = parseMenuItem(addButton.closest(".menu__item"));
            if (!itemData) return;

            const existingItem = cart.find((item) => item.id === itemData.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ ...itemData, quantity: 1 });
            }

            orderStatus.textContent = `${itemData.name} added to your cart.`;
            renderCart();
            saveCart();
        }

        function handleCartClick(event) {
            const button = event.target.closest("button[data-cart-action]");
            if (!button) return;

            const { cartAction, itemId } = button.dataset;
            const targetItem = cart.find((item) => item.id === itemId);
            if (!targetItem) return;

            switch (cartAction) {
                case "remove":
                    cart = cart.filter((item) => item.id !== targetItem.id);
                    break;
                case "decrease":
                    if (targetItem.quantity <= 1) {
                        cart = cart.filter((item) => item.id !== targetItem.id);
                    } else {
                        targetItem.quantity -= 1;
                    }
                    break;
                case "increase":
                    targetItem.quantity += 1;
                    break;
                default:
                    return;
            }

            orderStatus.textContent = "Your cart has been updated.";
            renderCart();
            saveCart();
        }

        function handleFormSubmit(event) {
            event.preventDefault();
            if (cart.length === 0) {
                orderStatus.textContent =
                    "Add an item to your cart before continuing.";
                return;
            }

            const method = new FormData(orderForm).get("orderMethod");
            const methodLabel =
                method === "table" ? "table booking" : "takeaway pickup";
            orderStatus.textContent = `Your ${methodLabel} request is ready. Online checkout isn't live yet—please call or message us to confirm with the kitchen.`;
        }

        menuGrid.addEventListener("click", handleMenuClick);
        cartList.addEventListener("click", handleCartClick);
        orderForm
            .querySelectorAll('input[name="orderMethod"]')
            .forEach((input) => {
                input.addEventListener("change", () =>
                    syncOrderMethod(input.value),
                );
            });
        orderForm.addEventListener("submit", handleFormSubmit);

        window.addEventListener("storage", (event) => {
            if (event.key !== cartStore.storageKey) return;
            cart = cartStore.read();
            renderCart();
        });

        const selectedMethod = orderForm.querySelector(
            'input[name="orderMethod"]:checked',
        )?.value;
        syncOrderMethod(selectedMethod);
        renderCart();
    }

    initOrderForm();
})();

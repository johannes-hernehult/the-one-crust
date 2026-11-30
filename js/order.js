(() => {
  "use strict";

  const formatPrice = (price) => `${price}kr`;
  const getLineTotal = (item) => item.price * item.quantity;
  const byId = (id) => document.getElementById(id);

  function getLocalDateTimeMin() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 16);
  }

  // Tiny DOM helper: el("div", { className: "x" }, child1, child2)
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  function createCartButton(action, item, { label, text, className = "" }) {
    const button = el("button", { type: "button", textContent: text });
    if (className) button.className = className;
    button.dataset.cartAction = action;
    button.dataset.itemId = item.id;
    button.setAttribute("aria-label", label);
    return button;
  }

  function createCartItemElement(item) {
    const quantity = el("span", {
      className: "order__quantity",
      textContent: String(item.quantity),
    });
    quantity.setAttribute("aria-label", `Quantity: ${item.quantity}`);

    return el(
      "li",
      { className: "order__item" },
      el(
        "div",
        { className: "order__item-details" },
        el("strong", { textContent: item.name }),
        el("span", { textContent: `${formatPrice(item.price)} each` }),
      ),
      el(
        "div",
        { className: "order__item-controls" },
        createCartButton("decrease", item, {
          label: `Decrease ${item.name} quantity`,
          text: "−",
        }),
        quantity,
        createCartButton("increase", item, {
          label: `Increase ${item.name} quantity`,
          text: "+",
        }),
      ),
      el("strong", {
        className: "order__item-total",
        textContent: formatPrice(getLineTotal(item)),
      }),
      createCartButton("remove", item, {
        label: `Remove ${item.name} from cart`,
        text: "Remove",
        className: "order__remove",
      }),
    );
  }

  function parseMenuItem(menuItem) {
    const name = menuItem?.querySelector("h3")?.textContent.trim();
    const priceText =
      menuItem?.querySelector(".item__price")?.textContent ?? "";
    const price = Number.parseInt(priceText.replace(/\D/g, ""), 10);
    if (!name || !Number.isFinite(price)) return null;

    return { id: name.toLocaleLowerCase(), name, price };
  }

  function setFieldGroupActive(fieldGroup, isActive) {
    fieldGroup.hidden = !isActive;
    fieldGroup.querySelectorAll("input, select").forEach((input) => {
      input.disabled = !isActive;
      input.required = isActive;
    });
  }

  function initOrderForm() {
    const cartStore = window.TheOneCrust?.cart;
    const elements = {
      menuGrid: document.querySelector(".menu__grid"),
      cartList: byId("cart-items"),
      emptyMessage: byId("cart-empty"),
      cartTotal: byId("cart-total"),
      orderForm: byId("order-form"),
      submitButton: byId("order-submit"),
      orderStatus: byId("order-status"),
      pickupFields: byId("pickup-fields"),
      tableFields: byId("table-fields"),
    };

    if (!cartStore || Object.values(elements).some((element) => !element)) {
      return;
    }

    const {
      menuGrid,
      cartList,
      emptyMessage,
      cartTotal,
      orderForm,
      submitButton,
      orderStatus,
      pickupFields,
      tableFields,
    } = elements;

    let cart = cartStore.read();

    // --- Cart state ---

    function renderCart() {
      const isEmpty = cart.length === 0;
      cartList.replaceChildren(...cart.map(createCartItemElement));
      cartList.hidden = isEmpty;
      emptyMessage.hidden = !isEmpty;
      cartTotal.textContent = formatPrice(
        cart.reduce((sum, item) => sum + getLineTotal(item), 0),
      );
      submitButton.disabled = isEmpty;
    }

    function saveCart() {
      if (!cartStore.write(cart)) {
        orderStatus.textContent =
          "Your cart is available for this visit, but could not be saved on this device.";
      }
      document.dispatchEvent(
        new CustomEvent("cartchange", {
          detail: { count: cartStore.getItemCount(cart) },
        }),
      );
    }

    // Announce a change, re-render, persist.
    function commitCartChange(message) {
      orderStatus.textContent = message;
      renderCart();
      saveCart();
    }

    function removeFromCart(item) {
      cart = cart.filter((cartItem) => cartItem.id !== item.id);
    }

    const cartActions = {
      remove: removeFromCart,
      increase: (item) => {
        item.quantity += 1;
      },
      decrease: (item) => {
        if (item.quantity <= 1) removeFromCart(item);
        else item.quantity -= 1;
      },
    };

    // --- Event handlers ---

    function handleMenuClick(event) {
      const addButton = event.target.closest(".item__add-button");
      if (!addButton) return;

      const menuItem = parseMenuItem(addButton.closest(".menu__item"));
      if (!menuItem) return;

      const existing = cart.find((item) => item.id === menuItem.id);
      if (existing) existing.quantity += 1;
      else cart.push({ ...menuItem, quantity: 1 });

      commitCartChange(`${menuItem.name} added to your cart.`);
    }

    function handleCartClick(event) {
      const button = event.target.closest("button[data-cart-action]");
      if (!button) return;

      const { cartAction, itemId } = button.dataset;
      const item = cart.find((cartItem) => cartItem.id === itemId);
      const applyAction = cartActions[cartAction];
      if (!item || !applyAction) return;

      applyAction(item);
      commitCartChange("Your cart has been updated.");
    }

    function syncOrderMethod(method) {
      const isPickup = method === "pickup";
      setFieldGroupActive(pickupFields, isPickup);
      setFieldGroupActive(tableFields, !isPickup);
      orderStatus.textContent = "";
    }

    function handleFormSubmit(event) {
      event.preventDefault();
      orderStatus.textContent =
        "Online ordering isn't connected yet. Please call or message us to place your order.";
    }

    // --- Setup ---

    const minimumDateTime = getLocalDateTimeMin();
    orderForm
      .querySelectorAll('input[type="datetime-local"]')
      .forEach((input) => {
        input.min = minimumDateTime;
      });

    menuGrid.addEventListener("click", handleMenuClick);
    cartList.addEventListener("click", handleCartClick);
    orderForm.addEventListener("submit", handleFormSubmit);
    orderForm.querySelectorAll('input[name="orderMethod"]').forEach((input) => {
      input.addEventListener("change", () => syncOrderMethod(input.value));
    });

    // Keep multiple tabs in sync.
    window.addEventListener("storage", (event) => {
      if (event.key !== cartStore.storageKey) return;
      cart = cartStore.read();
      renderCart();
    });

    syncOrderMethod(
      orderForm.querySelector('input[name="orderMethod"]:checked')?.value,
    );
    renderCart();
  }

  initOrderForm();
})();

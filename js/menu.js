(() => {
    "use strict";

    function createSortOption(sortBy, value, index) {
        const label = document.createElement("label");
        label.className = "menu__sort-option";

        const option = document.createElement("input");
        option.type = "radio";
        option.name = "menu-sort";
        option.value = `${sortBy}-${index}`;
        option.dataset.sortBy = sortBy;
        option.dataset.sortValue = value;

        const text = document.createElement("span");
        text.textContent = `${value} first`;

        label.append(option, text);
        return label;
    }

    function appendSortOptions(container, sortBy, values) {
        const fragment = document.createDocumentFragment();
        values.forEach((value, index) => {
            fragment.append(createSortOption(sortBy, value, index));
        });
        container.append(fragment);
    }

    function initPizzaMenu() {
        const menuGrid = document.querySelector(".menu__grid");
        const menuSort = document.getElementById("menu-sort");
        const typeSortOptions = document.getElementById(
            "menu-type-sort-options",
        );
        if (!menuGrid || !menuSort || !typeSortOptions) return;

        const pizzas = Array.from(
            menuGrid.querySelectorAll(".menu__item"),
            (element, originalIndex) => ({
                element,
                originalIndex,
                type:
                    element.querySelector(".item__type")?.textContent.trim() ??
                    "",
            }),
        );
        if (pizzas.length === 0) return;

        function sortPizzas() {
            const selectedOption = menuSort.querySelector(
                'input[name="menu-sort"]:checked',
            );
            if (!selectedOption) return;

            const { sortBy, sortValue: selectedValue } = selectedOption.dataset;
            const orderedPizzas = [...pizzas].sort((a, b) => {
                if (!sortBy) {
                    return a.originalIndex - b.originalIndex;
                }

                return (
                    Number(b[sortBy] === selectedValue) -
                        Number(a[sortBy] === selectedValue) ||
                    a.originalIndex - b.originalIndex
                );
            });

            menuGrid.replaceChildren(
                ...orderedPizzas.map((pizza) => pizza.element),
            );
        }

        const uniqueTypes = [
            ...new Set(pizzas.map((pizza) => pizza.type)),
        ].filter(Boolean);

        appendSortOptions(typeSortOptions, "type", uniqueTypes);
        menuSort.addEventListener("change", sortPizzas);
    }

    initPizzaMenu();
})();

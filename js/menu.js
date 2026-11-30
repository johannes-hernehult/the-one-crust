function initPizzaMenu() {
    const menuGrid = document.querySelector(".menu__grid");
    const menuSort = document.getElementById("menu-sort");
    const typeSortOptions = document.getElementById("menu-type-sort-options");

    if (!menuGrid || !menuSort || !typeSortOptions) return;

    const pizzas = Array.from(
        menuGrid.querySelectorAll(".menu__item"),
        (element, originalIndex) => ({
            element,
            originalIndex,
            type: element.querySelector(".item__type")?.textContent.trim() ?? "",
        }),
    );

    function orderPizzas() {
        const selectedOption = menuSort.querySelector('input[name="menu-sort"]:checked');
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

        menuGrid.replaceChildren(...orderedPizzas.map((pizza) => pizza.element));
    }

    function addSortOptions(container, sortBy, values) {
        values.forEach((value, index) => {
            const label = document.createElement("label");
            label.className = "menu__sort-option";

            const option = document.createElement("input");
            option.type = "radio";
            option.name = "menu-sort";
            option.value = `${sortBy}-${index}`;
            option.dataset.sortBy = sortBy;
            option.dataset.sortValue = value;

            const text = document.createElement("span");
            text.textContent = value;

            label.append(option, text);
            container.append(label);
        });
    }

    const uniqueTypes = [...new Set(pizzas.map((pizza) => pizza.type))].filter(Boolean);
    addSortOptions(typeSortOptions, "type", uniqueTypes);
    menuSort.addEventListener("change", orderPizzas);
}

initPizzaMenu();

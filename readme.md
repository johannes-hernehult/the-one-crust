# The One Crust

A multi-page website for **The One Crust**, a Middle-earth pizzeria with two branches: a hobbit-run kitchen in **Bree** and a volcanic hearth run by half-orcs in **Mordor**. Built with semantic HTML, modular CSS, and vanilla JavaScript—no frameworks or build step required.

**Live Demo:** [johannes-hernehult.github.io/the-one-crust](https://johannes-hernehult.github.io/the-one-crust/)

## Features

- **Light / Dark Theme Toggle:** Switch themes across pages using CSS custom properties (`tokens.css`) with `localStorage` persistence and `prefers-reduced-motion` support for smooth scrolling.
- **Interactive Menu:** Browse pizzas with spice-level indicators, sort menu items, and add items to the cart.
- **Persistent Cart & Order Flow:** Shared cart helpers exposed via `window.TheOneCrust.cart` (`storageKey`, `read`, `write`, `getItemCount`) keep the navbar item counter in sync and populate the order/booking view for pickup orders and table reservations.
- **Bree & Mordor Story Page:** Contrasts the Bree and Mordor kitchens with custom SVG maps and bespoke imagery.

## Project Structure

```text
the-one-crust/
├── index.html          # Landing page & menu
├── our-story.html      # Bree and Mordor story & branch comparison
├── css/
│   ├── tokens.css      # Design tokens (colors, spacing, typography, themes)
│   ├── global.css      # Base styles & layout rules
│   ├── navbar.css      # Top navigation bar, theme toggle & cart badge
│   ├── hero.css        # Hero section styles
│   ├── menu.css        # Menu grid, cards & sort controls
│   ├── story.css       # Story layout & maps/visuals
│   └── order.css       # Order summary & pickup/booking form styles
└── js/
    ├── main.js         # Theme handling, shared UI utilities & window.TheOneCrust.cart API
    ├── index.js        # Landing page behavior
    ├── menu.js         # Menu rendering, sorting & cart updates
    ├── our-story.js    # Story page interactions
    └── order.js        # Cart summary & pickup/table booking logic
```

## Local Development & Deployment

1. Clone the repository:
   ```bash
   git clone [https://github.com/johannes-hernehult/the-one-crust.git](https://github.com/johannes-hernehult/the-one-crust.git)
   cd the-one-crust
   ```
2. Open `index.html` directly in your browser or serve the directory locally (for example, using VS Code Live Server or `npx serve .`).
3. Deployed as a static site via **GitHub Pages** from the repository root (`/`).

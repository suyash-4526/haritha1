# **App Name**: Haritha Hub

## Core Features:

- User Authentication: Implement user login/signup using Firebase Auth (email/password, anonymous fallback) with custom token functionality for initialization, persisting user ID and updating UI on auth state changes.
- Product Listings: Display products in a responsive grid, fetched in real-time from Firestore. Include product image, name, type (organic/inorganic badge), price, and seller info.
- Shopping Cart: Manage a client-side shopping cart with add/remove items, display total price, and a checkout button.
- Order Placement: Simulate order placement by writing cart items and total price to the user's private /orders collection in Firestore upon checkout.
- My Orders: Display the current user's order history fetched from their /orders collection in Firestore.
- Sell Product Form: Provide a form for logged-in users to list products, storing the data in the /products collection with seller details.
- Product Filter: Filter Products, with organic and inorganic toggles

## Style Guidelines:

- Primary color: Forest green (#38A169) to evoke the essence of agriculture and organic products.
- Background color: Light green (#E6F4EA) to provide a fresh and clean backdrop.
- Accent color: Earthy brown (#A0734A) for a natural and grounded feel, used in badges.
- Font: 'Inter' (sans-serif) for a professional, clean, and readable text throughout the application. Note: currently only Google Fonts are supported.
- Amazon-inspired layout with a sticky navbar, SPA navigation (no page reloads), and responsive grid for product listings.
- Use simple, intuitive icons for cart, user actions, and product types (where applicable). Green for organic, brown for inorganic.
- Subtle animations, like fade-ins for modal transitions and feedback on button clicks.
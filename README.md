# KhoonehBazar (`خونه‌بازار`)

A Persian RTL (`dir="rtl"`) classifieds marketplace built with Next.js App Router for homemade foods and handmade crafts. Browse, search, filter, view seller contact details directly, leave rated comments, manage listings, and build a lightweight order request without a backend or payment gateway.

## Key Features

- **Public Storefront (`/`):** Full-viewport hero with a subtle Iranian geometric (Girih) pattern and an interactive Three.js 3D ceramics showcase, followed by 35 pre-seeded listings across 8 categories with local photography.
- **Discovery & Filtering:** Debounced search, category pills, collapsible multi-facet filters (city, delivery method, price range, negotiable/status), active filter chips, Grid/List layout toggle, and progressive loading.
- **Listing Detail (`/listings/[id]`):** Photo gallery with lightbox, clear badges and long-text resilience, primary **Seller Contact** reveal with one-click copy (no sign-in required), and **1–5 star rated comments**.
- **Lightweight Cart Drawer:** Secondary non-payment cart grouped by seller with quantity controls and a copyable simulated order summary.
- **Simulated Auth & Listing Management (`/new`, `/listings/[id]/edit`, `/my-listings`):** One-click demo sign-in, create/edit listings with client-side `<canvas>` image compression and live desktop preview, bookmarks tab, and listing status management persisted in `localStorage` (`kb:v1:*`).
- **Responsive RTL Design:** Built for desktop (`1440×900`) and mobile (`375×812`) with zero horizontal overflow, local `Arad` variable Persian font (`tabular-nums`), and accessible focus/contrast tokens.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (`strict`)
- **Styling:** Tailwind CSS v4 (`@theme` tokens), `lucide-react`
- **3D Hero:** Three.js (vanilla WebGL with static fallback)
- **Persistence:** Browser `localStorage` repository (`kb:v1:*`)
- **Testing:** Vitest & React Testing Library

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Create production build
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript check
npm test           # Run Vitest unit & UI tests
```

# DripRack Client Storefront

Modern high-fashion editorial e-commerce storefront for **DripRack** inspired by *Estúdio Niksen*, built with React, Vite, Tailwind CSS, and Lenis smooth scrolling.

## Features

- **Estúdio Niksen Editorial Aesthetic**: Minimalist layout, brutalist architectural typography, ambient video hero loops, and atmospheric editorial lookbooks.
- **Dynamic Storefront CMS**: Reads real-time section layout and media configs from the REST API (`/api/v1/sections`).
- **Interactive Product Catalog**: Multi-variant selector (size/color), dynamic inventory status, measurement charts, model specifications, and "Styled With" outfit recommendations.
- **Seamless Cart & Checkout**: Slide-out cart drawer, sticky product bar, shipping threshold progress, and hosted Dodo Payments checkout flow.
- **Ultra-Fast Performance**: Built on Vite with client-side routing and optimized asset delivery.

## Tech Stack

- **Framework**: React 18, Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Animations / Scroll**: Lenis smooth scroll
- **Deployment**: Vercel (`vercel.json` SPA rewrite configured)

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

```env
VITE_API_BASE_URL=https://dripprack-backend.onrender.com/api/v1
VITE_CLIENT_TYPE=customer
```

## Getting Started

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Build for production
npm run build
```


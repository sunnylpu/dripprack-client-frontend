import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from './components/layout/RootLayout.jsx';
import { HomeView } from './views/HomeView.jsx';

// Route-level code-splitting: Lazy load non-homepage views to slash initial bundle size
const CatalogView = lazy(() => import('./views/CatalogView.jsx').then(m => ({ default: m.CatalogView })));
const ProductDetailView = lazy(() => import('./views/ProductDetailView.jsx').then(m => ({ default: m.ProductDetailView })));
const ProjectsView = lazy(() => import('./views/ProjectsView.jsx').then(m => ({ default: m.ProjectsView })));
const ProjectDetailView = lazy(() => import('./views/ProjectDetailView.jsx').then(m => ({ default: m.ProjectDetailView })));
const CartView = lazy(() => import('./views/CartView.jsx').then(m => ({ default: m.CartView })));
const CheckoutView = lazy(() => import('./views/CheckoutView.jsx').then(m => ({ default: m.CheckoutView })));
const AccountView = lazy(() => import('./views/AccountView.jsx').then(m => ({ default: m.AccountView })));
const StaticPageView = lazy(() => import('./views/StaticPageView.jsx').then(m => ({ default: m.StaticPageView })));
const WishlistView = lazy(() => import('./views/WishlistView.jsx').then(m => ({ default: m.WishlistView })));

function RouteLoadingFallback() {
  return (
    <div className="w-full min-h-[60vh] flex items-center justify-center">
      <div className="w-5 h-5 border-2 border-niksen-black border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function withSuspense(Component) {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        // Homepage is loaded eagerly for instant 0ms first-contentful paint
        element: <HomeView />
      },
      {
        path: 'shop',
        element: withSuspense(CatalogView)
      },
      {
        path: 'collections/:slug',
        element: withSuspense(CatalogView)
      },
      {
        path: 'category/:slug',
        element: withSuspense(CatalogView)
      },
      {
        path: 'wishlist',
        element: withSuspense(WishlistView)
      },
      {
        path: 'support',
        element: <Navigate to="/pages/support" replace />
      },
      {
        path: 'about',
        element: <Navigate to="/pages/about" replace />
      },
      {
        path: 'products/:slug',
        element: withSuspense(ProductDetailView)
      },
      {
        path: 'projects',
        element: withSuspense(ProjectsView)
      },
      {
        path: 'projects/:slug',
        element: withSuspense(ProjectDetailView)
      },
      {
        path: 'cart',
        element: withSuspense(CartView)
      },
      {
        path: 'checkout',
        element: withSuspense(CheckoutView)
      },
      {
        path: 'account',
        element: withSuspense(AccountView)
      },
      {
        path: 'pages/:page',
        element: withSuspense(StaticPageView)
      },
      {
        path: '*',
        element: <Navigate to="/" replace />
      }
    ]
  }
]);

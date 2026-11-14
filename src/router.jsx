import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from './components/layout/RootLayout.jsx';
import { HomeView } from './views/HomeView.jsx';
import { CatalogView } from './views/CatalogView.jsx';
import { ProductDetailView } from './views/ProductDetailView.jsx';
import { ProjectsView } from './views/ProjectsView.jsx';
import { ProjectDetailView } from './views/ProjectDetailView.jsx';
import { CartView } from './views/CartView.jsx';
import { CheckoutView } from './views/CheckoutView.jsx';
import { AccountView } from './views/AccountView.jsx';
import { StaticPageView } from './views/StaticPageView.jsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomeView />
      },
      {
        path: 'shop',
        element: <CatalogView />
      },
      {
        path: 'collections/:slug',
        element: <CatalogView />
      },
      {
        path: 'products/:slug',
        element: <ProductDetailView />
      },
      {
        path: 'projects',
        element: <ProjectsView />
      },
      {
        path: 'projects/:slug',
        element: <ProjectDetailView />
      },
      {
        path: 'cart',
        element: <CartView />
      },
      {
        path: 'checkout',
        element: <CheckoutView />
      },
      {
        path: 'account',
        element: <AccountView />
      },
      {
        path: 'pages/:page',
        element: <StaticPageView />
      },
      {
        path: '*',
        element: <Navigate to="/" replace />
      }
    ]
  }
]);

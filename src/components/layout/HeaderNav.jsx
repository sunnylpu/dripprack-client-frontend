import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Search, ShoppingBag, Menu, X, ChevronDown, User } from 'lucide-react';

export function HeaderNav({ onOpenMegaMenu, onOpenSearch }) {
  const { itemCount, openDrawer } = useCart();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-niksen-white border-b border-niksen-border transition-colors h-[42px] flex items-center">
      <div className="w-full px-4 md:px-6 flex items-center justify-between">
        {/* Left Column: Navigation Links (Desktop) / Hamburger (Mobile) */}
        <div className="flex items-center gap-5 flex-1 md:w-1/3">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-1 -ml-1 text-niksen-black hover:opacity-60 transition-opacity"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-5 text-[11px] font-medium tracking-normal font-sans uppercase">
            <button
              onClick={onOpenMegaMenu}
              className="hover:opacity-60 transition-opacity flex items-center gap-0.5 text-niksen-black py-1"
            >
              <span>SHOP</span>
              <ChevronDown size={11} className="text-niksen-muted" />
            </button>
            <Link
              to="/projects"
              className={`hover:opacity-60 transition-opacity py-1 ${
                location.pathname.startsWith('/projects') ? 'underline underline-offset-4' : ''
              }`}
            >
              PROJECTS
            </Link>
            <Link
              to="/pages/about"
              className={`hover:opacity-60 transition-opacity py-1 ${
                location.pathname === '/pages/about' ? 'underline underline-offset-4' : ''
              }`}
            >
              ABOUT
            </Link>
            <Link
              to="/pages/support"
              className={`hover:opacity-60 transition-opacity flex items-center gap-0.5 py-1 ${
                location.pathname === '/pages/support' ? 'underline underline-offset-4' : ''
              }`}
            >
              <span>SUPPORT</span>
              <ChevronDown size={11} className="text-niksen-muted" />
            </Link>
          </nav>
        </div>

        {/* Center Column: Signature Cursive dripprack® Logo */}
        <div className="shrink-0 md:w-1/3 flex justify-center text-center px-2">
          <Link
            to="/"
            className="group flex items-baseline gap-0.5 select-none"
            aria-label="dripprack home"
          >
            <span className="font-logo text-xl md:text-2xl lowercase tracking-tight text-niksen-black group-hover:opacity-75 transition-opacity font-normal">
              dripprack
            </span>
            <span className="text-[9px] font-sans font-normal text-niksen-black relative -top-2">
              ®
            </span>
          </Link>
        </div>

        {/* Right Column: Utility Links */}
        <div className="flex items-center justify-end gap-3 md:gap-5 flex-1 md:w-1/3 text-[11px] font-medium tracking-normal font-sans uppercase">
          {/* Search Trigger */}
          <button
            onClick={onOpenSearch}
            className="hover:opacity-60 transition-opacity uppercase py-1 whitespace-nowrap shrink-0"
            aria-label="Search"
          >
            SEARCH
          </button>

          {/* Region / Currency */}
          <span className="hidden lg:flex items-center gap-0.5 text-niksen-muted select-none font-mono whitespace-nowrap">
            <span>IN (₹)</span>
            <ChevronDown size={10} />
          </span>

          {/* Wishlist (Desktop top bar, also accessible in Mobile Menu) */}
          <Link
            to="/wishlist"
            className="hidden md:inline-flex hover:opacity-60 transition-opacity items-center gap-1 whitespace-nowrap shrink-0"
            aria-label="Wishlist"
          >
            <span>WISHLIST</span>
          </Link>

          <Link
            to="/account"
            className="hidden sm:inline hover:opacity-60 transition-opacity uppercase py-1 whitespace-nowrap shrink-0"
            aria-label="Account"
          >
            {isAuthenticated ? (user?.firstName || user?.name?.split(' ')[0] || 'ACCOUNT') : 'ACCOUNT'}
          </Link>

          {/* Cart Trigger */}
          <button
            onClick={openDrawer}
            className="hover:opacity-60 transition-opacity uppercase py-1 flex items-center gap-1 font-medium whitespace-nowrap shrink-0"
            aria-label="Shopping bag"
          >
            <span>CART - {itemCount}</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay & Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-niksen-black/40 backdrop-blur-xs"
            onClick={closeMobileMenu}
          />
          <div className="relative z-10 w-4/5 max-w-sm bg-niksen-white h-full flex flex-col p-6 shadow-xl animate-in slide-in-from-left duration-250">
            <div className="flex items-center justify-between pb-4 border-b border-niksen-border">
              <span className="font-logo text-2xl lowercase tracking-tight">
                dripprack®
              </span>
              <button
                onClick={closeMobileMenu}
                className="p-1 hover:opacity-60"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 py-6 space-y-5 text-xs font-medium tracking-normal font-sans uppercase">
              <div>
                <Link
                  to="/shop"
                  onClick={closeMobileMenu}
                  className="hover:underline block py-1.5 font-semibold"
                >
                  SHOP ALL
                </Link>
                <div className="pl-3 pt-1 space-y-2 text-[11px] text-niksen-muted">
                  <Link
                    to="/collections/jackets"
                    onClick={closeMobileMenu}
                    className="block hover:text-niksen-black"
                  >
                    JACKETS
                  </Link>
                  <Link
                    to="/collections/hoodies"
                    onClick={closeMobileMenu}
                    className="block hover:text-niksen-black"
                  >
                    HOODIES
                  </Link>
                  <Link
                    to="/collections/shirts"
                    onClick={closeMobileMenu}
                    className="block hover:text-niksen-black"
                  >
                    SHIRTS
                  </Link>
                  <Link
                    to="/collections/t-shirts"
                    onClick={closeMobileMenu}
                    className="block hover:text-niksen-black"
                  >
                    T-SHIRTS
                  </Link>
                  <Link
                    to="/collections/pants"
                    onClick={closeMobileMenu}
                    className="block hover:text-niksen-black"
                  >
                    PANTS
                  </Link>
                  <Link
                    to="/collections/sweatshirts"
                    onClick={closeMobileMenu}
                    className="block hover:text-niksen-black"
                  >
                    SWEATSHIRTS
                  </Link>
                </div>
              </div>

              <Link
                to="/projects"
                onClick={closeMobileMenu}
                className="hover:underline block py-1.5"
              >
                PROJECTS
              </Link>
              <Link
                to="/pages/about"
                onClick={closeMobileMenu}
                className="hover:underline block py-1.5"
              >
                ABOUT
              </Link>
              <Link
                to="/pages/support"
                onClick={closeMobileMenu}
                className="hover:underline block py-1.5"
              >
                SUPPORT
              </Link>
            </div>

            <div className="pt-4 border-t border-niksen-border space-y-2 text-[11px] uppercase">
              <Link
                to="/wishlist"
                onClick={closeMobileMenu}
                className="block py-1 text-niksen-black hover:opacity-60"
              >
                SAVED WISHLIST
              </Link>
              <Link
                to="/account"
                onClick={closeMobileMenu}
                className="block py-1 text-niksen-black hover:opacity-60"
              >
                {isAuthenticated ? 'ACCOUNT DASHBOARD' : 'SIGN IN / REGISTER'}
              </Link>
              <div className="text-[10px] text-niksen-muted font-mono">
                CURRENCY: INR (₹) &bull; ALL DUTIES &amp; TAXES INCLUDED
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
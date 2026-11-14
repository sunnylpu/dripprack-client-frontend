import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { AnnouncementBar } from './AnnouncementBar.jsx';
import { HeaderNav } from './HeaderNav.jsx';
import { MegaMenuDrawer } from './MegaMenuDrawer.jsx';
import { SearchDrawer } from './SearchDrawer.jsx';
import { CartDrawer } from '../ui/CartDrawer.jsx';
import { Footer } from './Footer.jsx';

export function RootLayout() {
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Lenis smooth scrolling initialization
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-niksen-white text-niksen-black">
      <AnnouncementBar />
      <HeaderNav
        onOpenMegaMenu={() => setMegaMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <MegaMenuDrawer
        isOpen={megaMenuOpen}
        onClose={() => setMegaMenuOpen(false)}
      />

      <SearchDrawer
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />

      <CartDrawer />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

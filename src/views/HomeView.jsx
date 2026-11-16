import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { useStore } from '../context/StoreContext.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { CompactProductCard } from '../components/ui/CompactProductCard.jsx';
import { CategoryGrid } from '../components/ui/CategoryGrid.jsx';
import { CollabsSection } from '../components/ui/CollabsSection.jsx';
import { InstagramWall } from '../components/ui/InstagramWall.jsx';
import { MarqueeTicker } from '../components/ui/MarqueeTicker.jsx';
import { TrustBadgesBar } from '../components/ui/TrustBadgesBar.jsx';
import { ArrowRight, ChevronLeft, ChevronRight, Check, Sparkles, MessageSquare, Tag } from 'lucide-react';

const HOME_PRODUCTS_CACHE_KEY = 'dripprack_home_products_v1';

function getInitialHomeProducts() {
  try {
    const cached = localStorage.getItem(HOME_PRODUCTS_CACHE_KEY);
    if (cached) {
      const items = JSON.parse(cached);
      if (Array.isArray(items) && items.length > 0) return items;
    }
  } catch {
    // Ignore private browsing or localStorage errors
  }
  return [];
}

export function HomeView() {
  const { getSection } = useStore();
  const [initialProducts] = useState(getInitialHomeProducts);
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);

  // Newsletter state
  const [subscribed, setSubscribed] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [newsletterForm, setNewsletterForm] = useState({ firstName: '', lastName: '', email: '' });

  const carouselRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    api.products.list({ limit: 24, sortBy: 'createdAt:desc' })
      .then((res) => {
        if (!isMounted) return;
        const items = res?.data?.items || res?.data?.products || [];
        if (items.length > 0) {
          setProducts(items);
          try {
            localStorage.setItem(HOME_PRODUCTS_CACHE_KEY, JSON.stringify(items));
          } catch {
            // Ignore quota errors
          }
        }
      })
      .catch(() => {
        // Fallback gracefully on cached products
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCarouselScroll = (direction) => {
    if (!carouselRef.current) return;
    const scrollAmount = 280;
    if (direction === 'left') {
      carouselRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterForm.email) return;
    setSubscribed(true);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('DRIP10');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Section lookups from CMS
  const heroSec = getSection('home_hero_video');
  const umaLookSec = getSection('home_shop_look_uma');
  const projectsSec = getSection('home_projects_video');
  const backInStockSec = getSection('home_back_in_stock');
  const leanaLookSec = getSection('home_shop_look_leana');
  const selvedgeDenimSec = getSection('home_selvedge_denim');
  const soundsSec = getSection('home_sounds_video');
  const newsletterSec = getSection('home_newsletter');

  // Product splits
  const umaLookProducts = (umaLookSec?.curation?.products?.length)
    ? umaLookSec.curation.products
    : products.slice(0, 4);

  const restockProducts = (backInStockSec?.curation?.products?.length)
    ? backInStockSec.curation.products
    : products.slice(2, 12);

  const leanaLookProducts = (leanaLookSec?.curation?.products?.length)
    ? leanaLookSec.curation.products
    : products.slice(1, 5);

  return (
    <div className="space-y-16 md:space-y-24 pb-16">
      
      {/* 1. HERO SECTION: Streetwear Video Hero with Dual CTAs */}
      {heroSec?.isActive !== false && (
        <section
          id="home_hero_video"
          className="relative w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[2.1/1] min-h-[75vh] md:min-h-[85vh] bg-neutral-950 overflow-hidden"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={heroSec?.media?.posterUrl || "https://estudioniksen.com/cdn/shop/files/preview_images/8646ef9c189740bf93c0a2c8d9b42e80.thumbnail.0000000000_small.jpg?v=1794590101"}
            className="w-full h-full object-cover object-center filter brightness-[0.88]"
          >
            <source
              src={heroSec?.media?.videoUrl || "https://estudioniksen.com/cdn/shop/videos/c/vp/8646ef9c189740bf93c0a2c8d9b42e80/8646ef9c189740bf93c0a2c8d9b42e80.HD-1080p-7.2Mbps-101245130.mp4?v=0"}
              type="video/mp4"
            />
          </video>

          {/* Bottom Left Content Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-4">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-micro border border-white/15">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono tracking-widest uppercase text-white/90">
                  NEW SEASON 2026 // DROP 02 LIVE
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight font-bold uppercase leading-[0.92] text-white">
                {heroSec?.content?.heading || "DripRack"}
              </h1>

              <p className="text-xs sm:text-sm font-sans font-light tracking-normal text-white/90 max-w-md leading-relaxed">
                {heroSec?.content?.subheading || "Contemporary high-contrast streetwear. Heavyweight fleece, raw Japanese denim & tactical silhouettes."}
              </p>

              {/* Dual Streetwear CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to={heroSec?.cta?.link || "/shop"}
                  className="bg-white text-black text-xs font-semibold tracking-wider uppercase px-5 py-3 rounded-micro inline-flex items-center gap-2 hover:bg-neutral-200 transition-colors shadow-lg"
                >
                  <span>SHOP THE DROP</span>
                  <ArrowRight size={14} />
                </Link>

                <a
                  href="#collabs"
                  className="bg-black/60 backdrop-blur-sm text-white border border-white/25 text-xs font-semibold tracking-wider uppercase px-5 py-3 rounded-micro inline-flex items-center gap-2 hover:bg-white hover:text-black transition-colors"
                >
                  <span>EXPLORE COLLABS</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. INDIA TRUST BADGES STRIP */}
      <TrustBadgesBar />

      {/* 3. INFINITE MARQUEE TICKER STRIP */}
      <MarqueeTicker />

      {/* 4. TASK 1: SHOP BY CATEGORIES (Replaces "New Arrivals" in this prime position) */}
      <CategoryGrid />

      {/* 5. SHOP THE LOOK (UMA): 50/50 Split Editorial */}
      {umaLookSec?.isActive !== false && (
        <section id="home_shop_look_uma" className="w-full px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: 2x2 Product Grid */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-3">
                {umaLookProducts.map((p) => (
                  <ProductCard key={p._id || p.id} product={p} />
                ))}
              </div>
              <div className="pt-4 text-xs font-sans text-niksen-dark space-y-0.5">
                <p className="font-semibold uppercase tracking-wider text-[11px]">
                  {umaLookSec?.content?.heading || "SHOP THE LOOK"}
                </p>
                <p className="text-[11px] text-niksen-muted">
                  {umaLookSec?.curation?.modelSpecs || umaLookSec?.content?.subheading || "Uma is 5'5\" and wears size 1 for outerwear and bottoms."}
                </p>
              </div>
            </div>

            {/* Right: Tall Editorial Photograph */}
            <div className="lg:col-span-6 aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro">
              <img
                src={umaLookSec?.media?.imageUrl || "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=85"}
                alt="Shop the Look — Uma"
                className="w-full h-full object-cover object-top"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      )}

      {/* 6. TASK 5: COLLABS SECTION (Featured Split Collab + Drop Timer + Past Archive) */}
      <CollabsSection />

      {/* 7. DRIPRACK PROJECTS: Full-Width Looping Video Banner */}
      {projectsSec?.isActive !== false && (
        <section
          id="home_projects_video"
          className="relative w-full aspect-[16/9] md:aspect-[2.4/1] min-h-[50vh] md:min-h-[60vh] bg-niksen-border overflow-hidden"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            poster={projectsSec?.media?.posterUrl || "https://estudioniksen.com/cdn/shop/files/preview_images/b2d6fe38e4dc417da783732b53b81bc9.thumbnail.0000000000_small.jpg?v=1793027093"}
            className="w-full h-full object-cover object-center"
          >
            <source
              src={projectsSec?.media?.videoUrl || "https://estudioniksen.com/cdn/shop/videos/c/vp/b2d6fe38e4dc417da783732b53b81bc9/b2d6fe38e4dc417da783732b53b81bc9.HD-720p-4.5Mbps-98935417.mp4?v=0"}
              type="video/mp4"
            />
          </video>

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-white/80">
                ARCHIVAL CAMPAIGNS
              </span>
              <h2 className="font-display text-3xl md:text-5xl tracking-tight font-bold uppercase leading-none text-white">
                {projectsSec?.content?.heading || "DripRack Projects"}
              </h2>
              <p className="text-xs md:text-sm font-sans font-light text-white/90">
                {projectsSec?.content?.subheading || "Look back to all of the underground capsules and art directions brought to life."}
              </p>
              <div className="pt-2">
                <Link
                  to={projectsSec?.cta?.link || "/projects"}
                  className="bg-white text-black text-[11px] font-semibold tracking-wider uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {projectsSec?.cta?.text || "EXPLORE PROJECTS"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. TASK 2: BACK IN STOCK (Images Resized to 40% in Tight 5-Column Grid) */}
      {backInStockSec?.isActive !== false && (
        <section id="home_back_in_stock" className="w-full px-4 md:px-6">
          {/* Section Header Bar */}
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-niksen-border">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-niksen-muted block mb-1">
                  HOT SILHOUETTES RETURNED
                </span>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight uppercase text-niksen-black">
                    {backInStockSec?.content?.heading || "BACK IN STOCK"}
                  </h2>
                  <span className="bg-neutral-900 text-white text-[9px] font-mono uppercase px-2 py-0.5 rounded-micro">
                    LIMITED
                  </span>
                </div>
              </div>

              {/* Scroll Controls */}
              <div className="hidden sm:flex items-center gap-1 pl-4 border-l border-niksen-border">
                <button
                  onClick={() => handleCarouselScroll('left')}
                  className="p-1.5 border border-niksen-border rounded-micro hover:bg-neutral-100 transition-colors"
                  aria-label="Previous restocks"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={() => handleCarouselScroll('right')}
                  className="p-1.5 border border-niksen-border rounded-micro hover:bg-neutral-100 transition-colors"
                  aria-label="Next restocks"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <Link
              to={backInStockSec?.cta?.link || "/shop"}
              className="group inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider uppercase text-niksen-black hover:opacity-60 transition-opacity"
            >
              <span>VIEW ALL RESTOCKS</span>
              <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* 40% Scale Tight Grid (5 columns on desktop, 4 on tablet, 2 on mobile) */}
          <div
            ref={carouselRef}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4"
          >
            {restockProducts.slice(0, 10).map((p) => (
              <CompactProductCard key={p._id || p.id} product={{ ...p, isRestock: true }} />
            ))}
          </div>
        </section>
      )}

      {/* 9. SHOP THE LOOK (LÉANA - ALTERNATING MIRROR LAYOUT) */}
      {leanaLookSec?.isActive !== false && (
        <section id="home_shop_look_leana" className="w-full px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Tall Editorial Photo */}
            <div className="lg:col-span-6 aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro order-2 lg:order-1">
              <img
                src={leanaLookSec?.media?.imageUrl || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85"}
                alt="Shop the Look — Léana"
                className="w-full h-full object-cover object-top"
                loading="lazy"
              />
            </div>

            {/* Right: 2x2 Product Grid */}
            <div className="lg:col-span-6 flex flex-col justify-between order-1 lg:order-2">
              <div className="grid grid-cols-2 gap-3">
                {leanaLookProducts.map((p) => (
                  <ProductCard key={p._id || p.id} product={p} />
                ))}
              </div>
              <div className="pt-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold uppercase tracking-wider text-[11px]">
                    {leanaLookSec?.content?.heading || "SHOP THE LOOK"}
                  </p>
                  <p className="text-[11px] text-niksen-muted">
                    {leanaLookSec?.curation?.modelSpecs || leanaLookSec?.content?.subheading || "Léana is 5'7\" and wears size 1 across outerwear."}
                  </p>
                </div>
                <Link
                  to={leanaLookSec?.cta?.link || "/shop"}
                  className="bg-black text-white text-[11px] font-medium tracking-normal uppercase px-3 py-1.5 rounded-micro hover:bg-neutral-800 transition-colors"
                >
                  {leanaLookSec?.cta?.text || "SHOP COLLECTION"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 10. TASK 4: THE INSTAGRAM WALL (9:16 Reels + Reviews + Lightbox Modal) */}
      <InstagramWall />

      {/* 11. DRIPRACK SELVEDGE DENIM BANNER */}
      {selvedgeDenimSec?.isActive !== false && (
        <section id="home_selvedge_denim" className="relative w-full aspect-[16/9] md:aspect-[2.4/1] min-h-[45vh] bg-neutral-900 overflow-hidden">
          <img
            src={selvedgeDenimSec?.media?.imageUrl || "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=2000&q=85"}
            alt="DripRack Selvedge Denim"
            className="w-full h-full object-cover object-center brightness-[0.78]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-white/80">
                14OZ HERITAGE WEAVE
              </span>
              <h2 className="font-display text-3xl md:text-5xl tracking-tight font-bold uppercase leading-none text-white">
                {selvedgeDenimSec?.content?.heading || "DripRack Selvedge Denim"}
              </h2>
              <p className="text-xs md:text-sm font-sans font-light text-white/90">
                {selvedgeDenimSec?.content?.subheading || "Loomed in Kojima, Okayama on heritage shuttle looms from 100% Zimbabwe long-staple cotton."}
              </p>
              <div className="pt-2">
                <Link
                  to={selvedgeDenimSec?.cta?.link || "/collections/pants"}
                  className="bg-white text-black text-[11px] font-semibold tracking-wider uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {selvedgeDenimSec?.cta?.text || "SHOP SELVEDGE DENIM"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 12. DRIPRACK SOUNDS: Full-Width Studio Video Banner */}
      {soundsSec?.isActive !== false && (
        <section id="home_sounds_video" className="relative w-full aspect-[16/9] md:aspect-[2.4/1] min-h-[50vh] md:min-h-[60vh] bg-niksen-border overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            poster="https://estudioniksen.com/cdn/shop/files/preview_images/8646ef9c189740bf93c0a2c8d9b42e80.thumbnail.0000000000_small.jpg?v=1794590101"
            className="w-full h-full object-cover object-center"
          >
            <source
              src={soundsSec?.media?.videoUrl || "https://estudioniksen.com/cdn/shop/videos/c/vp/6fb1bc7d8cac42769e7ec5852b4028f7/6fb1bc7d8cac42769e7ec5852b4028f7.HD-1080p-7.2Mbps-87401521.mp4?v=0"}
              type="video/mp4"
            />
          </video>

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-white/80">
                DRIPRACK RADIO // 024
              </span>
              <h2 className="font-display text-3xl md:text-5xl tracking-tight font-bold uppercase leading-none text-white">
                {soundsSec?.content?.heading || "DripRack Sounds"}
              </h2>
              <p className="text-xs md:text-sm font-sans font-light text-white/90">
                {soundsSec?.content?.subheading || "Late night Montreal lo-fi, Tokyo underground trap, and Seoul ambient beats."}
              </p>
              <div className="pt-2">
                <a
                  href={soundsSec?.cta?.link || "https://open.spotify.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white text-black text-[11px] font-semibold tracking-wider uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {soundsSec?.cta?.text || "EXPLORE PLAYLISTS"}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 13. TASK 6: JOIN THE VIP CLUB (Discount Offer + WhatsApp Community) */}
      {newsletterSec?.isActive !== false && (
        <section id="home_newsletter" className="w-full px-4 md:px-6 py-14 border-t border-niksen-border bg-niksen-white">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-14">
            {/* Left: Streetwear Character Graphic */}
            <div className="w-32 md:w-44 flex-shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 100 120"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-full h-auto text-niksen-black"
              >
                <circle cx="50" cy="22" r="14" />
                <path d="M42 22h.01M58 22h.01" />
                <path d="M46 28c2 2 6 2 8 0" />
                <path d="M30 40h40l8 35-18-5-10 40-10-40-18 5 8-35z" />
                <path d="M40 75v35l-10 6" />
                <path d="M60 75v30l12 6" />
              </svg>
            </div>

            {/* Right: Newsletter Input Form + Offer */}
            <div className="flex-1 space-y-4 text-left">
              <div className="inline-flex items-center gap-1.5 bg-black text-white px-2.5 py-1 rounded-micro text-[10px] font-mono uppercase tracking-wider">
                <Tag size={12} />
                <span>FIRST ORDER OFFER &bull; GET 10% OFF</span>
              </div>

              <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight uppercase text-niksen-black">
                {newsletterSec?.content?.heading || "Join the Drip Club"}
              </h3>
              <p className="text-xs text-niksen-muted leading-relaxed font-sans max-w-lg">
                {newsletterSec?.content?.subheading || "Sign up for private drop alerts, backstage lookbook access, and get 10% off your first streetwear haul."}
              </p>

              {subscribed ? (
                <div className="bg-neutral-100 p-4 rounded-micro border border-neutral-300 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 font-semibold">
                    <Check size={16} />
                    <span>YOU'RE IN THE DRIP CLUB!</span>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="text-xs font-sans text-neutral-600">Your 10% discount code:</span>
                    <button
                      onClick={handleCopyCode}
                      className="bg-black text-white font-mono text-xs px-3 py-1 rounded-micro flex items-center gap-1.5 hover:bg-neutral-800 transition-colors"
                    >
                      <span>DRIP10</span>
                      <span className="text-[10px] text-neutral-400">({copiedCode ? 'COPIED!' : 'CLICK TO COPY'})</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="First name"
                      value={newsletterForm.firstName}
                      onChange={(e) => setNewsletterForm({ ...newsletterForm, firstName: e.target.value })}
                      className="w-full bg-transparent border-b border-niksen-black py-2 text-xs focus:outline-none placeholder:text-niksen-muted font-sans"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Last name"
                      value={newsletterForm.lastName}
                      onChange={(e) => setNewsletterForm({ ...newsletterForm, lastName: e.target.value })}
                      className="w-full bg-transparent border-b border-niksen-black py-2 text-xs focus:outline-none placeholder:text-niksen-muted font-sans"
                    />
                  </div>
                  <div className="relative flex items-center pt-1">
                    <input
                      type="email"
                      required
                      placeholder="Enter your email address"
                      value={newsletterForm.email}
                      onChange={(e) => setNewsletterForm({ ...newsletterForm, email: e.target.value })}
                      className="w-full bg-transparent border-b border-niksen-black py-2.5 text-xs focus:outline-none placeholder:text-niksen-muted font-sans pr-28"
                    />
                    <button
                      type="submit"
                      className="absolute right-0 text-[11px] font-semibold uppercase tracking-wider hover:opacity-60 transition-opacity bg-black text-white px-3 py-1.5 rounded-micro"
                    >
                      GET 10% OFF &rarr;
                    </button>
                  </div>
                </form>
              )}

              {/* WhatsApp VIP Alternative */}
              <div className="pt-2 flex items-center gap-2 text-[11px] text-niksen-muted">
                <span>Prefer WhatsApp updates?</span>
                <a
                  href="https://whatsapp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-niksen-black inline-flex items-center gap-1 hover:underline"
                >
                  <MessageSquare size={12} className="text-emerald-600" />
                  <span>Join VIP Broadcast Channel &rarr;</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

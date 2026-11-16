import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { useStore } from '../context/StoreContext.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { ArrowRight, ChevronLeft, ChevronRight, Check } from 'lucide-react';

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
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Newsletter state
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterForm, setNewsletterForm] = useState({ firstName: '', lastName: '', email: '' });

  const carouselRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    api.products.list({ limit: 20, sortBy: 'createdAt:desc' })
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
        // If error or offline, keep cached products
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
    const scrollAmount = 320;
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

  // Section lookups from dynamic CMS
  const heroSec = getSection('home_hero_video');
  const newArrivalsSec = getSection('home_new_arrivals');
  const umaLookSec = getSection('home_shop_look_uma');
  const projectsSec = getSection('home_projects_video');
  const backInStockSec = getSection('home_back_in_stock');
  const leanaLookSec = getSection('home_shop_look_leana');
  const categoryGridSec = getSection('home_category_grid_3col');
  const selvedgeDenimSec = getSection('home_selvedge_denim');
  const soundsSec = getSection('home_sounds_video');
  const newsletterSec = getSection('home_newsletter');

  // Slice product sets with dynamic fallback
  const newArrivals = (newArrivalsSec?.curation?.products?.length)
    ? newArrivalsSec.curation.products
    : products.slice(0, 8);

  const umaLookProducts = (umaLookSec?.curation?.products?.length)
    ? umaLookSec.curation.products
    : products.slice(0, 4);

  const restockProducts = (backInStockSec?.curation?.products?.length)
    ? backInStockSec.curation.products
    : products.slice(4, 12);

  const leanaLookProducts = (leanaLookSec?.curation?.products?.length)
    ? leanaLookSec.curation.products
    : products.slice(2, 6);

  return (
    <div className="space-y-16 md:space-y-24 pb-16">
      
      {/* 1. HERO SECTION: Ambient Looping Video with Bottom-Left Typography */}
      {heroSec?.isActive !== false && (
        <section
          id="home_hero_video"
          className="relative w-full aspect-[16/10] md:aspect-[2.1/1] min-h-[70vh] md:min-h-[82vh] bg-niksen-border overflow-hidden"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={heroSec?.media?.posterUrl || "https://estudioniksen.com/cdn/shop/files/preview_images/8646ef9c189740bf93c0a2c8d9b42e80.thumbnail.0000000000_small.jpg?v=1794590101"}
            className="w-full h-full object-cover object-center"
          >
            <source
              src={heroSec?.media?.videoUrl || "https://estudioniksen.com/cdn/shop/videos/c/vp/8646ef9c189740bf93c0a2c8d9b42e80/8646ef9c189740bf93c0a2c8d9b42e80.HD-1080p-7.2Mbps-101245130.mp4?v=0"}
              type="video/mp4"
            />
          </video>

          {/* Bottom Left Content Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-3">
              <h1 className="font-sans text-4xl sm:text-5xl md:text-6xl tracking-[-0.035em] font-normal leading-none text-white">
                {heroSec?.content?.heading || "Fall Winter '26"}
              </h1>
              <p className="text-xs md:text-sm font-sans font-light tracking-normal text-white/90">
                {heroSec?.content?.subheading || "Drop 2 is now available."}
              </p>
              <div className="pt-2">
                <Link
                  to={heroSec?.cta?.link || "/shop"}
                  className="bg-white text-black text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {heroSec?.cta?.text || "SHOP ALL NEW ARRIVALS"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. NEW ARRIVALS: Header Bar + Dense Multi-Column Grid */}
      {newArrivalsSec?.isActive !== false && (
        <section id="home_new_arrivals" className="w-full px-4 md:px-6">
          {/* Section Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-niksen-border">
            <h2 className="text-sm font-semibold tracking-normal uppercase text-niksen-black">
              {newArrivalsSec?.content?.heading || "NEW ARRIVALS"}
            </h2>
            <Link
              to={newArrivalsSec?.cta?.link || "/shop"}
              className="bg-black text-white text-[11px] font-medium tracking-normal uppercase px-3 py-1.5 rounded-micro hover:bg-neutral-800 transition-colors"
            >
              {newArrivalsSec?.cta?.text || "SHOP NEW ARRIVALS"}
            </Link>
          </div>

          {/* 8-Column Responsive Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse space-y-2">
                  <div className="aspect-portrait bg-niksen-border rounded-micro" />
                  <div className="h-2.5 bg-niksen-border w-3/4" />
                  <div className="h-2 bg-niksen-border w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {newArrivals.map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. SHOP THE LOOK (UMA): 50/50 Split (2x2 Product Grid + Editorial Photo) */}
      {umaLookSec?.isActive !== false && (
        <section id="home_shop_look_uma" className="w-full px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: 2x2 Product Grid */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-3">
                {umaLookProducts.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              <div className="pt-4 text-xs font-sans text-niksen-dark space-y-0.5">
                <p className="font-semibold uppercase tracking-wider text-[11px]">
                  {umaLookSec?.content?.heading || "SHOP THE LOOK"}
                </p>
                <p className="text-[11px] text-niksen-muted">
                  {umaLookSec?.curation?.modelSpecs || umaLookSec?.content?.subheading || "Uma is 5'5\" and is wearing size 1 for all tops and size 1 for bottoms."}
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

      {/* 4. DRIPRACK PROJECTS: Full-Width Looping Video Banner */}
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

          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-2">
              <h2 className="font-sans text-3xl md:text-5xl tracking-[-0.035em] font-normal leading-none text-white">
                {projectsSec?.content?.heading || "DripRack Projects"}
              </h2>
              <p className="text-xs md:text-sm font-sans font-light text-white/90">
                {projectsSec?.content?.subheading || "Look back to all of the best projects we've brought to life in the past years."}
              </p>
              <div className="pt-2">
                <Link
                  to={projectsSec?.cta?.link || "/projects"}
                  className="bg-white text-black text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {projectsSec?.cta?.text || "EXPLORE PROJECTS"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. BACK IN STOCK: Header Bar + Controls + Horizontal Carousel */}
      {backInStockSec?.isActive !== false && (
        <section id="home_back_in_stock" className="w-full px-4 md:px-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-niksen-border">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-semibold tracking-normal uppercase text-niksen-black">
                {backInStockSec?.content?.heading || "BACK IN STOCK"}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleCarouselScroll('left')}
                  className="p-1 border border-niksen-border rounded-micro hover:bg-neutral-100 transition-colors"
                  aria-label="Previous restocks"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={() => handleCarouselScroll('right')}
                  className="p-1 border border-niksen-border rounded-micro hover:bg-neutral-100 transition-colors"
                  aria-label="Next restocks"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <Link
              to={backInStockSec?.cta?.link || "/shop"}
              className="bg-black text-white text-[11px] font-medium tracking-normal uppercase px-3 py-1.5 rounded-micro hover:bg-neutral-800 transition-colors"
            >
              {backInStockSec?.cta?.text || "SHOP NEW RESTOCKS"}
            </Link>
          </div>

          {/* Horizontal Carousel Track */}
          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory"
          >
            {restockProducts.map((p) => (
              <div key={p._id} className="min-w-[220px] sm:min-w-[260px] md:min-w-[280px] snap-start flex-shrink-0">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. SHOP THE LOOK (LÉANA - ALTERNATING MIRROR LAYOUT) */}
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
                  <ProductCard key={p._id} product={p} />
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

      {/* 7. 3-COLUMN CATEGORY BANNER GRID */}
      {categoryGridSec?.isActive !== false && (
        <section id="home_category_grid_3col" className="w-full px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Banner 1: Outerwear */}
            <div className="relative aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro group">
              <img
                src="https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1000&q=85"
                alt="Outerwear Category"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-6">
                <Link
                  to="/shop?category=outerwear"
                  className="bg-black text-white text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro hover:bg-neutral-800 transition-colors"
                >
                  SHOP OUTERWEAR
                </Link>
              </div>
            </div>

            {/* Banner 2: Knits */}
            <div className="relative aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro group">
              <img
                src="https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1000&q=85"
                alt="Knitwear Category"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-6">
                <Link
                  to="/shop?category=sweaters-knitwear"
                  className="bg-black text-white text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro hover:bg-neutral-800 transition-colors"
                >
                  SHOP KNITS
                </Link>
              </div>
            </div>

            {/* Banner 3: Bottoms */}
            <div className="relative aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro group">
              <img
                src="https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=85"
                alt="Bottoms Category"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-6">
                <Link
                  to="/shop?category=bottoms-trousers"
                  className="bg-black text-white text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro hover:bg-neutral-800 transition-colors"
                >
                  SHOP BOTTOMS
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. DRIPRACK SELVEDGE DENIM BANNER */}
      {selvedgeDenimSec?.isActive !== false && (
        <section id="home_selvedge_denim" className="relative w-full aspect-[16/9] md:aspect-[2.4/1] min-h-[45vh] bg-niksen-border overflow-hidden">
          <img
            src={selvedgeDenimSec?.media?.imageUrl || "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=2000&q=85"}
            alt="DripRack Selvedge Denim"
            className="w-full h-full object-cover object-center brightness-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-2">
              <h2 className="font-sans text-3xl md:text-5xl tracking-[-0.035em] font-normal leading-none text-white">
                {selvedgeDenimSec?.content?.heading || "DripRack Selvedge Denim"}
              </h2>
              <p className="text-xs md:text-sm font-sans font-light text-white/90">
                {selvedgeDenimSec?.content?.subheading || "Loomed in Kojima, Okayama on heritage shuttle looms from 100% Zimbabwe long-staple cotton."}
              </p>
              <div className="pt-2">
                <Link
                  to={selvedgeDenimSec?.cta?.link || "/shop?category=bottoms-trousers"}
                  className="bg-white text-black text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {selvedgeDenimSec?.cta?.text || "SHOP DRIPRACK SELVEDGE DENIM"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 9. DRIPRACK SOUNDS: Full-Width Studio Video Banner */}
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

          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex flex-col justify-end p-6 md:p-12 text-white">
            <div className="max-w-xl space-y-2">
              <h2 className="font-sans text-3xl md:text-5xl tracking-[-0.035em] font-normal leading-none text-white">
                {soundsSec?.content?.heading || "DripRack Sounds"}
              </h2>
              <p className="text-xs md:text-sm font-sans font-light text-white/90">
                {soundsSec?.content?.subheading || "Live music, good people, and great playlists."}
              </p>
              <div className="pt-2">
                <a
                  href={soundsSec?.cta?.link || "https://open.spotify.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white text-black text-[11px] font-medium tracking-normal uppercase px-4 py-2 rounded-micro inline-block hover:bg-neutral-100 transition-colors"
                >
                  {soundsSec?.cta?.text || "EXPLORE DRIPRACK PLAYLISTS"}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 10. JOIN THE FAMILY: Minimalist White Newsletter Section */}
      {newsletterSec?.isActive !== false && (
        <section id="home_newsletter" className="w-full px-4 md:px-6 py-12 border-t border-niksen-border bg-niksen-white">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12 md:gap-16">
            {/* Left: Walking Character Doodle Graphic */}
            <div className="w-36 md:w-48 flex-shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 100 120"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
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

            {/* Right: Newsletter Input Form */}
            <div className="flex-1 space-y-4">
              <h3 className="font-sans text-2xl md:text-3xl font-normal tracking-[-0.03em] uppercase">
                {newsletterSec?.content?.heading || "Join the family"}
              </h3>
              <p className="text-xs text-niksen-muted leading-relaxed font-sans">
                {newsletterSec?.content?.subheading || "Sign up for private releases, exclusive lookbook access, and seasonal drop invitations."}
              </p>

              {subscribed ? (
                <div className="flex items-center gap-2 text-xs font-mono py-2 text-niksen-black">
                  <Check size={16} />
                  <span>THANK YOU. YOU ARE NOW REGISTERED.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <div className="relative flex items-center">
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      value={newsletterForm.email}
                      onChange={(e) => setNewsletterForm({ ...newsletterForm, email: e.target.value })}
                      className="w-full bg-transparent border-b border-niksen-black py-2 text-xs focus:outline-none placeholder:text-niksen-muted font-sans pr-24"
                    />
                    <button
                      type="submit"
                      className="absolute right-0 text-[11px] font-semibold uppercase tracking-wider hover:opacity-60 transition-opacity"
                    >
                      SIGN UP &rarr;
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

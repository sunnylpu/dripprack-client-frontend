import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { X, ArrowUpRight } from 'lucide-react';

export function MegaMenuDrawer({ isOpen, onClose }) {
  const { collections, categories } = useStore();

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-niksen-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-down Menu Container */}
      <div className="relative z-10 w-full bg-niksen-white border-b border-niksen-border text-niksen-black shadow-2xl animate-in slide-in-from-top duration-300">
        <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
          <div className="flex items-center justify-between pb-8 mb-8 border-b border-niksen-border">
            <span className="text-label tracking-widest text-niksen-muted">
              CATALOG NAVIGATION / ARCHIVE
            </span>
            <button
              onClick={onClose}
              className="text-label flex items-center gap-1 hover:opacity-60 transition-opacity p-2 -mr-2"
              aria-label="Close navigation menu"
            >
              <span>CLOSE</span>
              <X size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Column 1: Category Directory */}
            <div>
              <p className="text-label text-niksen-muted tracking-widest mb-6">
                CATEGORIES
              </p>
              <ul className="space-y-3 font-sans">
                <li>
                  <Link
                    to="/shop"
                    onClick={onClose}
                    className="text-sm font-medium tracking-wider hover:underline block py-1 uppercase"
                  >
                    ALL PRODUCTS
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat._id || cat.slug}>
                    <Link
                      to={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                      onClick={onClose}
                      className="text-sm font-medium tracking-wider text-niksen-dark hover:underline block py-1 uppercase"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Collections / Drops */}
            <div>
              <p className="text-label text-niksen-muted tracking-widest mb-6">
                COLLECTIONS &amp; DROPS
              </p>
              <ul className="space-y-4">
                {collections.length > 0 ? (
                  collections.map((col) => (
                    <li key={col._id || col.slug}>
                      <Link
                        to={`/collections/${col.slug}`}
                        onClick={onClose}
                        className="group block"
                      >
                        <span className="text-label block text-niksen-muted text-[10px]">
                          {col.season || 'COLLECTION'}
                        </span>
                        <span className="text-sm font-medium tracking-wider group-hover:underline uppercase flex items-center justify-between">
                          {col.title}
                          <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                        </span>
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link
                      to="/collections/drop-01-silent-luxury"
                      onClick={onClose}
                      className="text-sm font-medium tracking-wider hover:underline block uppercase"
                    >
                      DROP 01 — SILENT LUXURY
                    </Link>
                  </li>
                )}
                <li className="pt-2">
                  <Link
                    to="/projects"
                    onClick={onClose}
                    className="text-xs tracking-widest text-niksen-muted hover:text-niksen-black uppercase flex items-center gap-1.5"
                  >
                    <span>VIEW EDITORIAL LOOKBOOKS</span>
                    <ArrowUpRight size={11} />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: The Philosophy & Spaces */}
            <div>
              <p className="text-label text-niksen-muted tracking-widest mb-6">
                STUDIOS &amp; ETHOS
              </p>
              <p className="text-xs text-niksen-muted leading-relaxed mb-4">
                DRIPRACK crafts contemporary urban streetwear — balancing heavyweight fleece, structured outerwear, raw Japanese selvedge denim, and utilitarian silhouettes built for movement.
              </p>
              <div className="space-y-2 text-xxs font-mono text-niksen-dark border-t border-niksen-border pt-4">
                <div>
                  <span className="text-niksen-muted">STUDIO 01:</span> MONTREAL, CA [45.5017° N]
                </div>
                <div>
                  <span className="text-niksen-muted">STUDIO 02:</span> SEOUL, KR [37.5665° N]
                </div>
              </div>
            </div>

            {/* Column 4: Featured Preview Tile */}
            <div>
              <p className="text-label text-niksen-muted tracking-widest mb-6">
                CURRENT CAMPAIGN
              </p>
              <Link
                to="/collections/drop-01-silent-luxury"
                onClick={onClose}
                className="group block relative aspect-portrait overflow-hidden bg-niksen-border rounded-micro"
              >
                <img
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80"
                  alt="Silent Luxury Drop"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-niksen-black/70 via-transparent to-transparent flex flex-col justify-end p-4 text-niksen-white">
                  <span className="text-label text-[10px] tracking-widest text-niksen-white/80">FALL/WINTER 2026</span>
                  <span className="font-serif text-lg tracking-tight mt-0.5">Silent Luxury Drop 01</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

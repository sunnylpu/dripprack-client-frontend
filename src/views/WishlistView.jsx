import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ArrowRight } from 'lucide-react';
import { api } from '../lib/apiClient.js';
import { ProductCard } from '../components/ui/ProductCard.jsx';

export function WishlistView() {
  const [wishlistIds, setWishlistIds] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlistIds = () => {
    try {
      const ids = JSON.parse(localStorage.getItem('dripprack_wishlist') || '[]');
      setWishlistIds(Array.isArray(ids) ? ids : []);
    } catch {
      setWishlistIds([]);
    }
  };

  useEffect(() => {
    loadWishlistIds();
    const handleUpdate = () => loadWishlistIds();
    window.addEventListener('dripprack_wishlist_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('dripprack_wishlist_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.products
      .list({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setProducts(res?.data?.products || res?.products || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = products.filter((p) => wishlistIds.includes(p._id || p.id));

  const clearWishlist = () => {
    localStorage.setItem('dripprack_wishlist', '[]');
    setWishlistIds([]);
    window.dispatchEvent(new Event('dripprack_wishlist_updated'));
  };

  return (
    <div className="px-4 md:px-6 py-10 md:py-16 min-h-[70vh] space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-niksen-border pb-6">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-niksen-muted block mb-1">
            SAVED ARCHIVE
          </span>
          <h1 className="font-display text-3xl md:text-5xl uppercase tracking-tight text-niksen-black flex items-center gap-3">
            <Heart size={28} className="text-[#f00f00]" fill="currentColor" />
            <span>WISHLIST ({savedProducts.length})</span>
          </h1>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-niksen-muted hover:text-niksen-black underline underline-offset-4"
          >
            <Trash2 size={14} />
            <span>Clear Wishlist</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="aspect-portrait bg-niksen-light animate-pulse rounded-micro" />
          ))}
        </div>
      ) : savedProducts.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-niksen-border rounded-micro space-y-4">
          <Heart size={32} className="mx-auto text-niksen-muted" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-niksen-black">
              NO SAVED SILHOUETTES YET
            </h2>
            <p className="text-xs text-niksen-muted max-w-md mx-auto">
              Tap the heart icon on any garment while browsing to bookmark items for later.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-niksen-black text-niksen-white px-6 py-3 text-xs font-mono uppercase tracking-widest rounded-micro hover:bg-niksen-dark transition-colors"
          >
            <span>Explore Catalog</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {savedProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} showCategory />
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../lib/formatters.js';
import { useCart } from '../../context/CartContext.jsx';
import { Check, Plus, Bell } from 'lucide-react';

export function CompactProductCard({ product }) {
  const { addItem, openDrawer } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const primaryImage =
    product.images?.[0]?.url ||
    product.images?.[0] ||
    product.media?.imageUrl ||
    'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=400&q=80';

  const secondaryImage =
    product.images?.[1]?.url ||
    product.images?.[1] ||
    primaryImage;

  const inStock = product.status !== 'archived' && (product.inStock !== false);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;

    try {
      await addItem(product.id || product._id, 1, 'M', product);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
      openDrawer();
    } catch {
      // If error or unauthenticated, let customer click through to PDP
    }
  };

  return (
    <div
      className="group flex flex-col w-full max-w-[150px] mx-auto text-niksen-black select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 40% Scaled Image Container with aspect-[5/7] */}
      <Link
        to={`/products/${product.slug || product._id}`}
        className="relative block w-full aspect-[5/7] bg-niksen-border overflow-hidden rounded-micro mb-2"
        aria-label={product.name || product.title || 'Product'}
      >
        <img
          src={isHovered && secondaryImage ? secondaryImage : primaryImage}
          alt={product.name || product.title || 'DripRack Garment'}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-106"
        />

        {/* Status Micro-Badge */}
        {product.isRestock && (
          <span className="absolute top-1 left-1 bg-black text-white text-[8px] font-mono uppercase px-1 py-0.5 rounded-micro tracking-wider">
            RESTOCK
          </span>
        )}

        {/* Quick Action Button Overlay */}
        <button
          onClick={handleQuickAdd}
          className={`absolute bottom-1.5 inset-x-1.5 py-1 px-1.5 text-[9px] font-semibold uppercase tracking-wider rounded-micro flex items-center justify-center gap-1 transition-all duration-200 shadow-sm ${
            added
              ? 'bg-emerald-600 text-white opacity-100'
              : inStock
              ? 'bg-black text-white opacity-0 group-hover:opacity-100 hover:bg-neutral-800'
              : 'bg-neutral-800 text-neutral-300 opacity-0 group-hover:opacity-100'
          }`}
          aria-label={inStock ? 'Quick Add to Bag' : 'Notify When Back in Stock'}
        >
          {added ? (
            <>
              <Check size={10} />
              <span>ADDED</span>
            </>
          ) : inStock ? (
            <>
              <Plus size={10} />
              <span>QUICK ADD</span>
            </>
          ) : (
            <>
              <Bell size={10} />
              <span>NOTIFY ME</span>
            </>
          )}
        </button>
      </Link>

      {/* Legible Micro-Typography */}
      <Link
        to={`/products/${product.slug || product._id}`}
        className="space-y-0.5 group-hover:opacity-75 transition-opacity"
      >
        <h4 className="font-sans text-[11px] font-medium leading-tight text-niksen-black line-clamp-1 uppercase">
          {product.name || product.title || 'GARMENT'}
        </h4>
        <div className="flex items-center gap-1 text-[11px] font-semibold text-niksen-black font-mono">
          <span>{formatPrice(product.priceCents)}</span>
        </div>
      </Link>
    </div>
  );
}

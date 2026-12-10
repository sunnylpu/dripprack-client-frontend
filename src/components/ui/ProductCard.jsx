import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../lib/formatters.js';
import { useCart } from '../../context/CartContext.jsx';
import { Heart, Plus, Check } from 'lucide-react';

export function ProductCard({ product, showCategory = false }) {
  const { addItem, openDrawer } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(() => {
    try {
      const list = JSON.parse(localStorage.getItem('dripprack_wishlist') || '[]');
      return list.includes(product?.id || product?._id);
    } catch {
      return false;
    }
  });
  const [addingSize, setAddingSize] = useState(null);

  if (!product) return null;

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=700&q=80'];

  const primaryImage = images[0];
  const secondaryImage = product.secondaryHoverImage || (images.length > 1 ? images[1] : null);

  const availableStock = product.stock?.available ?? 10;
  const isOutOfStock = availableStock <= 0;
  const isLowStock = availableStock > 0 && availableStock <= 3;
  const slugOrId = product.slug || product._id;
  const productName = product.name || product.title || 'DripRack Garment';

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const list = JSON.parse(localStorage.getItem('dripprack_wishlist') || '[]');
      const id = product.id || product._id;
      let nextList;
      if (list.includes(id)) {
        nextList = list.filter((item) => item !== id);
        setIsWishlisted(false);
      } else {
        nextList = [...list, id];
        setIsWishlisted(true);
      }
      localStorage.setItem('dripprack_wishlist', JSON.stringify(nextList));
      window.dispatchEvent(new Event('dripprack_wishlist_updated'));
    } catch {
      setIsWishlisted(!isWishlisted);
    }
  };

  const handleQuickAdd = async (e, sizeLabel = 'M') => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    setAddingSize(sizeLabel);
    try {
      await addItem(product.id || product._id, 1, sizeLabel, product);
      setTimeout(() => {
        setAddingSize(null);
        openDrawer();
      }, 300);
    } catch {
      setAddingSize(null);
    }
  };

  return (
    <div
      className="group flex flex-col relative select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 5:7 Aspect Ratio Image Container */}
      <div className="relative w-full aspect-portrait overflow-hidden bg-niksen-border rounded-micro block">
        <Link to={`/products/${slugOrId}`} className="block w-full h-full">
          {/* Primary Image */}
          <img
            src={primaryImage}
            alt={productName}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-106 ${
              secondaryImage && isHovered ? 'opacity-0' : 'opacity-100'
            }`}
            loading="lazy"
          />

          {/* Secondary Lookbook Pose Image (on hover) */}
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={`${productName} alternate angle`}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ease-in-out ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Floating Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
          {product.badge && (
            <span className="bg-black/90 text-white text-[9px] font-mono tracking-wider px-1.5 py-0.5 uppercase font-medium rounded-micro shadow-xs">
              {product.badge.replace('_', ' ')}
            </span>
          )}
          {isLowStock && !isOutOfStock && (
            <span className="bg-amber-600/90 text-white text-[9px] font-mono tracking-wider px-1.5 py-0.5 uppercase font-medium rounded-micro shadow-xs">
              LOW STOCK
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-neutral-800 text-neutral-300 text-[9px] font-mono tracking-wider px-1.5 py-0.5 uppercase font-medium rounded-micro shadow-xs">
              SOLD OUT
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          onClick={toggleWishlist}
          className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-xs transition-all duration-200 z-10 ${
            isWishlisted
              ? 'bg-red-600 text-white opacity-100 shadow-md scale-110'
              : 'bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:bg-black/80'
          }`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick Add Size Chips Overlay on Hover */}
        {!isOutOfStock && (
          <div className="absolute bottom-2 inset-x-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col gap-1 bg-black/75 backdrop-blur-sm p-1.5 rounded-micro border border-white/10">
            <span className="text-[8px] font-mono text-white/70 uppercase tracking-widest text-center block">
              QUICK ADD SIZE
            </span>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-mono font-semibold">
              {['S', 'M', 'L', 'XL'].map((size) => (
                <button
                  key={size}
                  onClick={(e) => handleQuickAdd(e, size)}
                  className="py-1 bg-white/10 hover:bg-white text-white hover:text-black rounded-micro transition-colors flex items-center justify-center"
                >
                  {addingSize === size ? <Check size={11} /> : size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Title & Price Below Image */}
      <div className="pt-2 pb-1 flex flex-col justify-between flex-grow">
        <div>
          {showCategory && (
            <p className="text-[10px] tracking-wider text-niksen-muted uppercase mb-0.5">
              {product.category?.name || product.subtitle || 'GARMENT'}
            </p>
          )}
          <Link
            to={`/products/${slugOrId}`}
            className="text-[11px] font-medium uppercase tracking-normal text-niksen-black block hover:underline line-clamp-1"
          >
            {productName}
          </Link>
          {product.subtitle && !showCategory && (
            <p className="text-[10px] text-niksen-muted uppercase truncate mt-0.5">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-[11px] font-mono font-semibold text-niksen-black">
            {formatPrice(product.priceCents)}
          </span>
          {isLowStock && (
            <span className="text-[9px] font-mono text-red-600 uppercase">
              ONLY {availableStock} LEFT
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

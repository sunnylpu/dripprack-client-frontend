import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCents } from '../../lib/formatters.js';

export function ProductCard({ product, showCategory = false }) {
  const [isHovered, setIsHovered] = useState(false);

  if (!product) return null;

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=700&q=80'];

  const primaryImage = images[0];
  const secondaryImage = product.secondaryHoverImage || (images.length > 1 ? images[1] : null);

  const availableStock = product.stock?.available ?? 0;
  const isOutOfStock = availableStock <= 0;
  const slugOrId = product.slug || product._id;

  return (
    <div
      className="group flex flex-col relative select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 5:7 Aspect Ratio Image Container */}
      <Link
        to={`/products/${slugOrId}`}
        className="relative w-full aspect-portrait overflow-hidden bg-niksen-border rounded-micro block"
      >
        {/* Primary Image */}
        <img
          src={primaryImage}
          alt={product.name}
          className={`w-full h-full object-cover object-center transition-opacity duration-300 ease-in-out ${
            secondaryImage && isHovered ? 'opacity-0' : 'opacity-100'
          }`}
          loading="lazy"
        />

        {/* Secondary Lookbook Pose Image (on hover) */}
        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate look`}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ease-in-out ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
          />
        )}

        {/* Floating Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
          {product.badge && (
            <span className="bg-niksen-black/85 text-niksen-white text-[9px] tracking-wider px-1.5 py-0.5 uppercase font-medium rounded-micro">
              {product.badge.replace('_', ' ')}
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-niksen-muted/90 text-niksen-white text-[9px] tracking-wider px-1.5 py-0.5 uppercase font-medium rounded-micro">
              SOLD OUT
            </span>
          )}
        </div>
      </Link>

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
            className="text-[11px] font-medium uppercase tracking-normal text-niksen-black block group-hover:underline line-clamp-1"
          >
            {product.name}
          </Link>
          {product.subtitle && !showCategory && (
            <p className="text-[10px] text-niksen-muted uppercase truncate mt-0.5">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-[11px] font-mono text-niksen-black">
            {formatCents(product.priceCents)}
          </span>
          {availableStock > 0 && availableStock <= 3 && (
            <span className="text-[9px] font-mono text-niksen-muted uppercase">
              ONLY {availableStock} LEFT
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
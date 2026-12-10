import React from 'react';
import { Link } from 'react-router-dom';
import { categoriesData } from '../../data/categories.js';
import { useStore } from '../../context/StoreContext.jsx';
import { ArrowRight } from 'lucide-react';

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=1000&q=80'
];

export function CategoryGrid() {
  const { categories, getSection } = useStore();
  const catSec = getSection('home_categories');
  if (catSec?.isActive === false) return null;

  const displayCategories =
    Array.isArray(categories) && categories.length > 0
      ? categories.map((cat, idx) => {
          const fallbackMatch = categoriesData.find((f) => f.slug === cat.slug);
          return {
            id: cat._id || cat.slug,
            name: cat.name,
            slug: cat.slug,
            image: cat.bannerImageUrl || fallbackMatch?.image || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
            video: cat.bannerVideoUrl || null,
            count:
              cat.displayCountLabel ||
              (typeof cat.productCount === 'number'
                ? `${cat.productCount} ${cat.productCount === 1 ? 'Piece' : 'Pieces'}`
                : fallbackMatch?.count || 'DROP'),
            description: cat.description || fallbackMatch?.description || ''
          };
        })
      : categoriesData;

  return (
    <section id="shop_by_category" className="w-full px-4 md:px-6">
      {/* Section Header Bar */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-niksen-border">
        <div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-niksen-muted block mb-1">
            {catSec?.content?.subheading || 'EXPLORE THE UNIVERSE'}
          </span>
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight uppercase text-niksen-black">
            {catSec?.content?.heading || 'Shop by Category'}
          </h2>
        </div>

        <Link
          to="/shop"
          className="group inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-niksen-black hover:opacity-60 transition-opacity"
        >
          <span>VIEW FULL CATALOG</span>
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Asymmetric Editorial Grid (3 columns on desktop, 2 columns on mobile) */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 auto-rows-[220px] sm:auto-rows-[260px] md:auto-rows-[300px]">
        {displayCategories.map((cat, index) => {
          // Asymmetric editorial spans: First item (Jackets) is large hero (2 cols, 2 rows on desktop)
          // 5th item (Pants) spans 2 rows on desktop for visual balance
          const spanClass =
            index === 0
              ? 'col-span-2 md:col-span-2 row-span-2'
              : index === 4
              ? 'col-span-1 md:col-span-1 row-span-1 md:row-span-2'
              : 'col-span-1 row-span-1';

          return (
            <Link
              key={cat.id}
              to={`/collections/${cat.slug}`}
              className={`group relative overflow-hidden rounded-micro bg-neutral-900 select-none block ${spanClass}`}
            >
              {/* Full-Bleed Category Background Media */}
              {cat.video ? (
                <video
                  src={cat.video}
                  poster={cat.image || undefined}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
                />
              ) : (
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
                />
              )}

              {/* Gradient Vignette Overlay (Darkens on hover) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300 group-hover:from-black/95" />

              {/* Content Placement: Bottom-Left Card Anchor */}
              <div className="absolute inset-0 p-4 md:p-6 flex flex-col justify-between text-white">
                {/* Top Badge: Item Count */}
                <div className="flex justify-end">
                  <span className="font-mono text-[9px] md:text-[10px] tracking-wider uppercase bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-micro border border-white/10 text-white/90">
                    {cat.count}
                  </span>
                </div>

                {/* Bottom Lockup: Bold Title & Animated Arrow Cue */}
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold uppercase tracking-tight text-white leading-none">
                    {cat.name}
                  </h3>

                  {index === 0 && (
                    <p className="hidden md:block text-xs font-sans text-white/80 line-clamp-1 max-w-md pt-1">
                      {cat.description}
                    </p>
                  )}

                  <div className="pt-2 flex items-center gap-1.5 text-[11px] md:text-xs font-semibold tracking-wider uppercase text-white/90 group-hover:text-white">
                    <span>SHOP NOW</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-300 ease-out group-hover:translate-x-1.5"
                    />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

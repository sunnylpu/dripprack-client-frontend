import React from 'react';
import { Link } from 'react-router-dom';
import { categoriesData } from '../../data/categories.js';
import { ArrowRight } from 'lucide-react';

export function CategoryGrid() {
  return (
    <section id="shop_by_category" className="w-full px-4 md:px-6">
      {/* Section Header Bar */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-niksen-border">
        <div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-niksen-muted block mb-1">
            EXPLORE THE UNIVERSE
          </span>
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight uppercase text-niksen-black">
            Shop by Category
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
        {categoriesData.map((cat, index) => {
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
              {/* Full-Bleed Category Background Image */}
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
              />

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

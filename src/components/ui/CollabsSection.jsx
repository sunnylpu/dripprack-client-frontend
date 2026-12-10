import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collabsData } from '../../data/collabs.js';
import { useStore } from '../../context/StoreContext.jsx';
import { ArrowRight, Clock, Sparkles } from 'lucide-react';

export function CollabsSection() {
  const { collections, config, getSection } = useStore();
  const collabSec = getSection('home_collabs');

  const liveCollabs = (collections || [])
    .filter((c) => c.type === 'COLLABORATION' && c.isActive !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((c, idx) => ({
      id: c._id || c.slug,
      brand: c.brand || c.title?.split('×')?.[1]?.trim() || 'CULTURE',
      title: c.title,
      image: c.bannerImageUrl || collabsData[idx % collabsData.length]?.image,
      video: c.bannerVideoUrl || null,
      description: c.description || c.heroSubheading || collabsData[idx % collabsData.length]?.description || '',
      link: `/collections/${c.slug}`,
      year: c.season || '2026',
      tag: c.tag || 'LIMITED DROP',
      location: c.location || 'India / Global',
      itemsCount: c.itemsCountLabel || (Array.isArray(c.products) ? `${c.products.length} Pieces` : 'Capsule'),
      dropDate: c.dropDate || null,
      featured: Boolean(c.isFeaturedOnHome) || idx === 0
    }));

  const activeCollabs = liveCollabs.length > 0 ? liveCollabs : collabsData;
  const featuredCollab = activeCollabs.find((c) => c.featured) || activeCollabs[0];
  const pastCollabs = activeCollabs.filter((c) => c.id !== featuredCollab?.id);

  // Live countdown timer for featured drop
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 14, minutes: 22, seconds: 45 });

  useEffect(() => {
    const target = new Date(featuredCollab?.dropDate || Date.now() + 3 * 86400000).getTime();

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, [featuredCollab?.dropDate]);

  if (collabSec?.isActive === false) return null;

  return (
    <section id="collabs" className="w-full px-4 md:px-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-4 mb-6 border-b border-niksen-border gap-2">
        <div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-niksen-muted block mb-1">
            CREATIVE PARTNERSHIPS
          </span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight uppercase text-niksen-black leading-none">
            {collabSec?.content?.heading || config?.editorial?.collabsHeading || 'COLLABS'}
          </h2>
          <p className="text-xs md:text-sm text-niksen-muted font-sans font-light mt-1">
            {collabSec?.content?.subheading || config?.editorial?.collabsSubheading || 'DripRack × The Culture'}
          </p>
        </div>

        <Link
          to="/projects"
          className="group inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-niksen-black hover:opacity-60 transition-opacity"
        >
          <span>EXPLORE COLLAB ARCHIVE</span>
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* 1. Large Hero Card: Latest Featured Collab with Split Layout */}
      {featuredCollab && (
        <div className="bg-neutral-950 text-white rounded-micro overflow-hidden border border-neutral-800 shadow-xl mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left 7 cols: Editorial Media (Video if uploaded in Admin, else Photo) */}
            <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[500px] overflow-hidden group">
              {featuredCollab.video ? (
                <video
                  src={featuredCollab.video}
                  poster={featuredCollab.image || undefined}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
                />
              ) : (
                <img
                  src={featuredCollab.image}
                  alt={featuredCollab.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-106"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-transparent to-transparent lg:hidden" />

              {/* Limited Drop Badge Overlay */}
              <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-red-600/90 backdrop-blur-xs text-white text-[10px] font-mono font-semibold uppercase px-2.5 py-1 rounded-micro tracking-wider">
                <Sparkles size={12} />
                <span>{featuredCollab.tag}</span>
              </div>
            </div>

            {/* Right 5 cols: Oversized Typography, Countdown, & Narrative */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>SEASON: {featuredCollab.year}</span>
                  <span>{featuredCollab.location}</span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-tight">
                  {featuredCollab.title}
                </h3>

                <p className="text-xs sm:text-sm text-neutral-300 font-sans font-light leading-relaxed">
                  {featuredCollab.description}
                </p>

                {/* Live Countdown Timer */}
                <div className="p-4 bg-neutral-900 border border-white/10 rounded-micro space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-amber-400 tracking-wider">
                    <Clock size={12} />
                    <span>LIMITED DROP COUNTDOWN</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center font-mono">
                    <div className="bg-black/60 p-2 rounded-micro border border-white/5">
                      <span className="text-lg sm:text-xl font-bold text-white block">
                        {String(timeLeft.days).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] text-neutral-400 uppercase">DAYS</span>
                    </div>
                    <div className="bg-black/60 p-2 rounded-micro border border-white/5">
                      <span className="text-lg sm:text-xl font-bold text-white block">
                        {String(timeLeft.hours).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] text-neutral-400 uppercase">HRS</span>
                    </div>
                    <div className="bg-black/60 p-2 rounded-micro border border-white/5">
                      <span className="text-lg sm:text-xl font-bold text-white block">
                        {String(timeLeft.minutes).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] text-neutral-400 uppercase">MIN</span>
                    </div>
                    <div className="bg-black/60 p-2 rounded-micro border border-white/5">
                      <span className="text-lg sm:text-xl font-bold text-red-500 block animate-pulse">
                        {String(timeLeft.seconds).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] text-neutral-400 uppercase">SEC</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* View Collab CTA Button */}
              <div className="pt-2">
                <Link
                  to={featuredCollab.link}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-black font-semibold text-xs uppercase px-6 py-3 rounded-micro hover:bg-neutral-200 transition-colors tracking-wider"
                >
                  <span>VIEW COLLAB &bull; {featuredCollab.itemsCount}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Past Collabs Archive Row */}
      {pastCollabs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pastCollabs.map((collab) => (
            <div
              key={collab.id}
              className="group bg-neutral-100 border border-niksen-border rounded-micro overflow-hidden flex flex-col sm:flex-row items-stretch"
            >
              <div className="sm:w-1/2 aspect-[4/3] sm:aspect-auto overflow-hidden relative">
                <img
                  src={collab.image}
                  alt={collab.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-106"
                />
                <span className="absolute top-2 left-2 bg-black/70 backdrop-blur-xs text-white text-[9px] font-mono px-2 py-0.5 rounded-micro uppercase">
                  {collab.tag}
                </span>
              </div>

              <div className="sm:w-1/2 p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-niksen-muted block">
                    DROP ARCHIVE &bull; {collab.year}
                  </span>
                  <h4 className="font-display text-lg font-bold uppercase tracking-tight text-niksen-black">
                    {collab.title}
                  </h4>
                  <p className="text-xs text-niksen-muted font-sans font-light line-clamp-2">
                    {collab.description}
                  </p>
                </div>

                <Link
                  to={collab.link}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-niksen-black hover:opacity-60 transition-opacity"
                >
                  <span>VIEW ARCHIVE</span>
                  <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

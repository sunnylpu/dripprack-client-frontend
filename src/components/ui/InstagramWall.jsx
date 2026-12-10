import React, { useState, useRef } from 'react';
import { instagramWallData } from '../../data/instagramWall.js';
import { useStore } from '../../context/StoreContext.jsx';
import { Play, Instagram, Star, CheckCircle, X, ExternalLink, Volume2, VolumeX } from 'lucide-react';

export function InstagramWall() {
  const { getSection, config } = useStore();
  const wallSec = getSection('home_instagram_wall');
  const [activeItem, setActiveItem] = useState(null);
  const [isModalMuted, setIsModalMuted] = useState(true);

  if (wallSec?.isActive === false) return null;

  const rawItems = Array.isArray(wallSec?.items) && wallSec.items.length > 0 ? wallSec.items : instagramWallData;
  const wallItems = rawItems.map((entry, idx) => ({
    ...entry,
    id: entry.id || `wall_${idx}`,
    type: entry.type || 'review',
    src: entry.src || '',
    poster: entry.poster || entry.photo || '',
    photo:
      entry.photo ||
      entry.poster ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    quote: entry.quote || entry.caption || '',
    caption: entry.caption || entry.quote || '',
    name: entry.name || entry.username || 'DripRack Member',
    username: entry.username || '@dripprack'
  }));
  const igHandle = config?.editorial?.instagramHandle || '@dripprack';
  const igUrl = config?.storeInfo?.socials?.instagram || 'https://instagram.com/dripprack';

  return (
    <section id="instagram_wall" className="w-full px-4 md:px-6 py-12 md:py-16 border-t border-niksen-border bg-neutral-950 text-white">
      {/* Header Lockup */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#fcb045] uppercase mb-1.5">
            <Instagram size={14} />
            <span>COMMUNITY SPOTLIGHT</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight uppercase text-white leading-none">
            {wallSec?.content?.heading || config?.editorial?.instagramHeading || 'THE INSTAGRAM WALL'}
          </h2>
          <p className="text-xs md:text-sm text-neutral-400 font-sans font-light mt-1.5">
            {wallSec?.content?.subheading || config?.editorial?.instagramSubheading || 'Real people. Real drip.'}{' '}
            <span className="text-white font-medium">{igHandle}</span>
          </p>
        </div>

        {/* CTA: Follow on Instagram with signature chromatic gradient border */}
        <div>
          <a
            href={igUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center justify-center p-[1.5px] rounded-full overflow-hidden bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] shadow-lg hover:shadow-pink-500/20 transition-all duration-300"
          >
            <span className="relative px-5 py-2.5 rounded-full bg-black flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-white group-hover:bg-neutral-900 transition-colors">
              <Instagram size={15} />
              <span>FOLLOW {igHandle.toUpperCase()}</span>
            </span>
          </a>
        </div>
      </div>

      {/* Masonry / Staggered Grid (4 columns on desktop, 2 on mobile) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {wallItems.map((item) => (
          <InstagramWallCard
            key={item.id}
            item={item}
            onOpen={() => setActiveItem(item)}
          />
        ))}
      </div>

      {/* Interactive Lightbox / Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative max-w-lg w-full bg-neutral-900 border border-white/10 rounded-micro overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-neutral-950">
              <div className="flex items-center gap-2.5">
                <div className="p-1 rounded-full bg-gradient-to-tr from-yellow-500 to-pink-500 text-white">
                  <Instagram size={14} />
                </div>
                <div>
                  <span className="text-xs font-semibold text-white block leading-none">
                    {activeItem.username}
                  </span>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {activeItem.type === 'video' ? 'Reel Clip' : 'Verified Review'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveItem(null)}
                className="p-1.5 rounded-micro text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            {activeItem.type === 'video' ? (
              <div className="relative aspect-[9/16] max-h-[70vh] w-full bg-black flex items-center justify-center overflow-hidden">
                <video
                  src={activeItem.src}
                  poster={activeItem.poster}
                  autoPlay
                  loop
                  playsInline
                  muted={isModalMuted}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setIsModalMuted(!isModalMuted)}
                  className="absolute bottom-4 right-4 p-2 bg-black/60 rounded-full text-white backdrop-blur-xs hover:bg-black/80 transition-colors"
                >
                  {isModalMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={activeItem.photo}
                    alt={activeItem.name}
                    className="w-14 h-14 rounded-full object-cover border border-white/20"
                  />
                  <div>
                    <h4 className="font-sans text-sm font-semibold text-white">
                      {activeItem.name}
                    </h4>
                    <span className="text-xs text-neutral-400 font-mono">
                      {activeItem.username}
                    </span>
                    <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium mt-0.5">
                      <CheckCircle size={12} />
                      <span>Verified Buyer</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(activeItem.rating || 5)].map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" />
                  ))}
                </div>

                <blockquote className="text-sm font-sans leading-relaxed text-neutral-200 italic border-l-2 border-white/20 pl-3">
                  "{activeItem.quote}"
                </blockquote>

                {activeItem.productTagged && (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-neutral-400">Tagged: {activeItem.productTagged}</span>
                    <a
                      href="/shop"
                      className="text-white hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Shop Look</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Modal Footer Caption */}
            {activeItem.caption && (
              <div className="p-4 bg-neutral-950 border-t border-white/10 text-xs text-neutral-300">
                <p>{activeItem.caption}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function InstagramWallCard({ item, onOpen }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleMouseEnter = () => {
    if (item.type === 'video' && videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (item.type === 'video' && videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  if (item.type === 'video') {
    return (
      <div
        onClick={onOpen}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="group relative aspect-[9/16] rounded-micro overflow-hidden bg-neutral-900 cursor-pointer select-none border border-white/5"
      >
        <video
          ref={videoRef}
          src={item.src}
          poster={item.poster}
          muted
          loop
          playsInline
          preload="none"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-106"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20 group-hover:from-black/90 transition-opacity" />

        {/* Center Play Glyph */}
        <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}>
          <div className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-xs flex items-center justify-center text-white border border-white/20 group-hover:scale-110 transition-transform">
            <Play size={16} fill="white" className="ml-0.5" />
          </div>
        </div>

        {/* Bottom Lockup */}
        <div className="absolute bottom-0 inset-x-0 p-3 flex flex-col justify-end text-white">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="flex items-center gap-1 font-semibold text-white/90">
              <Instagram size={12} />
              <span>{item.username}</span>
            </span>
            {item.likes && <span className="text-white/60">{item.likes}</span>}
          </div>
          {item.caption && (
            <p className="text-[11px] font-sans text-neutral-300 line-clamp-1 mt-1">
              {item.caption}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Review Tile
  return (
    <div
      onClick={onOpen}
      className="group relative aspect-[9/16] rounded-micro overflow-hidden bg-neutral-900 border border-white/10 p-4 flex flex-col justify-between cursor-pointer select-none hover:border-white/30 transition-all"
    >
      {/* Background Customer Photo with heavy dark tint */}
      <img
        src={item.photo}
        alt={item.name}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-35 transition-opacity group-hover:scale-106 duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/80 to-transparent" />

      {/* Review Content Overlay */}
      <div className="relative z-10 space-y-3">
        {/* Top Badges */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/60 border border-emerald-800/40 px-1.5 py-0.5 rounded-micro">
            <CheckCircle size={10} />
            <span>Verified</span>
          </span>
          <Instagram size={14} className="text-white/40" />
        </div>

        {/* 5 Stars */}
        <div className="flex items-center gap-0.5 text-amber-400">
          {[...Array(item.rating || 5)].map((_, i) => (
            <Star key={i} size={12} fill="currentColor" />
          ))}
        </div>

        {/* Quote */}
        <p className="text-xs font-sans text-white/95 leading-relaxed line-clamp-4 italic">
          "{item.quote}"
        </p>
      </div>

      {/* Customer Attribution */}
      <div className="relative z-10 pt-3 border-t border-white/10 flex items-center gap-2">
        <img
          src={item.photo}
          alt={item.name}
          className="w-7 h-7 rounded-full object-cover border border-white/20"
        />
        <div className="overflow-hidden">
          <span className="text-xs font-semibold text-white block truncate leading-tight">
            {item.name}
          </span>
          <span className="text-[10px] text-neutral-400 font-mono block truncate">
            {item.username}
          </span>
        </div>
      </div>
    </div>
  );
}

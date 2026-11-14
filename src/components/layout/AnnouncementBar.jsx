import React from 'react';
import { useStore } from '../../context/StoreContext.jsx';
import { Link } from 'react-router-dom';

export function AnnouncementBar() {
  const { announcement } = useStore();

  const text = announcement?.text || 'All prices include duties and taxes. No surprises at delivery.';
  const link = announcement?.link || '/pages/support';

  return (
    <aside
      aria-label="Store Announcement"
      className="bg-niksen-white text-niksen-black h-8 px-4 flex items-center justify-center text-center border-b border-niksen-border select-none overflow-hidden z-50 relative"
    >
      <Link
        to={link}
        className="text-[11px] md:text-xs font-medium tracking-normal hover:opacity-75 transition-opacity truncate block max-w-3xl font-sans"
      >
        {text}
      </Link>
    </aside>
  );
}
import React from 'react';
import { useStore } from '../../context/StoreContext.jsx';
import { Link } from 'react-router-dom';

export function AnnouncementBar() {
  const { announcement } = useStore();

  const text = announcement?.text || 'FREE ALL-INDIA EXPRESS SHIPPING ON ORDERS ABOVE ₹1,999 • COD AVAILABLE';
  const link = announcement?.link || '/shop';

  return (
    <aside
      aria-label="Store Announcement"
      className="bg-black text-white h-7.5 px-4 flex items-center justify-center text-center border-b border-neutral-800 select-none overflow-hidden z-50 relative"
    >
      <Link
        to={link}
        className="text-[10px] sm:text-[11px] font-mono font-medium tracking-wider hover:opacity-75 transition-opacity truncate block max-w-3xl"
      >
        {text}
      </Link>
    </aside>
  );
}

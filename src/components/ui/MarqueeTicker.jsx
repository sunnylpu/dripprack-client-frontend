import React from 'react';
import { Sparkles, Truck, ShieldCheck, Zap } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

const CYCLIC_ICONS = [Truck, Sparkles, ShieldCheck, Zap];

export function MarqueeTicker() {
  const { config } = useStore();
  const freeThreshold = Number(config?.pricing?.freeShippingThresholdRupees ?? 1999).toLocaleString('en-IN');

  const rawItems =
    Array.isArray(config?.marqueeItems) && config.marqueeItems.length > 0
      ? config.marqueeItems
      : [
          `FREE ALL-INDIA SHIPPING ABOVE ₹${freeThreshold}`,
          'NEW SEASONAL DROP LIVE',
          'CASH ON DELIVERY (COD) AVAILABLE NATIONWIDE',
          'INSTANT UPI PAYMENTS (GPAY / PHONEPE / PAYTM)',
          'ENGINEERED BETWEEN MONTREAL & SEOUL'
        ];

  const items = rawItems.map((entry, i) =>
    typeof entry === 'string'
      ? { text: entry, icon: CYCLIC_ICONS[i % CYCLIC_ICONS.length] }
      : { text: entry.text, icon: entry.icon || CYCLIC_ICONS[i % CYCLIC_ICONS.length] }
  );

  return (
    <div className="w-full bg-black text-white py-2.5 overflow-hidden border-y border-neutral-800 select-none">
      <div className="animate-marquee flex items-center gap-8 text-[11px] font-mono tracking-widest uppercase font-semibold whitespace-nowrap">
        {[...items, ...items, ...items].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="flex items-center gap-2.5 opacity-90 hover:opacity-100 transition-opacity">
              <Icon size={12} className="text-[#f00f00] flex-shrink-0" />
              <span>{item.text}</span>
              <span className="text-neutral-600 pl-4">&bull;</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { Sparkles, Truck, ShieldCheck, Zap } from 'lucide-react';

export function MarqueeTicker() {
  const items = [
    { text: 'FREE ALL-INDIA SHIPPING ABOVE ₹1,999', icon: Truck },
    { text: 'NEW SEASONAL DROP LIVE', icon: Sparkles },
    { text: 'CASH ON DELIVERY (COD) AVAILABLE NATIONWIDE', icon: ShieldCheck },
    { text: 'INSTANT UPI PAYMENTS (GPAY / PHONEPE / PAYTM)', icon: Zap },
    { text: 'ENGINEERED BETWEEN MONTREAL & SEOUL', icon: Sparkles }
  ];

  return (
    <div className="w-full bg-black text-white py-2.5 overflow-hidden border-y border-neutral-800 select-none">
      <div className="animate-marquee flex items-center gap-8 text-[11px] font-mono tracking-widest uppercase font-semibold whitespace-nowrap">
        {/* Render repeated twice for continuous loop */}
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

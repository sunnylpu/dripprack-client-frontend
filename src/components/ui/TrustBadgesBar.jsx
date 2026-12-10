import React from 'react';
import { RotateCcw, Banknote, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

const ICON_MAP = {
  RotateCcw,
  Banknote,
  ShieldCheck,
  Truck
};

export function TrustBadgesBar() {
  const { config } = useStore();
  const freeThreshold = config?.pricing?.freeShippingThresholdRupees ?? 1999;

  const fallbackPillars = [
    {
      icon: 'RotateCcw',
      title: '7-DAY EASY RETURNS',
      subtitle: 'Hassle-free doorstep reverse pickup'
    },
    {
      icon: 'Banknote',
      title: 'CASH ON DELIVERY',
      subtitle: 'Pay cash or UPI upon delivery'
    },
    {
      icon: 'ShieldCheck',
      title: '100% SECURE PAYMENTS',
      subtitle: 'UPI, RuPay, Cards & NetBanking'
    },
    {
      icon: 'Truck',
      title: 'EXPRESS ALL-INDIA DISPATCH',
      subtitle: `Free delivery on orders above ₹${Number(freeThreshold).toLocaleString('en-IN')}`
    }
  ];

  const pillars =
    Array.isArray(config?.trustBadges) && config.trustBadges.length > 0
      ? config.trustBadges
      : fallbackPillars;

  return (
    <section className="w-full px-4 md:px-6 py-4 bg-neutral-50 border-b border-niksen-border select-none">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {pillars.map((p, idx) => {
          const Icon = ICON_MAP[p.icon] || ShieldCheck;
          return (
            <div key={idx} className="flex items-center gap-3">
              <div className="p-2 rounded-micro bg-white border border-niksen-border text-niksen-black flex-shrink-0 shadow-2xs">
                <Icon size={18} />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[11px] font-mono font-bold tracking-wider uppercase text-niksen-black leading-tight">
                  {p.title}
                </h4>
                <p className="text-[10px] text-niksen-muted font-sans font-light leading-tight">
                  {p.subtitle || p.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

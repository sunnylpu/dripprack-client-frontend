import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

export function Footer() {
  const { config } = useStore();
  const paymentMethods = [
    { label: 'UPI' },
    { label: 'GPAY' },
    { label: 'PHONEPE' },
    { label: 'PAYTM' },
    { label: 'RUPAY' },
    { label: 'VISA' },
    { label: 'MASTERCARD' },
    { label: 'NETBANKING' },
    { label: 'COD' }
  ];

  return (
    <footer className="bg-black text-white border-t border-neutral-800 selection:bg-white selection:text-black text-[11px] leading-relaxed font-sans">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        {/* Top VIP WhatsApp Bar */}
        <div className="pb-10 mb-10 border-b border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="p-2.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <MessageSquare size={18} />
            </div>
            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                JOIN THE DRIPRACK VIP WHATSAPP CLUB
              </h4>
              <p className="text-xs text-neutral-400 font-sans">
                Early drop access, exclusive restock alerts &amp; concierge sizing assistance.
              </p>
            </div>
          </div>

          <a
            href={`https://wa.me/${(config?.storeInfo?.whatsappNumber || '919999999999').replace(/\D/g, '')}?text=${encodeURIComponent(config?.storeInfo?.whatsappText || "Hi DripRack, I'd like to join the VIP drop list")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs tracking-wider uppercase px-5 py-2.5 rounded-micro transition-colors flex items-center gap-2"
          >
            <span>CONNECT ON WHATSAPP</span>
          </a>
        </div>

        {/* 5-Column Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-neutral-800 text-neutral-300">
          {/* Col 1: Store Address */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px] text-white font-mono">
              FLAGSHIPS &amp; STUDIOS
            </p>
            <address className="not-italic space-y-1 text-xs text-neutral-400">
              <div>420 Rue Saint-Paul Ouest, Montreal</div>
              <div>24 Hannam-daero, Seoul</div>
              <div>Indiranagar 100ft Rd, Bangalore</div>
              <div>Bandra West, Mumbai</div>
            </address>
          </div>

          {/* Col 2: Store Hours */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px] text-white font-mono">
              CLIENT SERVICES
            </p>
            <div className="space-y-1 text-xs text-neutral-400">
              <div>Monday – Saturday: 10:00 – 20:00 IST</div>
              <div>Sunday: 12:00 – 18:00 IST</div>
              <div className="pt-2 text-[10px] text-emerald-400 font-mono">
                &bull; COD &amp; 7-Day Returns Active
              </div>
            </div>
          </div>

          {/* Col 3: Socials */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px] text-white font-mono">
              COMMUNITY
            </p>
            <ul className="space-y-1.5 uppercase font-medium text-neutral-400">
              <li>
                <a
                  href={config?.storeInfo?.socials?.instagram || "https://instagram.com/dripprack"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  INSTAGRAM (@DRIPRACK)
                </a>
              </li>
              <li>
                <a
                  href={config?.storeInfo?.socials?.tiktok || "https://tiktok.com/@dripprack"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  TIKTOK
                </a>
              </li>
              <li>
                <a
                  href={config?.editorial?.spotifyPlaylistUrl || "https://open.spotify.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  SPOTIFY SOUNDTRACK
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Information */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px] text-white font-mono">
              CUSTOMER ASSISTANCE
            </p>
            <ul className="space-y-1.5 uppercase font-medium text-neutral-400">
              <li>
                <Link to="/pages/about" className="hover:text-white transition-colors">
                  ABOUT DRIPRACK
                </Link>
              </li>
              <li>
                <Link to="/pages/support#contact" className="hover:text-white transition-colors">
                  CONTACT CONCIERGE
                </Link>
              </li>
              <li>
                <Link to="/pages/support#sizing" className="hover:text-white transition-colors">
                  STREETWEAR SIZING GUIDE
                </Link>
              </li>
              <li>
                <Link to="/pages/support#shipping" className="hover:text-white transition-colors">
                  INDIA SHIPPING &amp; DELIVERY
                </Link>
              </li>
              <li>
                <Link to="/pages/support#returns" className="hover:text-white transition-colors">
                  7-DAY RETURN POLICY
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Legal */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px] text-white font-mono">
              LEGAL &amp; COMPLIANCE
            </p>
            <ul className="space-y-1.5 uppercase font-medium text-neutral-400">
              <li>
                <Link to="/pages/support" className="hover:text-white transition-colors">
                  PRIVACY POLICY
                </Link>
              </li>
              <li>
                <Link to="/pages/support" className="hover:text-white transition-colors">
                  TERMS OF DISPATCH
                </Link>
              </li>
              <li>
                <Link to="/pages/support" className="hover:text-white transition-colors">
                  AUTHENTICITY GUARANTEE
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Indian Payment Badges Strip */}
        <div className="py-6 border-b border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
          <div className="flex items-center gap-2 text-xs font-mono text-neutral-400 uppercase">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>100% SECURE INDIAN CHECKOUT:</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {paymentMethods.map((pm) => (
              <span
                key={pm.label}
                className="px-2 py-1 rounded-micro bg-neutral-900 border border-neutral-800 text-[9px] font-mono font-bold tracking-wider text-neutral-300"
              >
                {pm.label}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-neutral-500 uppercase tracking-wider font-mono">
          <div>
            &copy; {new Date().getFullYear()} DRIPRACK STREETWEAR PRIVATE LIMITED. ALL RIGHTS RESERVED.
          </div>
          <div>
            MONTRÉAL &bull; SEOUL &bull; NEW DELHI &bull; MUMBAI
          </div>
        </div>
      </div>
    </footer>
  );
}

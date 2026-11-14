import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-niksen-white text-niksen-black border-t border-niksen-border selection:bg-niksen-black selection:text-niksen-white text-[11px] leading-relaxed font-sans">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        {/* 5-Column Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-niksen-border">
          {/* Col 1: Store Address */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px]">
              STORE ADDRESS
            </p>
            <address className="not-italic text-niksen-dark space-y-0.5">
              <div>655 Desnoyers, Suite 110</div>
              <div>Montreal, QC H4C 3C5</div>
              <div>Canada</div>
            </address>
          </div>

          {/* Col 2: Store Hours */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px]">
              STORE HOURS
            </p>
            <div className="text-niksen-dark space-y-0.5">
              <div>Sunday to Saturday: 12 – 5 PM</div>
              <div>Thursday &amp; Friday: 12 – 6 PM</div>
            </div>
          </div>

          {/* Col 3: Socials */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px]">
              SOCIALS
            </p>
            <ul className="space-y-1.5 uppercase font-medium">
              <li>
                <a
                  href="https://instagram.com/estudioniksen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  INSTAGRAM
                </a>
              </li>
              <li>
                <a
                  href="https://tiktok.com/@estudioniksen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  TIKTOK
                </a>
              </li>
              <li>
                <a
                  href="https://open.spotify.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  SPOTIFY SOUNDTRACK
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Information */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px]">
              INFORMATION
            </p>
            <ul className="space-y-1.5 uppercase font-medium">
              <li>
                <Link to="/pages/about" className="hover:underline">
                  ABOUT
                </Link>
              </li>
              <li>
                <Link to="/pages/support#contact" className="hover:underline">
                  CONTACT
                </Link>
              </li>
              <li>
                <Link to="/pages/support#sizing" className="hover:underline">
                  SIZE GUIDE
                </Link>
              </li>
              <li>
                <Link to="/pages/support#shipping" className="hover:underline">
                  SHIPPING
                </Link>
              </li>
              <li>
                <Link to="/pages/support#returns" className="hover:underline">
                  RETURNS
                </Link>
              </li>
              <li>
                <Link to="/pages/support#care" className="hover:underline">
                  GARMENT CARE
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Legal */}
          <div>
            <p className="font-semibold uppercase tracking-wider mb-3 text-[11px]">
              LEGAL
            </p>
            <ul className="space-y-1.5 uppercase font-medium">
              <li>
                <Link to="/pages/support" className="hover:underline">
                  PRIVACY POLICY
                </Link>
              </li>
              <li>
                <Link to="/pages/support" className="hover:underline">
                  TERMS OF SERVICE
                </Link>
              </li>
              <li>
                <Link to="/pages/support" className="hover:underline">
                  REFUND POLICY
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-niksen-muted uppercase tracking-wider">
          <div>
            &copy; {new Date().getFullYear()} ESTÚDIO NIKSEN. ALL RIGHTS RESERVED.
          </div>
          <div>
            ARCHIVE &bull; MONTRÉAL &bull; SEOUL
          </div>
        </div>
      </div>
    </footer>
  );
}
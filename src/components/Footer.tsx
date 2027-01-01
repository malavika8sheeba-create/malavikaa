import React from 'react';
import {Link} from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E7E5E4] bg-[#F4F2ED]">
      <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-serif text-[28px] font-semibold tracking-[0.14em] text-[#1C1917]"
            >
              ZENVIA
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#78716C]">
              Architectural fine jewelry cast in recycled 18k gold, rose gold, sterling silver, and 950 platinum. Designed for quiet permanence and effortless everyday wear.
            </p>
            <p className="mt-6 text-xs text-[#78716C]">
              New York · Antwerp · Milan
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h4 className="font-sans text-[11px] font-semibold tracking-[0.08em] text-[#1C1917] uppercase">
              Shop
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#78716C]">
              <li><Link to="/shop" className="hover:text-[#1C1917] transition-colors">All Pieces</Link></li>
              <li><Link to="/shop?category=Rings" className="hover:text-[#1C1917] transition-colors">Rings</Link></li>
              <li><Link to="/shop?category=Necklaces" className="hover:text-[#1C1917] transition-colors">Necklaces</Link></li>
              <li><Link to="/shop?category=Earrings" className="hover:text-[#1C1917] transition-colors">Earrings</Link></li>
              <li><Link to="/shop?category=Bracelets" className="hover:text-[#1C1917] transition-colors">Bracelets</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-sans text-[11px] font-semibold tracking-[0.08em] text-[#1C1917] uppercase">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#78716C]">
              <li><Link to="/collections" className="hover:text-[#1C1917] transition-colors">All Collections</Link></li>
              <li><Link to="/shop?collection=solstice-gold" className="hover:text-[#1C1917] transition-colors">Solstice Gold</Link></li>
              <li><Link to="/shop?collection=atelier-essentials" className="hover:text-[#1C1917] transition-colors">Atelier Essentials</Link></li>
              <li><Link to="/shop?collection=celestial-pave" className="hover:text-[#1C1917] transition-colors">Celestial Pavé</Link></li>
              <li><Link to="/shop?collection=heirloom-platinum" className="hover:text-[#1C1917] transition-colors">Heirloom Platinum</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-sans text-[11px] font-semibold tracking-[0.08em] text-[#1C1917] uppercase">
              Client Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#78716C]">
              <li>Complimentary insured shipping over $150</li>
              <li>30-day complimentary returns &amp; exchanges</li>
              <li>Lifetime manufacturing warranty</li>
              <li>concierge@zenviajewelry.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#E7E5E4] pt-6 text-xs text-[#78716C] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Zenvia Atelier. All rights reserved.</p>
          <p>Conflict-Free Certified · Recycled Precious Metals</p>
        </div>
      </div>
    </footer>
  );
};

import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {Heart, Menu, Search, ShoppingBag, X} from 'lucide-react';
import {CATEGORIES, PRODUCTS, formatPrice} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import {JewelryImage} from './JewelryImage';

const NAV_LINKS = [
  {label: 'All', to: '/shop'},
  {label: 'Rings', to: '/shop?category=Rings'},
  {label: 'Necklaces', to: '/shop?category=Necklaces'},
  {label: 'Earrings', to: '/shop?category=Earrings'},
  {label: 'Bracelets', to: '/shop?category=Bracelets'},
  {label: 'Collections', to: '/collections'},
];

export const Header: React.FC = () => {
  const {
    cartCount,
    wishlistCount,
    isSearchOpen,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
  } = useStore();

  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close transient overlays on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search, setSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [isSearchOpen]);

  const searchResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        p.metal.toLowerCase().includes(trimmed) ||
        p.shortDescription.toLowerCase().includes(trimmed)
    ).slice(0, 5);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const isNavActive = (to: string) => {
    if (to === '/collections') {
      return location.pathname === '/collections';
    }
    if (to === '/shop') {
      return (
        location.pathname === '/shop' &&
        !new URLSearchParams(location.search).get('category')
      );
    }
    const targetCat = new URLSearchParams(to.split('?')[1] || '').get('category');
    const currentCat = new URLSearchParams(location.search).get('category');
    return location.pathname === '/shop' && targetCat === currentCat;
  };

  return (
    <div className="sticky top-0 z-40 w-full bg-[#FAF9F6]/95 backdrop-blur-md">
      {/* Slim announcement bar (dismissible, <= 34px) */}
      {bannerVisible && (
        <div className="flex h-8 items-center justify-center border-b border-[#E7E5E4] bg-[#1C1917] px-10 text-center text-[11px] tracking-[0.04em] text-[#FAF9F6]">
          <span className="truncate">
            Complimentary insured shipping on orders over $150
          </span>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 flex h-6 w-6 items-center justify-center text-[#FAF9F6]/70 transition-colors hover:text-[#FAF9F6]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main single-row 3-zone header */}
      <header className="border-b border-[#E7E5E4]">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-8 lg:gap-8">
          {/* Zone 1: Brand wordmark + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-10 w-10 items-center justify-center text-[#1C1917] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5 stroke-[1.5]" /> : <Menu className="h-5 w-5 stroke-[1.5]" />}
            </button>
            <Link
              to="/"
              className="font-serif text-[26px] font-semibold tracking-[0.14em] text-[#1C1917] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
            >
              ZENVIA
            </Link>
          </div>

          {/* Zone 2: Concise single-line category navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex lg:gap-7">
            {NAV_LINKS.map((link) => {
              const active = isNavActive(link.to);
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`relative py-1 text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#1C1917]'
                      : 'text-[#78716C] hover:text-[#1C1917]'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#B08D57] transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Productive utility actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!isSearchOpen)}
              aria-label="Toggle search"
              aria-expanded={isSearchOpen}
              className="flex h-10 w-10 items-center justify-center text-[#1C1917] transition-colors hover:text-[#B08D57]"
            >
              {isSearchOpen ? (
                <X className="h-[19px] w-[19px] stroke-[1.5]" />
              ) : (
                <Search className="h-[19px] w-[19px] stroke-[1.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Open wishlist (${wishlistCount} saved)`}
              className="relative flex h-10 items-center gap-1.5 px-2 text-[#1C1917] transition-colors hover:text-[#B08D57]"
            >
              <Heart className="h-[19px] w-[19px] stroke-[1.5]" />
              {wishlistCount > 0 && (
                <span className="text-[11px] font-semibold tabular-nums text-[#B08D57]">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative flex h-10 items-center gap-1.5 px-2 text-[#1C1917] transition-colors hover:text-[#B08D57] whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-[19px] w-[19px] stroke-[1.5]" />
              <span className="hidden text-[13px] font-medium sm:inline">Bag</span>
              <span className="flex h-5 min-w-5 items-center justify-center bg-[#1C1917] px-1 text-[11px] font-semibold tabular-nums text-[#FAF9F6]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Instant Search Panel */}
        {isSearchOpen && (
          <div className="border-t border-[#E7E5E4] bg-white">
            <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-8">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#1C1917] pb-2.5">
                <Search className="h-4 w-4 shrink-0 text-[#78716C]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search rings, 18k gold, bezel pendants, platinum..."
                  aria-label="Search jewelry catalog"
                  className="w-full bg-transparent text-[15px] text-[#1C1917] placeholder:text-[#78716C]/70 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-xs font-medium text-[#78716C] hover:text-[#1C1917] whitespace-nowrap shrink-0"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="bg-[#1C1917] px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-[#FAF9F6] transition-colors hover:bg-[#937343] whitespace-nowrap shrink-0"
                >
                  View All
                </button>
              </form>

              <div className="mt-5">
                <p className="mb-3 text-[11px] font-medium tracking-[0.06em] text-[#78716C]">
                  {query.trim()
                    ? `${searchResults.length} matching ${searchResults.length === 1 ? 'piece' : 'pieces'}`
                    : 'Suggested pieces'}
                </p>

                {searchResults.length === 0 ? (
                  <p className="py-4 text-sm text-[#78716C]">
                    No pieces matched “{query}”. Try searching by category or metal.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {searchResults.slice(0, 4).map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.slug}`}
                        className="flex items-center gap-3.5 border border-[#E7E5E4] p-2.5 transition-colors hover:border-[#B08D57]"
                      >
                        <div className="h-16 w-20 shrink-0 overflow-hidden bg-[#F2F0EC]">
                          <JewelryImage
                            frame={item.primaryImage}
                            aspectClass="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-serif text-base font-medium text-[#1C1917]">
                            {item.name}
                          </p>
                          <p className="truncate text-[11px] text-[#78716C]">
                            {item.metal} · {item.category}
                          </p>
                          <p className="mt-0.5 text-xs font-medium tabular-nums text-[#1C1917]">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="border-t border-[#E7E5E4] bg-[#FAF9F6] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#E7E5E4]">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="flex items-center justify-between py-3 text-[15px] font-medium text-[#1C1917]"
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-[#78716C]">
                    {link.label === 'All'
                      ? `${PRODUCTS.length}`
                      : CATEGORIES.find((c) => c.name === link.label)
                      ? `${PRODUCTS.filter((p) => p.category === link.label).length}`
                      : ''}
                  </span>
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>
    </div>
  );
};

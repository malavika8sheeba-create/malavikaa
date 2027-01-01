import React, {useEffect} from 'react';
import {Link} from 'react-router-dom';
import {Heart, ShoppingBag, Trash2, X} from 'lucide-react';
import {formatPrice} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import {JewelryImage} from './JewelryImage';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlist,
    wishlistCount,
    isWishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
    getProductById,
  } = useStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isWishlistOpen) setWishlistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWishlistOpen, setWishlistOpen]);

  if (!isWishlistOpen) return null;

  const savedProducts = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
    >
      <button
        type="button"
        aria-label="Close wishlist"
        onClick={() => setWishlistOpen(false)}
        className="absolute inset-0 bg-[#1C1917]/40 backdrop-blur-[1px]"
      />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-[#FAF9F6] border-l border-[#E7E5E4] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E7E5E4] px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
              Saved Pieces
            </h2>
            <span className="text-xs font-medium tabular-nums text-[#78716C]">
              ({wishlistCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist drawer"
            className="flex h-9 w-9 items-center justify-center text-[#1C1917] transition-colors hover:text-[#B08D57]"
          >
            <X className="h-5 w-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 zenvia-scroll">
          {savedProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Heart className="h-8 w-8 stroke-[1.25] text-[#B08D57]" />
              <h3 className="mt-4 font-serif text-2xl font-medium text-[#1C1917]">
                No saved pieces yet
              </h3>
              <p className="mt-2 max-w-[260px] text-sm text-[#78716C]">
                Tap the heart icon on any piece to curate your personal jewelry shortlist.
              </p>
              <Link
                to="/shop"
                onClick={() => setWishlistOpen(false)}
                className="mt-6 bg-[#1C1917] px-7 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343]"
              >
                Explore Catalog
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E7E5E4]">
              {savedProducts.map((product) => (
                <li key={product.id} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={() => setWishlistOpen(false)}
                    className="h-20 w-24 shrink-0 overflow-hidden bg-[#F2F0EC] border border-[#E7E5E4]"
                  >
                    <JewelryImage
                      frame={product.primaryImage}
                      aspectClass="h-full w-full"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={() => setWishlistOpen(false)}
                          className="block truncate font-serif text-lg leading-tight font-medium text-[#1C1917] hover:text-[#937343]"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#78716C]">
                          {product.metal} · {formatPrice(product.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="p-1 text-[#78716C] hover:text-[#1C1917]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => addToCart(product, {openDrawer: true})}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium tracking-[0.06em] transition-colors ${
                          product.inStock
                            ? 'bg-[#1C1917] text-[#FAF9F6] hover:bg-[#937343]'
                            : 'cursor-not-allowed bg-[#E7E5E4] text-[#78716C]'
                        }`}
                      >
                        <ShoppingBag className="h-3 w-3" />
                        <span>{product.inStock ? 'Move to Bag' : 'Out of Stock'}</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};

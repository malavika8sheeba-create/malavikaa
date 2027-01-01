import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {Heart, Plus} from 'lucide-react';
import {formatPrice} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import type {Product} from '../types';
import {JewelryImage} from './JewelryImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({product}) => {
  const {addToCart, toggleWishlist, isInWishlist} = useStore();
  const [hovered, setHovered] = useState(false);
  const wished = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, {openDrawer: true});
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex h-full flex-col bg-white border border-[#E7E5E4] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6D3D1] hover:shadow-[0_12px_32px_rgba(28,25,23,0.06)]"
    >
      <div className="relative">
        <Link to={`/product/${product.slug}`} className="block focus:outline-none">
          <JewelryImage
            frame={product.primaryImage}
            secondaryFrame={product.secondaryImage}
            hovered={hovered}
            aspectClass="aspect-[4/3]"
          />
        </Link>

        {/* Quiet single text note in corner — no colored pill cluster */}
        {(product.tag || !product.inStock) && (
          <span className="pointer-events-none absolute top-3.5 left-3.5 bg-[#FAF9F6]/90 px-2 py-0.5 text-[11px] font-medium tracking-[0.04em] text-[#1C1917] backdrop-blur-[2px]">
            {product.inStock ? product.tag : 'Waitlist'}
          </span>
        )}

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wished}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center bg-[#FAF9F6]/90 text-[#1C1917] backdrop-blur-[2px] transition-colors duration-150 hover:bg-white hover:text-[#B08D57]"
        >
          <Heart
            className={`h-4 w-4 stroke-[1.5] transition-colors ${
              wished ? 'fill-[#B08D57] text-[#B08D57]' : ''
            }`}
          />
        </button>

        {/* Quick add button revealed gently on hover (always accessible on touch) */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!product.inStock}
          className={`absolute right-3 bottom-3 left-3 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium tracking-[0.06em] whitespace-nowrap transition-all duration-200 md:opacity-0 md:translate-y-1.5 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:focus:opacity-100 md:focus:translate-y-0 ${
            product.inStock
              ? 'bg-[#1C1917]/95 text-[#FAF9F6] hover:bg-[#1C1917]'
              : 'cursor-not-allowed bg-[#E7E5E4]/95 text-[#78716C]'
          }`}
        >
          {product.inStock ? (
            <>
              <Plus className="h-3.5 w-3.5 stroke-[1.75]" />
              <span>Quick Add</span>
            </>
          ) : (
            <span>Out of Stock</span>
          )}
        </button>
      </div>

      {/* Uniform field order with aligned price baseline */}
      <Link
        to={`/product/${product.slug}`}
        className="flex flex-1 flex-col justify-between p-5"
      >
        <div>
          <p className="text-[11px] font-medium tracking-[0.04em] text-[#78716C]">
            <span>{product.metal}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{product.category}</span>
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] leading-snug font-medium text-[#1C1917] transition-colors group-hover:text-[#937343]">
            {product.name}
          </h3>
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-[#F2F0EC] pt-3">
          <span className="text-[15px] font-medium tabular-nums text-[#1C1917]">
            {formatPrice(product.price)}
          </span>
          <span className="text-xs text-[#78716C] transition-colors group-hover:text-[#1C1917]">
            View details
          </span>
        </div>
      </Link>
    </article>
  );
};

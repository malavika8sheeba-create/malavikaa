import React, {useEffect, useMemo, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {ArrowLeft, ChevronDown, Heart, ShieldCheck, ShoppingBag, Truck} from 'lucide-react';
import {PRODUCTS, formatPrice} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import type {Metal} from '../types';
import {JewelryImage} from '../components/JewelryImage';
import {ProductCard} from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const {slug} = useParams<{slug: string}>();
  const {addToCart, toggleWishlist, isInWishlist, trackRecentlyViewed} = useStore();

  const product = useMemo(
    () => PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0],
    [slug]
  );

  const [selectedMetal, setSelectedMetal] = useState<Metal>(product.metal);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<'specs' | 'shipping' | 'warranty' | null>('specs');

  useEffect(() => {
    setSelectedMetal(product.metal);
    setSelectedSize(product.sizes[0]);
    setActiveImageIndex(0);
    trackRecentlyViewed(product.id);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [product, trackRecentlyViewed]);

  const related = useMemo(
    () =>
      PRODUCTS.filter((p) => p.id !== product.id && (p.category === product.category || p.metal === product.metal)).slice(0, 3),
    [product]
  );

  const wished = isInWishlist(product.id);
  const activeFrame = product.gallery[activeImageIndex] ?? product.primaryImage;

  return (
    <div className="bg-[#FAF9F6]">
      {/* Breadcrumb bar */}
      <div className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3.5 text-xs text-[#78716C] sm:px-8">
          <div className="flex items-center gap-2 truncate">
            <Link to="/shop" className="hover:text-[#1C1917] transition-colors">
              Shop
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#1C1917] transition-colors"
            >
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-[#1C1917]">{product.name}</span>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-[#1C1917] hover:text-[#937343] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back</span>
          </Link>
        </div>
      </div>

      {/* Contiguous gallery + purchase module */}
      <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="sticky top-28 space-y-4">
              <div className="border border-[#E7E5E4] bg-white">
                <JewelryImage frame={activeFrame} aspectClass="aspect-[4/3]" priority />
              </div>

              {product.gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                  {product.gallery.map((frame, index) => (
                    <button
                      key={`${product.id}-thumb-${index}`}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`View gallery angle ${index + 1}`}
                      className={`overflow-hidden border bg-white transition-colors ${
                        activeImageIndex === index
                          ? 'border-[#1C1917]'
                          : 'border-[#E7E5E4] hover:border-[#B08D57]'
                      }`}
                    >
                      <JewelryImage frame={frame} aspectClass="aspect-[4/3]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Purchase module */}
          <div className="lg:col-span-5">
            <div className="border border-[#E7E5E4] bg-white p-6 sm:p-9">
              <p className="text-[11px] font-medium tracking-[0.08em] text-[#78716C]">
                <span>{selectedMetal}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.tag && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="text-[#937343]">{product.tag}</span>
                  </>
                )}
              </p>

              <h1 className="mt-2 font-serif text-[34px] leading-tight font-medium text-[#1C1917] sm:text-[40px]">
                {product.name}
              </h1>

              <p className="mt-3 text-2xl font-medium tabular-nums text-[#1C1917]">
                {formatPrice(product.price)}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#78716C]">
                {product.description}
              </p>

              {/* Metal Selector */}
              <div className="mt-7 border-t border-[#E7E5E4] pt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tracking-[0.06em] text-[#1C1917] uppercase">
                    Metal
                  </span>
                  <span className="text-[#78716C]">{selectedMetal}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.availableMetals.map((metal) => {
                    const active = selectedMetal === metal;
                    return (
                      <button
                        key={metal}
                        type="button"
                        onClick={() => setSelectedMetal(metal)}
                        className={`border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF9F6]'
                            : 'border-[#E7E5E4] bg-white text-[#1C1917] hover:border-[#B08D57]'
                        }`}
                      >
                        {metal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tracking-[0.06em] text-[#1C1917] uppercase">
                    {product.sizeLabel}
                  </span>
                  <span className="tabular-nums text-[#78716C]">{selectedSize}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] border px-3 py-2 text-xs font-medium tabular-nums transition-colors ${
                          active
                            ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF9F6]'
                            : 'border-[#E7E5E4] bg-white text-[#1C1917] hover:border-[#B08D57]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability & Actions */}
              <div className="mt-7 space-y-3">
                <p className="text-xs text-[#78716C]">
                  {product.inStock
                    ? 'In stock · Ready to ship in 1–2 business days'
                    : product.stockNote || 'Currently out of stock'}
                </p>

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() =>
                      addToCart(product, {
                        metal: selectedMetal,
                        size: selectedSize,
                        openDrawer: true,
                      })
                    }
                    className={`flex flex-1 items-center justify-center gap-2 py-3.5 text-xs font-medium tracking-[0.08em] transition-colors ${
                      product.inStock
                        ? 'bg-[#1C1917] text-[#FAF9F6] hover:bg-[#937343]'
                        : 'cursor-not-allowed bg-[#E7E5E4] text-[#78716C]'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                    <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                    aria-pressed={wished}
                    className="flex h-[46px] w-[46px] shrink-0 items-center justify-center border border-[#E7E5E4] text-[#1C1917] transition-colors hover:border-[#B08D57] hover:text-[#B08D57]"
                  >
                    <Heart className={`h-4 w-4 stroke-[1.5] ${wished ? 'fill-[#B08D57] text-[#B08D57]' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Quiet trust hints */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E7E5E4] pt-5 text-[11px] text-[#78716C]">
                <div className="flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                  <span>Free insured shipping $150+</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#B08D57]" />
                  <span>Lifetime care warranty</span>
                </div>
              </div>

              {/* Accordions */}
              <div className="mt-6 divide-y divide-[#E7E5E4] border-t border-b border-[#E7E5E4]">
                <div>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(openAccordion === 'specs' ? null : 'specs')}
                    className="flex w-full items-center justify-between py-4 text-xs font-semibold tracking-[0.06em] text-[#1C1917] uppercase"
                  >
                    <span>Specifications</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#78716C] transition-transform ${
                        openAccordion === 'specs' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'specs' && (
                    <dl className="space-y-2.5 pb-4 text-xs">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#78716C]">Material</dt>
                        <dd className="text-right text-[#1C1917]">{product.specs.material}</dd>
                      </div>
                      {product.specs.stone && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-[#78716C]">Stone</dt>
                          <dd className="text-right text-[#1C1917]">{product.specs.stone}</dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#78716C]">Dimensions</dt>
                        <dd className="text-right text-[#1C1917]">{product.specs.dimensions}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#78716C]">Weight</dt>
                        <dd className="text-right tabular-nums text-[#1C1917]">{product.specs.weight}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#78716C]">Origin</dt>
                        <dd className="text-right text-[#1C1917]">{product.specs.origin}</dd>
                      </div>
                    </dl>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')}
                    className="flex w-full items-center justify-between py-4 text-xs font-semibold tracking-[0.06em] text-[#1C1917] uppercase"
                  >
                    <span>Shipping &amp; Returns</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#78716C] transition-transform ${
                        openAccordion === 'shipping' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'shipping' && (
                    <p className="pb-4 text-xs leading-relaxed text-[#78716C]">
                      Complimentary insured express shipping applies automatically on orders over $150. Unworn pieces may be returned or exchanged free of charge within 30 days of delivery.
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(openAccordion === 'warranty' ? null : 'warranty')}
                    className="flex w-full items-center justify-between py-4 text-xs font-semibold tracking-[0.06em] text-[#1C1917] uppercase"
                  >
                    <span>Lifetime Warranty &amp; Care</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#78716C] transition-transform ${
                        openAccordion === 'warranty' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'warranty' && (
                    <p className="pb-4 text-xs leading-relaxed text-[#78716C]">
                      Every Zenvia creation includes complimentary annual ultrasonic cleaning, prong inspections, and lifetime protection against manufacturing defects.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related pieces */}
      <section className="border-t border-[#E7E5E4] bg-white py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
          <h2 className="font-serif text-[30px] font-medium text-[#1C1917]">
            Pair It With
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

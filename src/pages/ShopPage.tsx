import React, {useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {SlidersHorizontal, X} from 'lucide-react';
import {
  ALL_METALS,
  CATEGORIES,
  COLLECTIONS,
  PRODUCTS,
  formatPrice,
} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import type {Category, CollectionSlug, Metal} from '../types';
import {ProductCard} from '../components/ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const MAX_PRICE = Math.max(...PRODUCTS.map((p) => p.price));

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {recentlyViewed, getProductById} = useStore();

  const categoryParam = searchParams.get('category') as Category | null;
  const collectionParam = searchParams.get('collection') as CollectionSlug | null;
  const queryParam = searchParams.get('q') ?? '';

  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>(
    categoryParam && CATEGORIES.some((c) => c.name === categoryParam) ? categoryParam : 'All'
  );
  const [selectedMetals, setSelectedMetals] = useState<Metal[]>(() => {
    const m = searchParams.get('metal') as Metal | null;
    return m && ALL_METALS.includes(m) ? [m] : [];
  });
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync category/metal when user clicks top nav links while already on /shop
  React.useEffect(() => {
    if (categoryParam && CATEGORIES.some((c) => c.name === categoryParam)) {
      setSelectedCategory(categoryParam);
    } else if (!categoryParam) {
      setSelectedCategory('All');
    }
  }, [categoryParam]);

  React.useEffect(() => {
    const m = searchParams.get('metal') as Metal | null;
    if (m && ALL_METALS.includes(m)) {
      setSelectedMetals([m]);
    }
  }, [searchParams]);

  const activeCollection = useMemo(
    () => COLLECTIONS.find((c) => c.slug === collectionParam) ?? null,
    [collectionParam]
  );

  const toggleMetal = (metal: Metal) => {
    setSelectedMetals((prev) =>
      prev.includes(metal) ? prev.filter((item) => item !== metal) : [...prev, metal]
    );
  };

  const handleCategorySelect = (cat: Category | 'All') => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, {replace: true});
  };

  const clearAllFilters = () => {
    setSelectedCategory('All');
    setSelectedMetals([]);
    setMaxPrice(MAX_PRICE);
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({}, {replace: true});
  };

  const clearSearchQuery = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next, {replace: true});
  };

  const filteredProducts = useMemo(() => {
    const q = queryParam.trim().toLowerCase();

    const matches = PRODUCTS.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
      if (
        collectionParam &&
        !product.collections.includes(collectionParam)
      ) {
        return false;
      }
      if (
        selectedMetals.length > 0 &&
        !selectedMetals.includes(product.metal) &&
        !product.availableMetals.some((m) => selectedMetals.includes(m))
      ) {
        return false;
      }
      if (product.price > maxPrice) return false;
      if (inStockOnly && !product.inStock) return false;
      if (q) {
        const haystack = `${product.name} ${product.category} ${product.metal} ${product.shortDescription}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...matches];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || a.featuredRank - b.featuredRank);
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => a.featuredRank - b.featuredRank);
        break;
    }

    return sorted;
  }, [collectionParam, inStockOnly, maxPrice, queryParam, selectedCategory, selectedMetals, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedMetals.length > 0 ||
    maxPrice < MAX_PRICE ||
    inStockOnly ||
    Boolean(collectionParam) ||
    Boolean(queryParam.trim());

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => getProductById(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [getProductById, recentlyViewed]
  );

  const filterControls = (
    <div className="space-y-8">
      {/* Category */}
      <div>
        <h3 className="font-sans text-[11px] font-semibold tracking-[0.1em] text-[#1C1917] uppercase">
          Category
        </h3>
        <div className="mt-3 flex flex-col space-y-1.5">
          {(['All', ...CATEGORIES.map((c) => c.name)] as Array<Category | 'All'>).map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === 'All'
                ? PRODUCTS.length
                : PRODUCTS.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                className={`flex items-center justify-between py-1 text-left text-sm transition-colors ${
                  active
                    ? 'font-medium text-[#1C1917]'
                    : 'text-[#78716C] hover:text-[#1C1917]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`inline-block h-1.5 w-1.5 transition-colors ${
                      active ? 'bg-[#B08D57]' : 'bg-transparent'
                    }`}
                  />
                  {cat}
                </span>
                <span className="text-xs tabular-nums text-[#78716C]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metal */}
      <div className="border-t border-[#E7E5E4] pt-6">
        <h3 className="font-sans text-[11px] font-semibold tracking-[0.1em] text-[#1C1917] uppercase">
          Metal
        </h3>
        <div className="mt-3 space-y-2.5">
          {ALL_METALS.map((metal) => {
            const checked = selectedMetals.includes(metal);
            return (
              <label
                key={metal}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1C1917]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMetal(metal)}
                  className="h-4 w-4 accent-[#1C1917]"
                />
                <span className={checked ? 'font-medium' : 'text-[#78716C]'}>
                  {metal}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price range slider */}
      <div className="border-t border-[#E7E5E4] pt-6">
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-[11px] font-semibold tracking-[0.1em] text-[#1C1917] uppercase">
            Max Price
          </h3>
          <span className="text-xs font-medium tabular-nums text-[#1C1917]">
            {formatPrice(maxPrice)}
          </span>
        </div>
        <div className="mt-4">
          <input
            type="range"
            min={200}
            max={MAX_PRICE}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price filter"
            className="zenvia-range w-full"
          />
          <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-[#78716C]">
            <span>$200</span>
            <span>{formatPrice(MAX_PRICE)}</span>
          </div>
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-[#E7E5E4] pt-6">
        <label className="flex cursor-pointer items-center justify-between text-sm text-[#1C1917]">
          <span>In-stock pieces only</span>
          <button
            type="button"
            role="switch"
            aria-checked={inStockOnly}
            onClick={() => setInStockOnly((v) => !v)}
            className={`relative inline-flex h-5 w-9 items-center transition-colors ${
              inStockOnly ? 'bg-[#1C1917]' : 'bg-[#D6D3D1]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform bg-white transition-transform ${
                inStockOnly ? 'translate-x-[18px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
        </label>
      </div>

      {hasActiveFilters && (
        <div className="border-t border-[#E7E5E4] pt-5">
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-medium tracking-[0.04em] text-[#937343] underline underline-offset-4 hover:text-[#1C1917]"
          >
            Reset all filters
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-[#FAF9F6]">
      {/* Page header */}
      <section className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-8 sm:py-16">
          <p className="text-[11px] font-medium tracking-[0.12em] text-[#937343] uppercase">
            {activeCollection ? 'Curated Edit' : 'Fine Jewelry Catalog'}
          </p>
          <h1 className="mt-2 font-serif text-[36px] leading-tight font-medium text-[#1C1917] sm:text-[46px]">
            {activeCollection
              ? activeCollection.title
              : selectedCategory === 'All'
              ? 'All Creations'
              : selectedCategory}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#78716C]">
            {activeCollection
              ? activeCollection.description
              : 'Every piece is made to order or stocked in limited atelier runs, hallmarked for purity and backed by our lifetime warranty.'}
          </p>
        </div>
      </section>

      {/* Main layout */}
      <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-8 sm:py-14">
        {/* Productive top control bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5E4] pb-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#78716C]">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 border border-[#E7E5E4] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <span className="tabular-nums text-[#1C1917]">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
            </span>

            {queryParam.trim() && (
              <span className="inline-flex items-center gap-1.5 border border-[#E7E5E4] bg-white px-2.5 py-1 text-xs text-[#1C1917]">
                <span>“{queryParam}”</span>
                <button
                  type="button"
                  onClick={clearSearchQuery}
                  aria-label="Clear search query"
                  className="text-[#78716C] hover:text-[#1C1917]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {activeCollection && (
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 border border-[#E7E5E4] bg-white px-2.5 py-1 text-xs text-[#1C1917] hover:border-[#B08D57]"
              >
                <span>{activeCollection.title}</span>
                <X className="h-3 w-3 text-[#78716C]" />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="catalog-sort" className="text-xs text-[#78716C] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-[#E7E5E4] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {/* Mobile collapsible filters */}
        {mobileFiltersOpen && (
          <div className="mb-8 border border-[#E7E5E4] bg-white p-6 lg:hidden">
            {filterControls}
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-28 border border-[#E7E5E4] bg-white p-6">
              {filterControls}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-[#E7E5E4] bg-white px-6 py-20 text-center">
                <h2 className="font-serif text-3xl font-medium text-[#1C1917]">
                  No pieces match your filters
                </h2>
                <p className="mt-2 max-w-sm text-sm text-[#78716C]">
                  Try broadening your metal selection, adjusting the maximum price, or clearing the search term.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-6 bg-[#1C1917] px-7 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] hover:bg-[#937343]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Recently Viewed (persisted in localStorage) */}
            {recentProducts.length > 0 && (
              <div className="mt-16 border-t border-[#E7E5E4] pt-12">
                <div className="mb-6 flex items-baseline justify-between">
                  <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                    Recently Viewed
                  </h2>
                  <span className="text-xs text-[#78716C]">
                    Saved locally in your browser
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {recentProducts.map((product) => (
                    <ProductCard key={`recent-${product.id}`} product={product} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

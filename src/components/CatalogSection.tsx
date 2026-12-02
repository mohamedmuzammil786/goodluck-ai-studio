import { RefObject } from 'react';
import { Eye, RefreshCw, Search, SearchX, Star } from 'lucide-react';
import { PRICE_OPTIONS, SIZE_OPTIONS } from '../data/products';
import { FootwearCategory, PriceRangeFilter, Product } from '../types/store';
import { formatINR } from '../utils/format';
import { ShoeImage } from './ShoeImage';

const CATEGORY_TABS: FootwearCategory[] = ['All', 'Sneakers', 'Formal', 'Running', 'Loafers & Boots'];

interface CatalogSectionProps {
  products: Product[];
  totalProductsCount: number;
  brandOptions: string[];
  category: FootwearCategory;
  brand: string;
  size: string;
  priceRange: PriceRangeFilter;
  searchQuery: string;
  isFiltering: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onCategoryChange: (cat: FootwearCategory) => void;
  onBrandChange: (brand: string) => void;
  onSizeChange: (size: string) => void;
  onPriceChange: (price: PriceRangeFilter) => void;
  onSearchChange: (q: string) => void;
  onResetFilters: () => void;
  onQuickView: (product: Product) => void;
  onOpenProductPage: (product: Product) => void;
  onAddToBag: (product: Product, size?: number) => void;
}

export function CatalogSection({
  products,
  totalProductsCount,
  brandOptions,
  category,
  brand,
  size,
  priceRange,
  searchQuery,
  isFiltering,
  searchInputRef,
  onCategoryChange,
  onBrandChange,
  onSizeChange,
  onPriceChange,
  onSearchChange,
  onResetFilters,
  onQuickView,
  onOpenProductPage,
  onAddToBag,
}: CatalogSectionProps) {
  return (
    <section id="shop" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface">
            Curated Footwear
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1 tabular-nums">
            Showing {products.length} of {totalProductsCount} curated pairs
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full md:w-80">
          <label className="flex flex-col gap-1">
            <span className="sr-only">Search footwear</span>
            <div className="relative flex items-center">
              <Search className="w-[18px] h-[18px] text-light-outline absolute left-3.5 pointer-events-none" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search shoes, brands, styles..."
                className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary transition-colors duration-150"
              />
            </div>
          </label>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 p-5 mb-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by category">
            {CATEGORY_TABS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-4 py-2 rounded-full border font-label text-label-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-secondary-container/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>

        {/* Brand, Size, Price Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant/50">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Brand
            </span>
            <select
              aria-label="Filter by brand"
              value={brand}
              onChange={(e) => onBrandChange(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Brands' : b}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Size (UK)
            </span>
            <select
              aria-label="Filter by UK size"
              value={size}
              onChange={(e) => onSizeChange(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              {SIZE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sizes' : `UK ${s}`}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Price Range
            </span>
            <select
              aria-label="Filter by price range"
              value={priceRange}
              onChange={(e) => onPriceChange(e.target.value as PriceRangeFilter)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              {PRICE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {isFiltering ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" aria-busy="true">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl bg-light-surface-container-low p-4 h-80 animate-pulse flex flex-col gap-4"
            >
              <div className="aspect-[4/3] rounded-lg bg-light-surface-container-high" />
              <div className="h-4 w-2/3 rounded bg-light-surface-container-high" />
              <div className="h-4 w-1/3 rounded bg-light-surface-container-high" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        /* Empty Filter State */
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-12 text-center flex flex-col items-center gap-4">
          <SearchX className="w-10 h-10 text-light-outline" aria-hidden="true" />
          <h3 className="font-headline text-headline-md text-light-on-surface">
            No matching footwear found
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Try clearing one of your active filters or searching for another silhouette.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-150"
          >
            Show All Footwear
          </button>
        </div>
      ) : (
        /* Product Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {products.map((product) => {
            const defaultSize = product.sizes.includes(9) ? 9 : product.sizes[Math.floor(product.sizes.length / 2)];
            return (
              <article
                key={product.id}
                className="group rounded-xl bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-light-surface-container-low text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <ShoeImage
                      src={product.img}
                      alt={product.name}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                        {product.brand}
                      </span>
                      <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-warning text-warning" aria-hidden="true" />
                        {product.rating}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProductPage(product)}
                      className="text-left font-title text-title-md text-light-on-surface hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
                    >
                      {product.name}
                    </button>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {formatINR(product.price)}
                      </p>
                      <span className="font-body text-body-sm text-light-outline">
                        {product.stock}
                      </span>
                    </div>
                  </div>
                </div>
                <footer className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={product.stock === 'Out of Stock'}
                    onClick={() => onAddToBag(product, defaultSize)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-label text-label-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap ${
                      product.stock === 'Out of Stock'
                        ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {product.stock === 'Out of Stock' ? 'Sold Out' : 'Add to Bag'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    aria-label={`Quick view ${product.name}`}
                    className="w-10 h-10 shrink-0 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

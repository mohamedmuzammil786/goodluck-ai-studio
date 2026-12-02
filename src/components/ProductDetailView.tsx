import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, Star, Truck } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR } from '../utils/format';
import { ShoeImage } from './ShoeImage';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  onBackToShop: () => void;
  onAddToBag: (product: Product, size: number, qty: number) => void;
  onBuyNow: (product: Product, size: number, qty: number) => void;
  onSelectProduct: (product: Product) => void;
}

const ALL_UK_SIZES = [6, 7, 8, 9, 10, 11];

export function ProductDetailView({
  product,
  allProducts,
  onBackToShop,
  onAddToBag,
  onBuyNow,
  onSelectProduct,
}: ProductDetailViewProps) {
  const [selectedSize, setSelectedSize] = useState<number>(
    product.sizes[Math.floor(product.sizes.length / 2)] || 9
  );
  const [qty, setQty] = useState<number>(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    setSelectedSize(product.sizes[Math.floor(product.sizes.length / 2)] || 9);
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product]);

  const related = allProducts.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);
  const fallbackRelated = related.length < 3
    ? [...related, ...allProducts.filter((p) => p.id !== product.id && !related.some((r) => r.id === p.id))].slice(0, 3)
    : related;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 mb-8">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Curated Footwear</span>
        </button>
        <span className="text-light-outline" aria-hidden="true">/</span>
        <span className="font-body text-body-sm text-light-secondary">{product.category}</span>
        <span className="text-light-outline" aria-hidden="true">/</span>
        <span className="font-body text-body-sm text-light-on-surface truncate">{product.name}</span>
      </div>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery & Specifications */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 shadow-sm">
            <ShoeImage
              src={product.img}
              alt={product.name}
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                Upper Material
              </span>
              <p className="font-body text-body-md text-light-on-surface mt-1">
                {product.upperMaterial}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                Sole Construction
              </span>
              <p className="font-body text-body-md text-light-on-surface mt-1">
                {product.soleConstruction}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                Interior &amp; Footbed
              </span>
              <p className="font-body text-body-md text-light-on-surface mt-1">
                {product.lining}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                Studio Origin
              </span>
              <p className="font-body text-body-md text-light-on-surface mt-1">
                {product.craftOrigin}
              </p>
            </div>
          </div>
        </div>

        {/* Right Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                {product.brand} · {product.category}
              </span>
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface tabular-nums">
                <Star className="w-3.5 h-3.5 fill-warning text-warning" aria-hidden="true" />
                {product.rating} ({product.reviewCount} reviews)
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {product.name}
            </h1>
            <div className="flex items-baseline justify-between gap-4 pt-1">
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(product.price)}
              </p>
              <span className="font-label text-label-sm text-success">
                {product.stock}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant pt-1">
              {product.desc}
            </p>
          </div>

          {/* UK Size Selector */}
          <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant/50">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface">
                Select Size (UK)
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide((prev) => !prev)}
                className="font-label text-label-sm text-light-secondary hover:text-light-primary underline"
              >
                {showSizeGuide ? 'Hide Size Guide' : 'UK / CM Size Guide'}
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ALL_UK_SIZES.map((s) => {
                const available = product.sizes.includes(s);
                const active = selectedSize === s;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSize(s)}
                    className={`py-2.5 rounded-md border font-label text-label-md transition-colors ${
                      !available
                        ? 'border-light-outline-variant/40 bg-light-surface-container-low text-light-outline line-through cursor-not-allowed'
                        : active
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    UK {s}
                  </button>
                );
              })}
            </div>

            {showSizeGuide && (
              <div className="mt-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-3 text-body-sm font-body text-light-on-surface-variant">
                <div className="grid grid-cols-6 gap-2 text-center font-mono text-mono-md tabular-nums">
                  <div><span className="block text-light-secondary text-[11px]">UK 6</span>25.0 cm</div>
                  <div><span className="block text-light-secondary text-[11px]">UK 7</span>25.8 cm</div>
                  <div><span className="block text-light-secondary text-[11px]">UK 8</span>26.6 cm</div>
                  <div><span className="block text-light-secondary text-[11px]">UK 9</span>27.5 cm</div>
                  <div><span className="block text-light-secondary text-[11px]">UK 10</span>28.3 cm</div>
                  <div><span className="block text-light-secondary text-[11px]">UK 11</span>29.1 cm</div>
                </div>
              </div>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface">Quantity</span>
              <div className="inline-flex items-center gap-3 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-6 h-6 flex items-center justify-center text-light-on-surface hover:text-light-primary"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="font-label text-label-md tabular-nums min-w-[20px] text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(5, q + 1))}
                  className="w-6 h-6 flex items-center justify-center text-light-on-surface hover:text-light-primary"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={product.stock === 'Out of Stock'}
              onClick={() => onAddToBag(product, selectedSize, qty)}
              className={`w-full py-3.5 rounded-full font-label text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                product.stock === 'Out of Stock'
                  ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {product.stock === 'Out of Stock'
                ? 'Currently Out of Stock'
                : `Add to Bag — ${formatINR(product.price * qty)}`}
            </button>

            <button
              type="button"
              disabled={product.stock === 'Out of Stock'}
              onClick={() => onBuyNow(product, selectedSize, qty)}
              className="w-full py-3 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Express UPI Checkout
            </button>
          </div>

          {/* Care & Guarantee */}
          <div className="pt-4 border-t border-light-outline-variant/50 flex flex-col gap-2.5 text-body-sm font-body text-light-on-surface-variant">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>Complimentary express shipping across India above ₹2,999</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>30-day size exchange &amp; craftsmanship fit guarantee</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <span>Care: {product.careNote}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Silhouettes */}
      <section className="mt-16 pt-12 border-t border-light-outline-variant/50">
        <h2 className="font-headline text-headline-lg text-light-on-surface mb-6">
          You May Also Consider
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {fallbackRelated.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item)}
              className="group text-left rounded-xl bg-light-surface-container-lowest p-4 border border-light-outline-variant/50 shadow-sm flex flex-col gap-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-light-surface-container-low">
                <ShoeImage
                  src={item.img}
                  alt={item.name}
                  fallbackLabel={item.name}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                  {item.brand}
                </span>
                <span className="font-body text-body-md text-light-on-surface tabular-nums">
                  {formatINR(item.price)}
                </span>
              </div>
              <h3 className="font-title text-title-md text-light-on-surface">{item.name}</h3>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

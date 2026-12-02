import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR } from '../utils/format';
import { ShoeImage } from './ShoeImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, size: number) => void;
  onOpenFullPage: (product: Product) => void;
}

export function QuickViewModal({
  product,
  onClose,
  onAddToBag,
  onOpenFullPage,
}: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<number>(9);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[Math.floor(product.sizes.length / 2)]);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest rounded-xl max-w-3xl w-full overflow-hidden shadow-xl border border-light-outline-variant grid grid-cols-1 md:grid-cols-2">
        <div className="bg-light-surface-container-low p-6 flex flex-col justify-between gap-4">
          <div className="aspect-[4/3] rounded-lg overflow-hidden bg-light-surface-container-lowest">
            <ShoeImage
              src={product.img}
              alt={product.name}
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-label text-label-sm text-success">
              {product.stock}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullPage(product);
              }}
              className="font-label text-label-md text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              Full Product Page →
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                  {product.brand}
                </span>
                <h3 id="modal-title" className="font-headline text-headline-md text-light-on-surface mt-0.5">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close product preview"
                onClick={onClose}
                className="w-9 h-9 shrink-0 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
            <p className="font-headline text-title-lg text-light-on-surface tabular-nums mt-2">
              {formatINR(product.price)}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant mt-3">
              {product.desc}
            </p>

            <div className="mt-5">
              <span className="font-label text-label-md text-light-on-surface block mb-2">
                Select Size (UK)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 rounded border font-label text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      UK {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={product.stock === 'Out of Stock'}
            onClick={() => {
              onAddToBag(product, selectedSize);
              onClose();
            }}
            className={`w-full py-3 rounded-full font-label text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              product.stock === 'Out of Stock'
                ? 'bg-light-surface-container text-light-outline cursor-not-allowed'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            {product.stock === 'Out of Stock' ? 'Out of Stock' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </div>
  );
}

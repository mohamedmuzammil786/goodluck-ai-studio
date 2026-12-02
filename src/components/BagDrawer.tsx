import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { BagItem } from '../types/store';
import { calculateShipping, formatINR } from '../utils/format';
import { ShoeImage } from './ShoeImage';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
}

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}: BagDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = calculateShipping(subtotal);

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/45 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest w-full max-w-md h-full flex flex-col justify-between shadow-2xl border-l border-light-outline-variant">
        <div className="p-6 border-b border-light-outline-variant/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-headline text-headline-md text-light-on-surface">Shopping Bag</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
              {totalQty}
            </span>
          </div>
          <button
            type="button"
            aria-label="Close shopping bag"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center gap-4">
            <ShoppingBag className="w-12 h-12 text-light-outline" aria-hidden="true" />
            <h3 className="font-headline text-headline-md text-light-on-surface">Your bag is empty</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Add a pair from our curated footwear collection to begin checkout.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Explore New Arrivals
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              {items.map((item, idx) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex gap-4 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40"
                >
                  <ShoeImage
                    src={item.img}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="w-20 h-20 rounded-md object-cover bg-light-surface-container-lowest shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-title text-title-md text-light-on-surface truncate">
                          {item.name}
                        </h4>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Size: UK {item.size} · {item.brand}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => onRemoveItem(idx)}
                        className="p-1 text-light-outline hover:text-light-error transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 flex items-center justify-center text-light-on-surface hover:text-light-primary"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="font-label text-label-md tabular-nums min-w-[16px] text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 flex items-center justify-center text-light-on-surface hover:text-light-primary"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-light-outline-variant/60 bg-light-surface-container-low flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>Express Shipping</span>
                  <span className={`tabular-nums ${shipping === 0 ? 'text-success font-medium' : ''}`}>
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="font-body text-body-sm text-light-secondary">
                    Add {formatINR(2999 - subtotal)} more for complimentary express delivery.
                  </p>
                )}
                <div className="flex items-center justify-between font-title text-title-lg text-light-on-surface pt-2 border-t border-light-outline-variant/50">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(subtotal + shipping)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg text-center hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

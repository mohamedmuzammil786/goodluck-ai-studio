import { STORE_VPA } from '../data/products';
import { AppView, FootwearCategory } from '../types/store';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onNavigateView: (view: AppView) => void;
  onFilterCategory: (cat: FootwearCategory) => void;
}

export function Footer({ onNavigateSection, onNavigateView, onFilterCategory }: FooterProps) {
  return (
    <footer className="bg-light-primary text-light-on-primary border-t border-light-outline-variant/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="flex flex-col gap-3">
          <span className="font-headline text-title-lg">GOODLUCK SHOEMART</span>
          <p className="font-body text-body-sm text-light-on-primary/75">
            Modern footwear crafted in small batches with timeless black, white, and warm beige restraint.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2">
          <span className="font-label text-label-md uppercase tracking-wider text-light-on-primary-container">
            Shop
          </span>
          <button
            type="button"
            onClick={() => onFilterCategory('All')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            All Footwear
          </button>
          <button
            type="button"
            onClick={() => onFilterCategory('Sneakers')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            Sneakers &amp; Runners
          </button>
          <button
            type="button"
            onClick={() => onFilterCategory('Formal')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            Formal Leather
          </button>
        </div>

        <div className="flex flex-col items-start gap-2">
          <span className="font-label text-label-md uppercase tracking-wider text-light-on-primary-container">
            Customer Care
          </span>
          <button
            type="button"
            onClick={() => onNavigateView('tracking')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            Track Your Order
          </button>
          <button
            type="button"
            onClick={() => onNavigateView('checkout')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            Checkout &amp; UPI
          </button>
          <button
            type="button"
            onClick={() => onNavigateView('admin')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            Admin Console
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('contact')}
            className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary transition-colors"
          >
            30-Day Returns
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md uppercase tracking-wider text-light-on-primary-container">
            Payments
          </span>
          <p className="font-body text-body-sm text-light-on-primary/80">
            Instant UPI QR, GPay, PhonePe, Paytm &amp; Cash on Delivery
          </p>
          <p className="font-mono text-mono-md text-light-on-primary-container">{STORE_VPA}</p>
        </div>
      </div>

      <div className="border-t border-light-on-primary/15 py-4 px-4 text-center">
        <p className="font-body text-body-sm text-light-on-primary/70">
          © 2026 GOODLUCK SHOEMART. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

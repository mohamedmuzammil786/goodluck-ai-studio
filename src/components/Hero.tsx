import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/products';
import { FootwearCategory } from '../types/store';
import { ShoeImage } from './ShoeImage';

interface HeroProps {
  onExploreCollection: () => void;
  onQuickCategory: (category: FootwearCategory) => void;
}

export function Hero({ onExploreCollection, onQuickCategory }: HeroProps) {
  return (
    <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-10 lg:pb-16">
      <div className="relative overflow-hidden rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center items-start gap-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase tracking-wider">
            Autumn / Winter Collection
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Crafted Silhouettes for Every Step.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Discover hand-finished full-grain leather dress shoes, minimalist court sneakers, and cushioned runners curated by GOODLUCK SHOEMART.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onExploreCollection}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onQuickCategory('Sneakers')}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-lg transition-colors duration-150 hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
            >
              <span>Shop Sneakers</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-light-outline-variant/60 w-full max-w-md">
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">100%</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Full-Grain Leather</p>
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">30-Day</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Fit Guarantee</p>
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">4.9★</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Verified Rating</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 h-full min-h-[340px] lg:min-h-[540px] relative overflow-hidden bg-light-surface-container">
          <ShoeImage
            src={HERO_IMAGE_URL}
            alt="GOODLUCK SHOEMART signature cream leather sneakers and black derby shoe on warm travertine stone"
            fallbackLabel="GOODLUCK SHOEMART Editorial Showcase"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}

import { ArrowRight } from 'lucide-react';
import { CATEGORY_SHOWCASES } from '../data/products';
import { FootwearCategory } from '../types/store';
import { ShoeImage } from './ShoeImage';

interface CategoryGridProps {
  onSelectCategory: (category: FootwearCategory) => void;
}

export function CategoryGrid({ onSelectCategory }: CategoryGridProps) {
  return (
    <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface">
            Shop by Category
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Select a silhouette to filter the catalog instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          className="font-label text-label-lg text-light-primary hover:underline self-start sm:self-auto whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
        >
          View All Footwear →
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {CATEGORY_SHOWCASES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className="group text-left rounded-xl bg-light-surface-container-lowest p-5 border border-light-outline-variant/50 shadow-sm flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-light-surface-container-low">
              <ShoeImage
                src={cat.img}
                alt={cat.alt}
                fallbackLabel={cat.title}
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
            </div>
            <div className="flex items-center justify-between w-full gap-3">
              <div>
                <h3 className="font-title text-title-lg text-light-on-surface">{cat.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{cat.subtitle}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-light-on-surface shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

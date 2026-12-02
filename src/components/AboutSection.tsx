import { ABOUT_IMAGE_URL } from '../data/products';
import { ShoeImage } from './ShoeImage';

export function AboutSection() {
  return (
    <section id="about" className="bg-light-surface-container-low border-y border-light-outline-variant/50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-sm">
            <ShoeImage
              src={ABOUT_IMAGE_URL}
              alt="Handcrafted cognac leather Oxford shoe at GOODLUCK SHOEMART"
              fallbackLabel="Savile Cognac Cap-Toe Oxford"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Our Story
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
            Built on Proportion, Leather, and Everyday Ease.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Founded in 1998, GOODLUCK SHOEMART bridges heritage shoemaking with modern cushioned geometry. Every pair is inspected for stitch density, arch support, and balanced weight before leaving our studio.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-lg bg-light-surface-container-lowest p-4 border border-light-outline-variant/40">
              <h3 className="font-title text-title-md text-light-on-surface mb-1">
                Ethically Sourced Hides
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Vegetable-tanned leathers and breathable organic cotton linings.
              </p>
            </div>
            <div className="rounded-lg bg-light-surface-container-lowest p-4 border border-light-outline-variant/40">
              <h3 className="font-title text-title-md text-light-on-surface mb-1">
                Direct-to-Door Value
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Studio pricing without traditional retail markups, backed by instant UPI checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { AppView } from '../types/store';

interface HeaderProps {
  bagCount: number;
  currentView: AppView;
  onNavigateSection: (sectionId: string) => void;
  onNavigateView: (view: AppView) => void;
  onOpenBag: () => void;
  onFocusSearch: () => void;
}

export function Header({
  bagCount,
  currentView,
  onNavigateSection,
  onNavigateView,
  onOpenBag,
  onFocusSearch,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-light-primary text-light-on-primary py-2 px-4 text-center">
        <p className="font-label text-label-sm tracking-wider uppercase">
          Complimentary Express Delivery Across India on Orders Above ₹2,999
        </p>
      </div>

      {/* Shared Navigation Shell */}
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-4 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm whitespace-nowrap shrink-0"
            >
              <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-title-md">
                G
              </span>
              <span className="font-headline text-title-lg tracking-wide text-light-on-surface whitespace-nowrap">
                GOODLUCK SHOEMART
              </span>
            </button>
          </div>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm ${
                currentView === 'home'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('shop')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('about')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateView('admin');
              }}
              className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm ${
                currentView === 'admin'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              Admin
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label="Search footwear"
              onClick={onFocusSearch}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Open Shopping Bag"
              onClick={onOpenBag}
              className="relative inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-[17px] h-[17px]" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
                {bagCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant/60 bg-light-surface-container-low px-4 py-4">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="text-left font-label text-label-lg text-light-primary py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('shop')}
                className="text-left font-label text-label-lg text-light-on-surface-variant py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                Shop
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('categories')}
                className="text-left font-label text-label-lg text-light-on-surface-variant py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                Categories
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className="text-left font-label text-label-lg text-light-on-surface-variant py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="text-left font-label text-label-lg text-light-on-surface-variant py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateView('tracking');
                }}
                className="text-left font-label text-label-lg text-light-on-surface-variant py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                Track Your Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateView('admin');
                }}
                className="text-left font-label text-label-lg text-light-on-surface-variant py-2 px-2 rounded-md hover:bg-light-surface-container"
              >
                Admin Console
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

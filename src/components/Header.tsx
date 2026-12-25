import { useEffect, useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Locale } from '../../shared/types';

export function Header() {
  const { locale, setLocale, theme, toggleTheme, t, cartCount, setCartOpen } = useStore();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const isActive = (path: string) => location.pathname === path;

  const locales: Locale[] = ['fr', 'ar', 'en'];

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Slim 34px utility announcement bar */}
      <div className="h-[34px] w-full bg-[#121011] text-[#FAF7F2] border-b border-[#2F282A]/80 px-4 sm:px-6 lg:px-10">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 text-[11px] tracking-[0.02em]">
          <p className="truncate text-[#E5D8C3]">{t.codBanner}</p>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1" role="group" aria-label="Language">
              {locales.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`px-1.5 py-0.5 text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    locale === code
                      ? 'text-[#C8A252] font-semibold'
                      : 'text-[#CFC4B2] hover:text-white'
                  }`}
                  aria-pressed={locale === code}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <span className="h-3 w-px bg-[#2F282A]" aria-hidden="true" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.themeDark : t.themeLight}
              className="flex h-6 w-6 items-center justify-center text-[#CFC4B2] hover:text-[#C8A252] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Primary 3-zone header contract */}
      <header className="w-full bg-[#FAF7F2]/95 dark:bg-[#121011]/95 backdrop-blur-md border-b border-[#E5D8C3] dark:border-[#2F282A]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6 lg:px-10">
          {/* Zone 1: Mobile Menu Toggle + Brand Emblem & Single-line Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden flex h-9 w-9 items-center justify-center border border-[#E5D8C3] dark:border-[#2F282A] text-[#121011] dark:text-[#FAF7F2] hover:border-[#C8A252] transition-colors shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <Link
              to="/"
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <span className="h-8 w-8 sm:h-9 sm:w-9 rounded-full overflow-hidden border border-[#C8A252]/70 bg-[#121011] shrink-0 block">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-12-24_at_17.35.35_6c2c4c85.jpeg"
                  alt="DORÉA logo"
                  className="h-full w-full object-cover scale-[1.06]"
                />
              </span>
              <span
                className="text-xl sm:text-2xl font-semibold tracking-[0.14em] text-[#121011] dark:text-[#FAF7F2]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                DORÉA
              </span>
            </Link>
          </div>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4143] dark:text-[#D5C9B7]"
          >
            <Link
              to="/shop"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2] ${
                isActive('/shop') ? 'text-[#C8A252] underline underline-offset-8 decoration-[#C8A252]' : ''
              }`}
            >
              {t.navShop}
            </Link>
            <Link
              to="/shop?category=necklaces"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2]"
            >
              {t.navNecklaces}
            </Link>
            <Link
              to="/shop?category=rings"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2]"
            >
              {t.navRings}
            </Link>
            <Link
              to="/shop?category=gift-boxes"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2]"
            >
              {t.navGiftBoxes}
            </Link>
            <Link
              to="/admin"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2] ${
                isActive('/admin') ? 'text-[#C8A252] underline underline-offset-8 decoration-[#C8A252]' : ''
              }`}
            >
              {t.navAdmin}
            </Link>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`${t.bag} (${cartCount})`}
            className="flex items-center gap-2 bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] px-3 sm:px-4 py-2 text-xs font-semibold tracking-[0.04em] hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.bag}</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#E5D8C3] dark:border-[#2F282A] bg-[#FAF7F2] dark:bg-[#121011] px-4 py-3"
          >
            <div className="flex flex-col divide-y divide-[#E5D8C3]/60 dark:divide-[#2F282A]/70 text-sm font-medium text-[#4A4143] dark:text-[#D5C9B7]">
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-3 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2] ${
                  isActive('/shop') ? 'text-[#C8A252] font-semibold' : ''
                }`}
              >
                {t.navShop}
              </Link>
              <Link
                to="/shop?category=necklaces"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2]"
              >
                {t.navNecklaces}
              </Link>
              <Link
                to="/shop?category=rings"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2]"
              >
                {t.navRings}
              </Link>
              <Link
                to="/shop?category=gift-boxes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2]"
              >
                {t.navGiftBoxes}
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-3 transition-colors hover:text-[#121011] dark:hover:text-[#FAF7F2] ${
                  isActive('/admin') ? 'text-[#C8A252] font-semibold' : ''
                }`}
              >
                {t.navAdmin}
              </Link>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}

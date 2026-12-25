import { ArrowRight, Gift, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

const HERO_IMAGE = '/src/assets/images/hero_dorea_editorial_1798134979662.jpg';

export function HomePage() {
  const { locale, dir, t, categories, products, loadingStore } = useStore();

  const rawFeatured = products.filter((p) => p.is_featured);
  const seenCats = new Set<number>();
  const primaryRow = rawFeatured.filter((p) => {
    if (seenCats.has(p.category_id)) return false;
    seenCats.add(p.category_id);
    return true;
  });
  const remainder = rawFeatured.filter((p) => !primaryRow.includes(p));
  const featuredProducts = [...primaryRow, ...remainder].slice(0, 6);
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  return (
    <main className="w-full">
      {/* Editorial Full-Width Hero */}
      <section className="relative w-full overflow-hidden bg-[#121011] min-h-[540px] lg:min-h-[600px] flex items-center">
        <LuxuryImage
          src={HERO_IMAGE}
          alt="DORÉA champagne gold jewelry and burgundy velvet gift box on travertine stone"
          loading="eager"
          focalPoint="68% 55%"
          className={`absolute inset-0 h-full w-full ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
        />
        <div
          className={`absolute inset-0 bg-[#121011]/35 md:bg-transparent ${
            dir === 'rtl'
              ? 'bg-gradient-to-l from-[#121011]/92 via-[#121011]/65 to-[#121011]/20'
              : 'bg-gradient-to-r from-[#121011]/92 via-[#121011]/65 to-[#121011]/20'
          }`}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
          <div className="max-w-xl">
            <p
              className={`text-xs font-medium text-[#C8A252] ${
                locale === 'ar' ? '' : 'tracking-[0.18em] lowercase'
              }`}
            >
              {t.heroSlogan}
            </p>
            <h1
              className="mt-4 text-[#FAF7F2] font-semibold leading-[1.12] tracking-[-0.015em]"
              style={{
                fontFamily:
                  locale === 'ar'
                    ? '"Cairo", sans-serif'
                    : '"Playfair Display", Georgia, serif',
                fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              {t.heroTitle}
            </h1>
            <p className="mt-5 text-[15px] sm:text-base text-[#E5D8C3] leading-relaxed max-w-lg">
              {t.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-[#C8A252] text-[#121011] px-6 py-3 text-sm font-semibold hover:bg-[#D4B166] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.shopCollection}</span>
                <ArrowRight className={`h-4 w-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} aria-hidden="true" />
              </Link>
              <a
                href="#collections"
                className="inline-flex items-center gap-2 border border-[#E5D8C3]/50 text-[#FAF7F2] px-6 py-3 text-sm font-medium hover:border-[#C8A252] hover:text-[#C8A252] transition-colors whitespace-nowrap shrink-0"
              >
                {t.exploreCategories}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section
        id="collections"
        className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5D8C3] dark:border-[#2F282A]">
          <div>
            <h2
              className="text-2xl sm:text-3xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
              style={{
                fontFamily:
                  locale === 'ar'
                    ? '"Cairo", sans-serif'
                    : '"Playfair Display", Georgia, serif',
              }}
            >
              {t.categoriesHeading}
            </h2>
            <p className="mt-2 text-sm text-[#6E6053] dark:text-[#B5A592]">
              {t.categoriesLead}
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-[#5B1A26] dark:text-[#C8A252] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            {t.viewAll}
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {categories.map((cat) => {
            const name =
              locale === 'ar' ? cat.name_ar : locale === 'en' ? cat.name_en : cat.name_fr;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2] dark:bg-[#231D1F]">
                  <LuxuryImage
                    src={cat.image}
                    alt={name}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="px-4 py-3.5 text-center">
                  <p className="text-sm font-medium text-[#1A1617] dark:text-[#FAF7F2] group-hover:text-[#C8A252] transition-colors truncate">
                    {name}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured / Best-Sellers Grid */}
      <section className="w-full bg-[#F3EDE2]/65 dark:bg-[#171314] border-y border-[#E5D8C3] dark:border-[#2F282A]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5D8C3] dark:border-[#2F282A]">
            <div>
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
                style={{
                  fontFamily:
                    locale === 'ar'
                      ? '"Cairo", sans-serif'
                      : '"Playfair Display", Georgia, serif',
                }}
              >
                {t.bestSellersHeading}
              </h2>
              <p className="mt-2 text-sm text-[#6E6053] dark:text-[#B5A592]">
                {t.bestSellersLead}
              </p>
            </div>
            <Link
              to="/shop"
              className="text-sm font-medium text-[#5B1A26] dark:text-[#C8A252] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {t.viewAll}
            </Link>
          </div>

          {loadingStore ? (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[340px] bg-white/70 dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categoryById.get(product.category_id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trust Strip */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[#E5D8C3] dark:divide-[#2F282A] border border-[#E5D8C3] dark:border-[#2F282A] bg-white dark:bg-[#1C1819]">
          <div className="p-8 flex flex-col gap-3">
            <ShieldCheck className="h-5 w-5 text-[#C8A252] stroke-[1.5]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#1A1617] dark:text-[#FAF7F2]">
              {t.trustCodTitle}
            </h3>
            <p className="text-sm text-[#6E6053] dark:text-[#B5A592] leading-relaxed">
              {t.trustCodDesc}
            </p>
          </div>
          <div className="p-8 flex flex-col gap-3">
            <Truck className="h-5 w-5 text-[#C8A252] stroke-[1.5]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#1A1617] dark:text-[#FAF7F2]">
              {t.trustShippingTitle}
            </h3>
            <p className="text-sm text-[#6E6053] dark:text-[#B5A592] leading-relaxed">
              {t.trustShippingDesc}
            </p>
          </div>
          <div className="p-8 flex flex-col gap-3">
            <Gift className="h-5 w-5 text-[#C8A252] stroke-[1.5]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#1A1617] dark:text-[#FAF7F2]">
              {t.trustPackagingTitle}
            </h3>
            <p className="text-sm text-[#6E6053] dark:text-[#B5A592] leading-relaxed">
              {t.trustPackagingDesc}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

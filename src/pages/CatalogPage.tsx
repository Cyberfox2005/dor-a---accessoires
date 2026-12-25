import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { formatDZD } from '../../shared/pricing';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function CatalogPage() {
  const { locale, t, categories, products, loadingStore } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(10000);

  const highestPrice = useMemo(() => {
    const max = products.reduce((m, p) => Math.max(m, p.price), 8000);
    return Math.ceil(max / 500) * 500;
  }, [products]);

  const effectiveMax = Math.max(maxPrice, 10000) === 10000 && highestPrice > 10000 ? highestPrice : maxPrice;

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory !== 'all') {
        const cat = categoryById.get(p.category_id);
        if (!cat || cat.slug !== activeCategory) return false;
      }
      if (p.price > effectiveMax) return false;
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchAr = p.name_ar?.includes(q) ?? false;
        const matchDesc = p.description.toLowerCase().includes(q);
        if (!matchName && !matchAr && !matchDesc) return false;
      }
      return true;
    });
  }, [products, activeCategory, query, effectiveMax, categoryById]);

  const selectCategory = (slug: string) => {
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: slug });
    }
  };

  const resetFilters = () => {
    setQuery('');
    setMaxPrice(Math.max(10000, highestPrice));
    searchParams.delete('category');
    setSearchParams(searchParams);
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="pb-8 border-b border-[#E5D8C3] dark:border-[#2F282A]">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
          style={{
            fontFamily:
              locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
          }}
        >
          {t.catalogTitle}
        </h1>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Categories">
          <button
            type="button"
            onClick={() => selectCategory('all')}
            className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] border-[#121011] dark:border-[#C8A252]'
                : 'bg-transparent border-[#E5D8C3] dark:border-[#2F282A] text-[#4A4143] dark:text-[#CFC4B2] hover:border-[#C8A252]'
            }`}
          >
            {t.allCategories}
          </button>
          {categories.map((cat) => {
            const label =
              locale === 'ar' ? cat.name_ar : locale === 'en' ? cat.name_en : cat.name_fr;
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] border-[#121011] dark:border-[#C8A252]'
                    : 'bg-transparent border-[#E5D8C3] dark:border-[#2F282A] text-[#4A4143] dark:text-[#CFC4B2] hover:border-[#C8A252]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Live search input */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-[#7D6E5D]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full sm:w-64 ps-9 pe-8 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] text-[#1A1617] dark:text-[#FAF7F2] placeholder:text-[#8E7F6D] focus:border-[#C8A252] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 -translate-y-1/2 end-2.5 text-[#7D6E5D] hover:text-[#1A1617] dark:hover:text-[#FAF7F2] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Max price filter */}
          <label className="flex items-center gap-3 text-xs text-[#5B4F43] dark:text-[#C8B9A6] whitespace-nowrap">
            <span>
              {t.maxPrice}:{' '}
              <strong className="tabular-nums text-[#1A1617] dark:text-[#FAF7F2]">
                {formatDZD(effectiveMax, locale)}
              </strong>
            </span>
            <input
              type="range"
              min={2000}
              max={Math.max(10000, highestPrice)}
              step={500}
              value={effectiveMax}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-28 accent-[#C8A252] cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-6 text-xs text-[#6E6053] dark:text-[#B5A592] tabular-nums">
        {filtered.length} {locale === 'ar' ? 'قطعة' : locale === 'en' ? 'pieces' : 'pièces'}
      </p>

      {/* Grid */}
      {loadingStore ? (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-[340px] bg-white/70 dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 py-20 text-center border border-[#E5D8C3] dark:border-[#2F282A] bg-white dark:bg-[#1C1819]">
          <p className="text-sm text-[#6E6053] dark:text-[#B5A592]">{t.noResults}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2 text-xs font-semibold bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] cursor-pointer"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categoryById.get(product.category_id)}
            />
          ))}
        </div>
      )}
    </main>
  );
}

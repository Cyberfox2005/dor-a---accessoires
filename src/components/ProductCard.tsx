import { Link } from 'react-router-dom';
import { LOW_STOCK_THRESHOLD, formatDZD } from '../../shared/pricing';
import type { Category, Product } from '../../shared/types';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from './LuxuryImage';

interface ProductCardProps {
  product: Product;
  category?: Category;
}

export function ProductCard({ product, category }: ProductCardProps) {
  const { locale, t, addToCart } = useStore();
  const primaryImage = product.images.find((img) => img.is_primary) ?? product.images[0];
  const displayName = locale === 'ar' && product.name_ar ? product.name_ar : product.name;
  const catLabel = category
    ? locale === 'ar'
      ? category.name_ar
      : locale === 'en'
        ? category.name_en
        : category.name_fr
    : '';

  const defaultVariant = [
    product.variants_json.colors?.[0],
    product.variants_json.sizes?.[0],
  ]
    .filter(Boolean)
    .join(' / ');

  const isOut = product.stock <= 0;
  const isLow = product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD;

  return (
    <article className="group flex flex-col bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2] dark:bg-[#231D1F]"
      >
        <LuxuryImage
          src={primaryImage?.image_path ?? ''}
          alt={displayName}
          focalPoint={primaryImage?.focal_point}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6E6053] dark:text-[#B5A592]">
          <span className="truncate">{catLabel || 'DORÉA'}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`whitespace-nowrap shrink-0 font-medium ${
              isOut
                ? 'text-[#5B1A26] dark:text-[#E898A6]'
                : isLow
                  ? 'text-[#8C5B1A] dark:text-[#E2B86A]'
                  : 'text-[#4D5D4E] dark:text-[#A5C2A7]'
            }`}
          >
            {isOut ? t.outOfStock : isLow ? t.lowStock : t.inStock}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-2 text-base font-semibold text-[#1A1617] dark:text-[#FAF7F2] hover:text-[#C8A252] transition-colors line-clamp-1"
        >
          {displayName}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F0E8DA] dark:border-[#2A2324]">
          <p className="text-[15px] font-semibold text-[#1A1617] dark:text-[#FAF7F2] tabular-nums whitespace-nowrap">
            {formatDZD(product.price, locale)}
          </p>
          <button
            type="button"
            disabled={isOut}
            onClick={() => addToCart(product, defaultVariant || 'Standard', 1, true)}
            className="px-3.5 py-1.5 text-xs font-medium border border-[#1A1617] dark:border-[#C8A252] text-[#1A1617] dark:text-[#C8A252] hover:bg-[#121011] hover:text-[#FAF7F2] dark:hover:bg-[#C8A252] dark:hover:text-[#121011] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isOut ? t.outOfStock : t.quickAdd}
          </button>
        </div>
      </div>
    </article>
  );
}
